import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { DrawerActions, useNavigation } from '@react-navigation/native';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';
import { Bill, saveBillToGoogleSheets } from "../../../redux/billSlice";
import { AppDispatch, RootState } from '../../../redux/store';
import { printBill } from '../../../utils/printBill';
import { shareBill } from '../../../utils/shareBill';

// ─── Custom Alert Component ────────────────────────────────────────────────────
interface CustomAlertProps {
  visible: boolean;
  title: string;
  message: string;
  onDismiss: () => void;
  type?: 'success' | 'error' | 'info';
}

function CustomAlert({ visible, title, message, onDismiss, type = 'info' }: CustomAlertProps) {
  const iconName = type === 'success' ? 'checkmark-circle' : type === 'error' ? 'close-circle' : 'information-circle';
  const iconColor = type === 'success' ? '#10B981' : type === 'error' ? '#EF4444' : '#3B82F6';
  return (
    <Modal transparent visible={visible} animationType="fade" onRequestClose={onDismiss}>
      <View style={alertStyles.overlay}>
        <View style={alertStyles.card}>
          <Ionicons name={iconName as any} size={48} color={iconColor} style={{ marginBottom: 12 }} />
          <Text style={alertStyles.title}>{title}</Text>
          <Text style={alertStyles.message}>{message}</Text>
          <TouchableOpacity style={[alertStyles.button, { backgroundColor: iconColor }]} onPress={onDismiss}>
            <Text style={alertStyles.buttonText}>OK</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const alertStyles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center', padding: 30 },
  card: { backgroundColor: '#FFF', borderRadius: 16, padding: 24, alignItems: 'center', width: '100%', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.15, shadowRadius: 10, elevation: 8 },
  title: { fontSize: 18, fontWeight: '700', color: '#1F2937', marginBottom: 8, textAlign: 'center' },
  message: { fontSize: 14, color: '#6B7280', marginBottom: 20, textAlign: 'center', lineHeight: 20 },
  button: { paddingHorizontal: 32, paddingVertical: 12, borderRadius: 8 },
  buttonText: { color: '#FFF', fontWeight: '700', fontSize: 16 },
});

// ─── Input with unit suffix ────────────────────────────────────────────────────
interface UnitInputProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  unit: string;
}

function UnitInput({ value, onChangeText, placeholder = "0", unit }: UnitInputProps) {
  return (
    <View style={unitStyles.container}>
      <TextInput
        style={unitStyles.input}
        placeholder={placeholder}
        placeholderTextColor="#9CA3AF"
        keyboardType="numeric"
        value={value}
        onChangeText={onChangeText}
      />
      <View style={unitStyles.unitBadge}>
        <Text style={unitStyles.unitText}>{unit}</Text>
      </View>
    </View>
  );
}

const unitStyles = StyleSheet.create({
  container: { flexDirection: 'row', backgroundColor: '#F9FAFB', borderWidth: 1, borderColor: '#D1D5DB', borderRadius: 8, overflow: 'hidden' },
  input: { flex: 1, paddingHorizontal: 12, paddingVertical: 10, fontSize: 15, color: '#1F2937' },
  unitBadge: { backgroundColor: '#E5E7EB', paddingHorizontal: 10, justifyContent: 'center', borderLeftWidth: 1, borderLeftColor: '#D1D5DB' },
  unitText: { fontSize: 12, fontWeight: '700', color: '#4B5563' },
});

// ─── Bill Number Logic ─────────────────────────────────────────────────────────
function getBillCounter(): number {
  // In a real app this would be persisted in AsyncStorage
  // For now we use a module-level counter that increments per session
  return billCounterRef;
}
let billCounterRef = 0;

