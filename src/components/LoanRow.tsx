import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Loan } from '../types';

interface LoanRowProps {
  loan: Loan;
  onMarkReturned?: (id: number) => void;
  onDelete?: (id: number) => void;
}

export const LoanRow: React.FC<LoanRowProps> = ({ loan, onMarkReturned, onDelete }) => {
  const isLent = loan.direction === 'lent';
  const bgColor = isLent ? '#E6F9F1' : '#FFF4E6';
  const accentColor = isLent ? '#2BB673' : '#FF8A00';

  const getUrgencyBadge = () => {
    if (loan.urgency === 0) return null;
    const urgencyText = '!'.repeat(loan.urgency);
    return (
      <View style={styles.urgencyBadge}>
        <Text style={styles.urgencyText}>{urgencyText}</Text>
      </View>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: bgColor }]}>
      <View style={[styles.indicator, { backgroundColor: accentColor }]} />
      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.personName}>{loan.person_name}</Text>
          <Text style={styles.amount}>₹{loan.amount.toFixed(2)}</Text>
        </View>
        {loan.reason ? <Text style={styles.reason}>{loan.reason}</Text> : null}
        <View style={styles.footer}>
          <Text style={styles.date}>{loan.date}</Text>
          {getUrgencyBadge()}
          {loan.returned === 1 && (
            <View style={styles.returnedBadge}>
              <Ionicons name="checkmark-circle" size={16} color="#10B981" />
              <Text style={styles.returnedText}>Returned</Text>
            </View>
          )}
        </View>
      </View>
      <View style={styles.actions}>
        {loan.returned === 0 && onMarkReturned && (
          <TouchableOpacity onPress={() => onMarkReturned(loan.id)} style={styles.actionBtn}>
            <Ionicons name="checkmark" size={20} color="#10B981" />
          </TouchableOpacity>
        )}
        {onDelete && (
          <TouchableOpacity onPress={() => onDelete(loan.id)} style={styles.actionBtn}>
            <Ionicons name="trash-outline" size={20} color="#EF4444" />
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    borderRadius: 12,
    padding: 16,
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  indicator: {
    width: 4,
    borderRadius: 2,
    marginRight: 12,
  },
  content: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  personName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  amount: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
  },
  reason: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 8,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  date: {
    fontSize: 12,
    color: '#9CA3AF',
  },
  urgencyBadge: {
    backgroundColor: '#FFEBEB',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  urgencyText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FF3B30',
  },
  returnedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  returnedText: {
    fontSize: 12,
    color: '#10B981',
    fontWeight: '500',
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionBtn: {
    padding: 8,
    justifyContent: 'center',
  },
});
