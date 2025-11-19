import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  Switch,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { addLoan } from '../db/repository';
import { LoanDirection } from '../types';

export const AddLoanScreen = ({ navigation }: any) => {
  const [direction, setDirection] = useState<LoanDirection>('lent');
  const [personName, setPersonName] = useState('');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [reason, setReason] = useState('');
  const [urgency, setUrgency] = useState(0);
  const [createTransaction, setCreateTransaction] = useState(false);

  const handleSubmit = async () => {
    if (!personName.trim()) {
      Alert.alert('Error', 'Please enter person name');
      return;
    }

    if (!amount || parseFloat(amount) <= 0) {
      Alert.alert('Error', 'Please enter a valid amount');
      return;
    }

    try {
      await addLoan(direction, personName.trim(), parseFloat(amount), date, reason, urgency);
      Alert.alert('Success', 'Loan added successfully', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (error) {
      console.error('Error adding loan:', error);
      Alert.alert('Error', 'Failed to add loan');
    }
  };

  const urgencyOptions = [
    { value: 0, label: 'None', color: '#9CA3AF' },
    { value: 1, label: '!', color: '#F59E0B' },
    { value: 2, label: '!!', color: '#EF4444' },
    { value: 3, label: '!!!', color: '#DC2626' },
  ];

  return (
    <ScrollView style={styles.container}>
      <View style={styles.form}>
        {/* Direction Selection */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Type</Text>
          <View style={styles.directionRow}>
            <TouchableOpacity
              style={[
                styles.directionBtn,
                { backgroundColor: direction === 'lent' ? '#E6F9F1' : '#F3F4F6' },
              ]}
              onPress={() => setDirection('lent')}
            >
              <Text
                style={[
                  styles.directionText,
                  { color: direction === 'lent' ? '#2BB673' : '#6B7280' },
                ]}
              >
                I Lent
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.directionBtn,
                { backgroundColor: direction === 'owed' ? '#FFF4E6' : '#F3F4F6' },
              ]}
              onPress={() => setDirection('owed')}
            >
              <Text
                style={[
                  styles.directionText,
                  { color: direction === 'owed' ? '#FF8A00' : '#6B7280' },
                ]}
              >
                I Owe
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Person Name */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Person Name</Text>
          <TextInput
            style={styles.input}
            value={personName}
            onChangeText={setPersonName}
            placeholder="Enter name"
            placeholderTextColor="#9CA3AF"
          />
        </View>

        {/* Amount */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Amount (₹)</Text>
          <TextInput
            style={styles.input}
            value={amount}
            onChangeText={setAmount}
            keyboardType="decimal-pad"
            placeholder="0.00"
            placeholderTextColor="#9CA3AF"
          />
        </View>

        {/* Date */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Date</Text>
          <TextInput
            style={styles.input}
            value={date}
            onChangeText={setDate}
            placeholder="YYYY-MM-DD"
            placeholderTextColor="#9CA3AF"
          />
          <Text style={styles.hint}>Format: YYYY-MM-DD (e.g., 2024-12-25)</Text>
        </View>

        {/* Reason */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Reason (Optional)</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            value={reason}
            onChangeText={setReason}
            placeholder="Why this loan?"
            placeholderTextColor="#9CA3AF"
            multiline
            numberOfLines={3}
          />
        </View>

        {/* Urgency */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Urgency</Text>
          <View style={styles.urgencyRow}>
            {urgencyOptions.map((option) => (
              <TouchableOpacity
                key={option.value}
                style={[
                  styles.urgencyBtn,
                  urgency === option.value && {
                    backgroundColor: option.color,
                    borderColor: option.color,
                  },
                ]}
                onPress={() => setUrgency(option.value)}
              >
                <Text
                  style={[
                    styles.urgencyBtnText,
                    urgency === option.value && { color: '#FFFFFF' },
                  ]}
                >
                  {option.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Create Transaction Toggle */}
        <View style={styles.inputGroup}>
          <View style={styles.toggleRow}>
            <View style={styles.toggleLabel}>
              <Text style={styles.label}>Add transaction on settlement</Text>
              <Text style={styles.hint}>
                Create a transaction when marking this loan as returned
              </Text>
            </View>
            <Switch
              value={createTransaction}
              onValueChange={setCreateTransaction}
              trackColor={{ false: '#E5E7EB', true: '#93C5FD' }}
              thumbColor={createTransaction ? '#3B82F6' : '#F3F4F6'}
            />
          </View>
        </View>

        {/* Submit Button */}
        <TouchableOpacity style={styles.submitButton} onPress={handleSubmit}>
          <Ionicons name="checkmark" size={24} color="#FFFFFF" />
          <Text style={styles.submitButtonText}>Add Loan</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  form: {
    padding: 16,
  },
  inputGroup: {
    marginBottom: 24,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: '#111827',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  hint: {
    fontSize: 12,
    color: '#9CA3AF',
    marginTop: 4,
  },
  directionRow: {
    flexDirection: 'row',
    gap: 12,
  },
  directionBtn: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  directionText: {
    fontSize: 16,
    fontWeight: '600',
  },
  urgencyRow: {
    flexDirection: 'row',
    gap: 8,
  },
  urgencyBtn: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    borderWidth: 2,
    borderColor: '#E5E7EB',
  },
  urgencyBtnText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
  },
  toggleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  toggleLabel: {
    flex: 1,
    marginRight: 12,
  },
  submitButton: {
    flexDirection: 'row',
    backgroundColor: '#3B82F6',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});