export default function BillingScreen() {
  const navigation = useNavigation();
  const dispatch = useDispatch<AppDispatch>();
  const isSaving = useSelector((state: RootState) => state.billing.status === 'loading');
  const existingBills = useSelector((state: RootState) => state.billing.bills);

  // Custom alert state
  const [alert, setAlert] = useState<{ visible: boolean; title: string; message: string; type: 'success' | 'error' | 'info' }>({ visible: false, title: '', message: '', type: 'info' });
  const showAlert = (title: string, message: string, type: 'success' | 'error' | 'info' = 'info') => setAlert({ visible: true, title, message, type });
  const dismissAlert = () => setAlert(a => ({ ...a, visible: false }));

  // Customer Details
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerAddress, setCustomerAddress] = useState("");
  const [customerGstin, setCustomerGstin] = useState("");
  const [customerType, setCustomerType] = useState("CORPORATE");

  // Trip Details
  const [pickupLocation, setPickupLocation] = useState("");
  const [dropLocation, setDropLocation] = useState("");

  const [tripDate, setTripDate] = useState<Date>(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);

  const [pickupTime, setPickupTime] = useState<Date>(new Date());
  const [showPickupTimePicker, setShowPickupTimePicker] = useState(false);
  const [pickupTimeSet, setPickupTimeSet] = useState(false);

  const [dropTime, setDropTime] = useState<Date>(new Date());
  const [showDropTimePicker, setShowDropTimePicker] = useState(false);
  const [dropTimeSet, setDropTimeSet] = useState(false);

  // Driver & Vehicle
  const [driverName, setDriverName] = useState("");
  const [driverVehicleNumber, setDriverVehicleNumber] = useState("");
  const [vehicleModel, setVehicleModel] = useState("");

  // Fare Details
  const [totalKm, setTotalKm] = useState("");
  const [ratePerKm, setRatePerKm] = useState("");
  const [totalHours, setTotalHours] = useState("");
  const [driverBata, setDriverBata] = useState("");
  const [tollAndParking, setTollAndParking] = useState("");
  const [extraHours, setExtraHours] = useState("");
  const [extraHoursAmount, setExtraHoursAmount] = useState("");
  const [advancePayment, setAdvancePayment] = useState("");

  // Calculations
  const numTotalKm = parseFloat(totalKm) || 0;
  const numRatePerKm = parseFloat(ratePerKm) || 0;
  const cabFare = numTotalKm * numRatePerKm;
  const numDriverBata = parseFloat(driverBata) || 0;
  const numTollAndParking = parseFloat(tollAndParking) || 0;
  const numExtraHoursAmount = parseFloat(extraHoursAmount) || 0;
  const numAdvancePayment = parseFloat(advancePayment) || 0;
  const grandTotal = cabFare + numDriverBata + numTollAndParking + numExtraHoursAmount;
  const pendingAmount = Math.max(0, grandTotal - numAdvancePayment);

  const formatTime = (date: Date) =>
    date.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });

  const generateBillId = () => {
    // Find the highest existing bill number and increment
    const existingNumbers = existingBills
      .map(b => parseInt(b.id?.replace('TC-', '') || '0'))
      .filter(n => !isNaN(n));
    const nextNumber = existingNumbers.length > 0 ? Math.max(...existingNumbers) + 1 : 1;
    return `TC-${String(nextNumber).padStart(3, '0')}`;
  };

  const constructBillPayload = (): Bill => {
    const formattedTripDate = `${tripDate.getFullYear()}-${String(tripDate.getMonth() + 1).padStart(2, '0')}-${String(tripDate.getDate()).padStart(2, '0')}`;
    const formattedTodayDate = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
    return {
      id: generateBillId(),
      customerName: customerName || 'N/A',
      customerPhone,
      customerAddress,
      customerGstin,
      customerType,
      date: formattedTodayDate,
      pickupLocation,
      pickupTime: pickupTimeSet ? formatTime(pickupTime) : '',
      dropLocation,
      dropTime: dropTimeSet ? formatTime(dropTime) : '',
      vehicleModel,
      totalKm: numTotalKm,
      ratePerKm: numRatePerKm,
      totalHours: parseFloat(totalHours) || 0,
      driverName,
      driverVehicleNumber,
      tripDate: formattedTripDate,
      driverBata: numDriverBata,
      tollAndParking: numTollAndParking,
      extraHours: parseFloat(extraHours) || 0,
      extraHoursAmount: numExtraHoursAmount,
      cabFare,
      grandTotal,
      advancePayment: numAdvancePayment,
      pendingAmount,
      status: pendingAmount > 0 ? 'Pending' : 'Paid',
      paymentHistory: numAdvancePayment > 0 ? [{ date: new Date().toISOString(), amount: numAdvancePayment }] : []
    };
  };

  const resetForm = () => {
    setCustomerName(''); setCustomerPhone(''); setCustomerAddress(''); setCustomerGstin('');
    setCustomerType('CORPORATE');
    setPickupLocation(''); setDropLocation('');
    setTripDate(new Date());
    setPickupTime(new Date()); setPickupTimeSet(false);
    setDropTime(new Date()); setDropTimeSet(false);
    setDriverName(''); setDriverVehicleNumber(''); setVehicleModel('');
    setTotalKm(''); setRatePerKm(''); setTotalHours('');
    setDriverBata(''); setTollAndParking(''); setExtraHours(''); setExtraHoursAmount('');
    setAdvancePayment('');
  };

  const handlePrintBill = async () => {
    if (!customerName || grandTotal <= 0) {
      showAlert('Missing Info', 'Please enter customer name and at least the Total KM and Rate/KM.', 'error');
      return;
    }
    try {
      const payload = constructBillPayload();
      await dispatch(saveBillToGoogleSheets(payload)).unwrap();
      await printBill(payload);
      resetForm();
      showAlert('Success!', 'Invoice saved and sent to printer successfully.', 'success');
    } catch (error: any) {
      showAlert('Error', error.message || 'Failed to save or print invoice.', 'error');
    }
  };

  const handleShareBill = async () => {
    if (!customerName || grandTotal <= 0) {
      showAlert('Missing Info', 'Please enter customer name and at least the Total KM and Rate/KM.', 'error');
      return;
    }
    try {
      const payload = constructBillPayload();
      await dispatch(saveBillToGoogleSheets(payload)).unwrap();
      await shareBill(payload);
    } catch (error: any) {
      showAlert('Error', error.message || 'Failed to save or share invoice.', 'error');
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <StatusBar style="dark" />

      <CustomAlert
        visible={alert.visible}
        title={alert.title}
        message={alert.message}
        type={alert.type}
        onDismiss={dismissAlert}
      />

      {/* Date Pickers */}
      {showDatePicker && (
        <DateTimePicker value={tripDate} mode="date" display="default" onChange={(_, d) => { setShowDatePicker(false); if (d) setTripDate(d); }} />
      )}
      {showPickupTimePicker && (
        <DateTimePicker value={pickupTime} mode="time" display="default" is24Hour={false} onChange={(_, d) => { setShowPickupTimePicker(false); if (d) { setPickupTime(d); setPickupTimeSet(true); } }} />
      )}
      {showDropTimePicker && (
        <DateTimePicker value={dropTime} mode="time" display="default" is24Hour={false} onChange={(_, d) => { setShowDropTimePicker(false); if (d) { setDropTime(d); setDropTimeSet(true); } }} />
      )}

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.dispatch(DrawerActions.openDrawer())} style={styles.menuButton}>
          <Ionicons name="menu" size={26} color="#1F2937" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>New Trip Invoice</Text>
        <View style={{ width: 40 }} />
      </View>

      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">

          {/* 1. BILLED TO */}
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Ionicons name="person-circle" size={22} color="#3B82F6" />
              <Text style={styles.cardTitle}>Billed To</Text>
            </View>
            <Text style={styles.label}>Customer Name *</Text>
            <TextInput style={styles.input} value={customerName} onChangeText={setCustomerName} />

            <View style={styles.row}>
              <View style={[styles.inputGroup, { flex: 1, marginRight: 8 }]}>
                <Text style={styles.label}>Phone Number</Text>
                <TextInput style={styles.input} keyboardType="phone-pad" value={customerPhone} onChangeText={setCustomerPhone} />
              </View>
              <View style={[styles.inputGroup, { flex: 1 }]}>
                <Text style={styles.label}>Customer Type</Text>
                <View style={styles.toggleRow}>
                  {['CORPORATE', 'INDIVIDUAL'].map((type) => (
                    <TouchableOpacity
                      key={type}
                      style={[styles.toggleBtn, customerType === type && styles.toggleBtnActive]}
                      onPress={() => setCustomerType(type)}
                    >
                      <Text style={[styles.toggleBtnText, customerType === type && styles.toggleBtnTextActive]}>
                        {type === 'CORPORATE' ? 'Corporate' : 'Individual'}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            </View>

            <Text style={styles.label}>Address</Text>
            <TextInput style={styles.input} value={customerAddress} onChangeText={setCustomerAddress} multiline />
            <Text style={styles.label}>GSTIN</Text>
            <TextInput style={styles.input} value={customerGstin} onChangeText={setCustomerGstin} autoCapitalize="characters" />
          </View>

          {/* 2. TRIP DETAILS */}
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Ionicons name="map" size={22} color="#3B82F6" />
              <Text style={styles.cardTitle}>Trip Details</Text>
            </View>

            <View style={styles.row}>
              <View style={[styles.inputGroup, { flex: 1, marginRight: 8 }]}>
                <Text style={styles.label}>Pickup Location</Text>
                <TextInput style={styles.input} value={pickupLocation} onChangeText={setPickupLocation} />
              </View>
              <View style={[styles.inputGroup, { flex: 1 }]}>
                <Text style={styles.label}>Pickup Time</Text>
                <TouchableOpacity style={styles.timeButton} onPress={() => setShowPickupTimePicker(true)}>
                  <Ionicons name="time-outline" size={18} color="#3B82F6" />
                  <Text style={[styles.timeButtonText, !pickupTimeSet && { color: '#9CA3AF' }]}>
                    {pickupTimeSet ? formatTime(pickupTime) : 'Select Time'}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.row}>
              <View style={[styles.inputGroup, { flex: 1, marginRight: 8 }]}>
                <Text style={styles.label}>Drop Location</Text>
                <TextInput style={styles.input} value={dropLocation} onChangeText={setDropLocation} />
              </View>
              <View style={[styles.inputGroup, { flex: 1 }]}>
                <Text style={styles.label}>Drop Time</Text>
                <TouchableOpacity style={styles.timeButton} onPress={() => setShowDropTimePicker(true)}>
                  <Ionicons name="time-outline" size={18} color="#3B82F6" />
                  <Text style={[styles.timeButtonText, !dropTimeSet && { color: '#9CA3AF' }]}>
                    {dropTimeSet ? formatTime(dropTime) : 'Select Time'}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            <Text style={styles.label}>Trip Date</Text>
            <TouchableOpacity style={styles.timeButton} onPress={() => setShowDatePicker(true)}>
              <Ionicons name="calendar-outline" size={18} color="#3B82F6" />
              <Text style={styles.timeButtonText}>
                {tripDate.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
              </Text>
            </TouchableOpacity>
          </View>

          {/* 3. DRIVER & VEHICLE */}
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Ionicons name="car" size={22} color="#3B82F6" />
              <Text style={styles.cardTitle}>Driver & Vehicle</Text>
            </View>
            <Text style={styles.label}>Vehicle Model</Text>
            <TextInput style={styles.input} value={vehicleModel} onChangeText={setVehicleModel} />
            <View style={styles.row}>
              <View style={[styles.inputGroup, { flex: 1, marginRight: 8 }]}>
                <Text style={styles.label}>Driver Name</Text>
                <TextInput style={styles.input} value={driverName} onChangeText={setDriverName} autoCapitalize="characters" />
              </View>
              <View style={[styles.inputGroup, { flex: 1 }]}>
                <Text style={styles.label}>Vehicle Number</Text>
                <TextInput style={styles.input} value={driverVehicleNumber} onChangeText={setDriverVehicleNumber} autoCapitalize="characters" />
              </View>
            </View>
          </View>

          {/* 4. FARE & CHARGES */}
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Ionicons name="receipt" size={22} color="#3B82F6" />
              <Text style={styles.cardTitle}>Fare & Charges</Text>
            </View>

            <View style={styles.row}>
              <View style={[styles.inputGroup, { flex: 1, marginRight: 8 }]}>
                <Text style={styles.label}>Total KM</Text>
                <UnitInput value={totalKm} onChangeText={setTotalKm} placeholder="0" unit="KM" />
              </View>
              <View style={[styles.inputGroup, { flex: 1, marginRight: 8 }]}>
                <Text style={styles.label}>Rate / KM</Text>
                <UnitInput value={ratePerKm} onChangeText={setRatePerKm} placeholder="0" unit="₹" />
              </View>
              <View style={[styles.inputGroup, { flex: 1 }]}>
                <Text style={styles.label}>Total Hours</Text>
                <UnitInput value={totalHours} onChangeText={setTotalHours} placeholder="0" unit="HRS" />
              </View>
            </View>

            <View style={styles.row}>
              <View style={[styles.inputGroup, { flex: 1, marginRight: 8 }]}>
                <Text style={styles.label}>Driver Bata</Text>
                <UnitInput value={driverBata} onChangeText={setDriverBata} placeholder="0" unit="₹" />
              </View>
              <View style={[styles.inputGroup, { flex: 1 }]}>
                <Text style={styles.label}>Toll & Parking</Text>
                <UnitInput value={tollAndParking} onChangeText={setTollAndParking} placeholder="0" unit="₹" />
              </View>
            </View>

            <View style={styles.row}>
              <View style={[styles.inputGroup, { flex: 1, marginRight: 8 }]}>
                <Text style={styles.label}>Extra Hours</Text>
                <UnitInput value={extraHours} onChangeText={setExtraHours} placeholder="0" unit="HRS" />
              </View>
              <View style={[styles.inputGroup, { flex: 1 }]}>
                <Text style={styles.label}>Extra Amount</Text>
                <UnitInput value={extraHoursAmount} onChangeText={setExtraHoursAmount} placeholder="0" unit="₹" />
              </View>
            </View>
          </View>

          {/* 5. BILL SUMMARY */}
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Ionicons name="calculator" size={22} color="#3B82F6" />
              <Text style={styles.cardTitle}>Bill Summary</Text>
            </View>

            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Cab Fare ({numTotalKm} KM × ₹{numRatePerKm})</Text>
              <Text style={styles.summaryValue}>₹{cabFare.toFixed(2)}</Text>
            </View>
            {numDriverBata > 0 && (
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Driver Bata</Text>
                <Text style={styles.summaryValue}>₹{numDriverBata.toFixed(2)}</Text>
              </View>
            )}
            {numTollAndParking > 0 && (
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Toll & Parking</Text>
                <Text style={styles.summaryValue}>₹{numTollAndParking.toFixed(2)}</Text>
              </View>
            )}
            {numExtraHoursAmount > 0 && (
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Extra Hours ({extraHours} HRS)</Text>
                <Text style={styles.summaryValue}>₹{numExtraHoursAmount.toFixed(2)}</Text>
              </View>
            )}

            <View style={styles.divider} />

            <View style={[styles.summaryRow, { marginBottom: 16 }]}>
              <Text style={styles.totalLabel}>Total Payable</Text>
              <Text style={styles.totalValue}>₹{grandTotal.toFixed(2)}</Text>
            </View>

            <Text style={styles.label}>Advance Paid</Text>
            <UnitInput value={advancePayment} onChangeText={setAdvancePayment} placeholder="0" unit="₹" />

            <View style={[styles.summaryRow, { marginTop: 12 }]}>
              <Text style={styles.totalLabel}>Balance</Text>
              <Text style={[styles.totalValue, { color: pendingAmount > 0 ? '#EF4444' : '#10B981' }]}>
                ₹{pendingAmount.toFixed(2)}
              </Text>
            </View>
          </View>

          <View style={{ height: 20 }} />
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Footer Buttons */}
      <View style={styles.footer}>
        <TouchableOpacity style={[styles.actionButton, styles.printButton]} onPress={handlePrintBill} disabled={isSaving}>
          <Ionicons name="print-outline" size={20} color="#3B82F6" />
          <Text style={styles.printButtonText}>{isSaving ? 'Saving...' : 'Print Bill'}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.actionButton, styles.shareButton]} onPress={handleShareBill} disabled={isSaving}>
          <Ionicons name="share-social-outline" size={20} color="#FFF" />
          <Text style={styles.shareButtonText}>{isSaving ? 'Saving...' : 'Share PDF'}</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F3F4F6' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 12, backgroundColor: '#FFFFFF', borderBottomWidth: 1, borderBottomColor: '#E5E7EB' },
  menuButton: { padding: 8, marginLeft: -8 },
  headerTitle: { fontSize: 20, fontWeight: 'bold', color: '#1F2937' },
  scrollContent: { padding: 16, paddingBottom: 20 },
  card: { backgroundColor: '#FFFFFF', borderRadius: 12, padding: 16, marginBottom: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 2, elevation: 2 },
  cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 14, paddingBottom: 12, borderBottomWidth: 1, borderBottomColor: '#F3F4F6' },
  cardTitle: { fontSize: 17, fontWeight: '600', color: '#1F2937', marginLeft: 8 },
  row: { flexDirection: 'row', marginBottom: 0 },
  inputGroup: { marginBottom: 12 },
  label: { fontSize: 12, fontWeight: '600', color: '#4B5563', marginBottom: 6, marginTop: 4 },
  input: { backgroundColor: '#F9FAFB', borderWidth: 1, borderColor: '#D1D5DB', borderRadius: 8, paddingHorizontal: 12, paddingVertical: 10, fontSize: 15, color: '#1F2937' },
  timeButton: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F9FAFB', borderWidth: 1, borderColor: '#D1D5DB', borderRadius: 8, paddingHorizontal: 12, paddingVertical: 10 },
  timeButtonText: { marginLeft: 8, fontSize: 14, color: '#1F2937', fontWeight: '500' },
  toggleRow: { flexDirection: 'row', backgroundColor: '#F3F4F6', borderRadius: 8, borderWidth: 1, borderColor: '#D1D5DB', overflow: 'hidden' },
  toggleBtn: { flex: 1, paddingVertical: 10, alignItems: 'center', justifyContent: 'center' },
  toggleBtnActive: { backgroundColor: '#3B82F6' },
  toggleBtnText: { fontSize: 12, fontWeight: '700', color: '#6B7280' },
  toggleBtnTextActive: { color: '#FFFFFF' },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  summaryLabel: { fontSize: 14, color: '#4B5563' },
  summaryValue: { fontSize: 14, fontWeight: '600', color: '#1F2937' },
  divider: { height: 1, backgroundColor: '#E5E7EB', marginVertical: 12 },
  totalLabel: { fontSize: 16, fontWeight: '700', color: '#1F2937' },
  totalValue: { fontSize: 18, fontWeight: '800', color: '#1F2937' },
  footer: { flexDirection: 'row', padding: 16, backgroundColor: '#FFFFFF', borderTopWidth: 1, borderTopColor: '#E5E7EB' },
  actionButton: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 14, borderRadius: 8 },
  printButton: { backgroundColor: '#EFF6FF', borderWidth: 1, borderColor: '#3B82F6', marginRight: 8 },
  printButtonText: { color: '#3B82F6', fontSize: 16, fontWeight: '600', marginLeft: 8 },
  shareButton: { backgroundColor: '#3B82F6', marginLeft: 8 },
  shareButtonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '600', marginLeft: 8 },
});