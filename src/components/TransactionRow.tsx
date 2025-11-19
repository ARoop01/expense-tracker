import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { TransactionWithCategory } from '../types';

interface TransactionRowProps {
  transaction: TransactionWithCategory;
  onDelete?: (id: number) => void;
}

export const TransactionRow: React.FC<TransactionRowProps> = ({ transaction, onDelete }) => {
  return (
    <View style={styles.container}>
      <View style={[styles.indicator, { backgroundColor: transaction.categoryColor }]} />
      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.category}>{transaction.categoryName}</Text>
          <Text style={styles.amount}>₹{transaction.amount.toFixed(2)}</Text>
        </View>
        {transaction.note ? <Text style={styles.note}>{transaction.note}</Text> : null}
        <Text style={styles.date}>{transaction.date}</Text>
      </View>
      {onDelete && (
        <TouchableOpacity onPress={() => onDelete(transaction.id)} style={styles.deleteBtn}>
          <Ionicons name="trash-outline" size={20} color="#EF4444" />
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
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
  category: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  amount: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
  },
  note: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 4,
  },
  date: {
    fontSize: 12,
    color: '#9CA3AF',
  },
  deleteBtn: {
    padding: 8,
    justifyContent: 'center',
  },
});
