import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { RootState } from './store';

// We will use the URL you provided, but you must change it to 'Anyone' access
const GOOGLE_SHEET_API_URL = "https://script.google.com/macros/s/AKfycbzBi5KT5KAPVGf86WW3O5V-qF_QrHCBXiS9W98OdPChBa8L6UsGbmHgpyoY1-gc5paf/exec";

export interface Bill {
  id: string;
  customerName: string;
  customerAddress?: string;
  customerGstin?: string;
  customerType?: string; // e.g., 'CORPORATE'
  customerPhone?: string;
  date: string;
  
  // Trip details
  pickupLocation: string;
  pickupTime: string;
  dropLocation: string;
  dropTime: string;
  
  // Cab Fare details
  vehicleModel: string;
  totalKm: number;
  ratePerKm: number;
  totalHours: number;
  
  // Driver Details
  driverName: string;
  driverVehicleNumber: string;
  tripDate: string;
  
  // Additional Charges
  driverBata: number;
  tollAndParking: number;
  extraHours: number;
  extraHoursAmount: number;

  // Totals
  cabFare: number;
  grandTotal: number;
  advancePayment: number;
  pendingAmount: number;

  status: 'Pending' | 'Paid';
  paymentHistory?: { date: string; amount: number }[];
}

interface BillingState {
  bills: Bill[];
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
  error: string | null;
}

const initialState: BillingState = {
  bills: [],
  status: 'idle',
  error: null,
};

// Simple fetch wrapper with timeout
const fetchWithTimeout = async (url: string, options: RequestInit = {}, timeout = 15000) => {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeout);
  try {
    const response = await fetch(url, { ...options, signal: controller.signal });
    clearTimeout(id);
    return response;
  } catch (error) {
    clearTimeout(id);
    throw error;
  }
};

const safeFetch = async (url: string, options: RequestInit = {}) => {
  try {
    const response = await fetchWithTimeout(url, options);
    const text = await response.text();
    if (!response.ok) {
      throw new Error(`HTTP Error ${response.status}: ${text}`);
    }
    return JSON.parse(text);
  } catch (error: any) {
    throw new Error(error.message || 'Network request failed');
  }
};

// Async Thunks
export const fetchBillsFromGoogleSheets = createAsyncThunk<Bill[], void, { state: RootState }>(
  'billing/fetchBills',
  async (_, { rejectWithValue }) => {
    try {
      const data = await safeFetch(`${GOOGLE_SHEET_API_URL}?type=bills`);
      if (data.status === 'error') throw new Error(data.message);
      if (!Array.isArray(data)) throw new Error("Invalid data format: expected array");
      return data as Bill[];
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

export const saveBillToGoogleSheets = createAsyncThunk<Bill, Bill, { state: RootState }>(
  'billing/saveBill',
  async (newBill: Bill, { rejectWithValue }) => {
    try {
      const payload = {
        ...newBill,
        _sheetType: 'bills'
      };
      const result = await safeFetch(GOOGLE_SHEET_API_URL, {
        method: 'POST',
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(payload),
      });

      if (result.status === 'success') {
        return newBill;
      } else {
        throw new Error(result.message || "Failed to save bill");
      }
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

export const updateBillInGoogleSheets = createAsyncThunk<Bill, { id: string; updates: Partial<Bill> }, { state: RootState }>(
  'billing/updateBill',
  async ({ id, updates }, { rejectWithValue }) => {
    try {
      const payload = {
        action: 'update',
        type: 'bills',
        id: id,
        updates: updates
      };
      
      const result = await safeFetch(GOOGLE_SHEET_API_URL, {
        method: 'POST',
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(payload),
      });

      if (result.status === 'success') {
        return { id, updates } as any; 
      } else {
        throw new Error(result.message || "Failed to update bill");
      }
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

export const deleteBillFromGoogleSheets = createAsyncThunk<string, string, { state: RootState }>(
  'billing/deleteBill',
  async (billId: string, { rejectWithValue }) => {
    try {
      const payload = {
        action: 'delete',
        type: 'bills',
        id: billId
      };
      const result = await safeFetch(GOOGLE_SHEET_API_URL, {
        method: 'POST',
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(payload),
      });

      if (result.status === 'success') {
        return billId;
      } else {
        throw new Error(result.message || "Failed to delete bill");
      }
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

const billSlice = createSlice({
  name: 'billing',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchBillsFromGoogleSheets.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(fetchBillsFromGoogleSheets.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.bills = action.payload;
      })
      .addCase(fetchBillsFromGoogleSheets.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload as string;
      })
      .addCase(saveBillToGoogleSheets.fulfilled, (state, action) => {
        state.bills.unshift(action.payload);
      })
      .addCase(updateBillInGoogleSheets.fulfilled, (state, action) => {
        const { id, updates } = action.payload as any;
        const index = state.bills.findIndex(b => b.id === id);
        if (index !== -1) {
          state.bills[index] = { ...state.bills[index], ...updates };
        }
      })
      .addCase(deleteBillFromGoogleSheets.fulfilled, (state, action) => {
        state.bills = state.bills.filter(b => b.id !== action.payload);
      });
  },
});

export default billSlice.reducer;