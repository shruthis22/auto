import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useMemo } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { deleteBillFromGoogleSheets } from '../../../redux/billSlice';
import { AppDispatch, RootState } from '../../../redux/store';
import { printBill } from '../../../utils/printBill';
import { shareBill } from '../../../utils/shareBill';

import { SafeAreaView } from 'react-native-safe-area-context';

export default function BillDetailsScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const dispatch = useDispatch<AppDispatch>();

  const bill = useSelector((state: RootState) =>
    state.billing.bills.find((b) => b.id === id)
  );

  const isDeleting = useSelector((state: RootState) => state.billing.status === 'loading');

  const handleDelete = () => {
    Alert.alert(
      "Delete Invoice",
      "Are you sure you want to permanently delete this invoice?",
      [
        { text: "Cancel", style: "cancel" },
        { 
          text: "Delete", 
          style: "destructive",
          onPress: async () => {
            try {
              await dispatch(deleteBillFromGoogleSheets(bill!.id)).unwrap();
              Alert.alert("Success", "Invoice deleted");
              router.back();
            } catch (error: any) {
              Alert.alert("Delete Failed", error.message || "Failed to delete");
            }
          }
        }
      ]
    );
  };

  if (!bill) {
    return (
      <SafeAreaView style={styles.center}>
        <Text style={styles.errorText}>Invoice not found</Text>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Text style={styles.backButtonText}>Go Back</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.headerButton}>
          <Ionicons name="arrow-back" size={24} color="#1F2937" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Invoice Details</Text>
        <TouchableOpacity onPress={handleDelete} style={styles.headerButton} disabled={isDeleting}>
          <Ionicons name="trash-outline" size={24} color="#EF4444" />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Bill Overview */}
        <View style={styles.card}>
          <Text style={styles.invoiceNo}>{bill.id}</Text>
          <Text style={styles.dateText}>Date: {bill.date}</Text>
          <View style={styles.divider} />
          
          <Text style={styles.sectionTitle}>Billed To</Text>
          <View style={styles.infoRow}>
            <Ionicons name="person" size={16} color="#6B7280" style={styles.icon} />
            <Text style={styles.infoText}>{bill.customerName}</Text>
          </View>
          <View style={styles.infoRow}>
            <Ionicons name="call" size={16} color="#6B7280" style={styles.icon} />
            <Text style={styles.infoText}>{bill.customerPhone || 'N/A'}</Text>
          </View>
          {bill.customerType && (
            <View style={styles.infoRow}>
              <Ionicons name="business" size={16} color="#6B7280" style={styles.icon} />
              <Text style={styles.infoText}>{bill.customerType}</Text>
            </View>
          )}
        </View>

        {/* Trip Details */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Trip Details</Text>
          
          <View style={styles.tripRow}>
            <View style={styles.tripPoint}>
              <View style={[styles.dot, { backgroundColor: '#10B981' }]} />
              <View>
                <Text style={styles.tripLabel}>Pickup</Text>
                <Text style={styles.tripValue}>{bill.pickupLocation || 'N/A'}</Text>
                <Text style={styles.tripTime}>{bill.pickupTime || 'N/A'}</Text>
              </View>
            </View>
          </View>
          
          <View style={styles.tripLine} />
          
          <View style={styles.tripRow}>
            <View style={styles.tripPoint}>
              <View style={[styles.dot, { backgroundColor: '#EF4444' }]} />
              <View>
                <Text style={styles.tripLabel}>Drop</Text>
                <Text style={styles.tripValue}>{bill.dropLocation || 'N/A'}</Text>
                <Text style={styles.tripTime}>{bill.dropTime || 'N/A'}</Text>
              </View>
            </View>
          </View>

          <View style={styles.divider} />
          
          <View style={styles.infoRow}>
            <Ionicons name="car" size={16} color="#6B7280" style={styles.icon} />
            <Text style={styles.infoText}>{bill.vehicleModel || 'N/A'} ({bill.driverVehicleNumber || 'N/A'})</Text>
          </View>
          <View style={styles.infoRow}>
            <Ionicons name="person-circle" size={16} color="#6B7280" style={styles.icon} />
            <Text style={styles.infoText}>Driver: {bill.driverName || 'N/A'}</Text>
          </View>
        </View>

        {/* Fare Details */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Fare Breakdown</Text>
          
          <View style={styles.fareRow}>
            <Text style={styles.fareLabel}>Cab Fare ({bill.totalKm || 0} km × ₹{bill.ratePerKm || 0})</Text>
            <Text style={styles.fareValue}>₹{(bill.cabFare || 0).toFixed(2)}</Text>
          </View>
          
          {(bill.driverBata || 0) > 0 && (
            <View style={styles.fareRow}>
              <Text style={styles.fareLabel}>Driver Bata</Text>
              <Text style={styles.fareValue}>₹{bill.driverBata.toFixed(2)}</Text>
            </View>
          )}
          
          {(bill.tollAndParking || 0) > 0 && (
            <View style={styles.fareRow}>
              <Text style={styles.fareLabel}>Toll & Parking</Text>
              <Text style={styles.fareValue}>₹{bill.tollAndParking.toFixed(2)}</Text>
            </View>
          )}

          {(bill.extraHoursAmount || 0) > 0 && (
            <View style={styles.fareRow}>
              <Text style={styles.fareLabel}>Extra Hours ({bill.extraHours || 0} hrs)</Text>
              <Text style={styles.fareValue}>₹{bill.extraHoursAmount.toFixed(2)}</Text>
            </View>
          )}

          <View style={styles.divider} />

          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.totalValue}>₹{(bill.grandTotal || 0).toFixed(2)}</Text>
          </View>
          
          {(bill.advancePayment || 0) > 0 && (
            <View style={styles.totalRow}>
              <Text style={styles.fareLabel}>Advance Paid</Text>
              <Text style={[styles.fareValue, { color: '#10B981' }]}>-₹{bill.advancePayment.toFixed(2)}</Text>
            </View>
          )}

          <View style={[styles.totalRow, { marginTop: 8 }]}>
            <Text style={styles.balanceLabel}>Balance</Text>
            <Text style={styles.balanceValue}>₹{(bill.pendingAmount ?? Math.max(0, bill.grandTotal - (bill.advancePayment || 0))).toFixed(2)}</Text>
          </View>
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Action Buttons */}
      <View style={styles.footer}>
        <TouchableOpacity style={styles.btnOutline} onPress={() => printBill(bill)}>
          <Ionicons name="print-outline" size={20} color="#3B82F6" />
          <Text style={styles.btnOutlineText}>Print</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.btnSolid} onPress={() => shareBill(bill)}>
          <Ionicons name="share-social" size={20} color="#FFF" />
          <Text style={styles.btnSolidText}>Share PDF</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F3F4F6' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  errorText: { fontSize: 18, color: '#6B7280', marginBottom: 16 },
  backButton: { backgroundColor: '#3B82F6', paddingHorizontal: 20, paddingVertical: 10, borderRadius: 8 },
  backButtonText: { color: '#FFF', fontWeight: 'bold' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, backgroundColor: '#FFF', borderBottomWidth: 1, borderBottomColor: '#E5E7EB' },
  headerButton: { padding: 8 },
  headerTitle: { fontSize: 18, fontWeight: 'bold', color: '#1F2937' },
  content: { padding: 16 },
  card: { backgroundColor: '#FFF', borderRadius: 12, padding: 16, marginBottom: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 2, elevation: 2 },
  invoiceNo: { fontSize: 20, fontWeight: 'bold', color: '#1F2937' },
  dateText: { fontSize: 14, color: '#6B7280', marginTop: 4 },
  divider: { height: 1, backgroundColor: '#F3F4F6', marginVertical: 12 },
  sectionTitle: { fontSize: 16, fontWeight: 'bold', color: '#374151', marginBottom: 12 },
  infoRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  icon: { marginRight: 10 },
  infoText: { fontSize: 15, color: '#4B5563', flex: 1 },
  tripRow: { flexDirection: 'row', alignItems: 'flex-start' },
  tripPoint: { flexDirection: 'row', alignItems: 'flex-start' },
  dot: { width: 12, height: 12, borderRadius: 6, marginTop: 4, marginRight: 12 },
  tripLabel: { fontSize: 12, color: '#6B7280', fontWeight: 'bold', textTransform: 'uppercase' },
  tripValue: { fontSize: 15, color: '#1F2937', fontWeight: '600', marginTop: 2 },
  tripTime: { fontSize: 13, color: '#6B7280', marginTop: 2 },
  tripLine: { width: 2, height: 20, backgroundColor: '#E5E7EB', marginLeft: 5, marginVertical: 4 },
  fareRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  fareLabel: { fontSize: 14, color: '#4B5563' },
  fareValue: { fontSize: 14, color: '#1F2937', fontWeight: '600' },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  totalLabel: { fontSize: 15, fontWeight: 'bold', color: '#374151' },
  totalValue: { fontSize: 15, fontWeight: 'bold', color: '#1F2937' },
  balanceLabel: { fontSize: 18, fontWeight: 'bold', color: '#1E3A8A' },
  balanceValue: { fontSize: 20, fontWeight: 'bold', color: '#1D4ED8' },
  footer: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: '#FFF', flexDirection: 'row', padding: 16, borderTopWidth: 1, borderTopColor: '#E5E7EB' },
  btnOutline: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 12, borderWidth: 1, borderColor: '#3B82F6', borderRadius: 8, marginRight: 8 },
  btnOutlineText: { color: '#3B82F6', fontWeight: 'bold', marginLeft: 8, fontSize: 16 },
  btnSolid: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 12, backgroundColor: '#3B82F6', borderRadius: 8, marginLeft: 8 },
  btnSolidText: { color: '#FFF', fontWeight: 'bold', marginLeft: 8, fontSize: 16 },
});