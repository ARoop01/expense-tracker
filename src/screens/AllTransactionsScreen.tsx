import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  Modal,
  TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { TransactionRow } from '../components/TransactionRow';
import { getTransactions, getTransactionsByDate, deleteTransaction } from '../db/repository';
import { TransactionWithCategory } from '../types';

export const AllTransactionsScreen = () => {
  const [transactions, setTransactions] = useState<TransactionWithCategory[]>([]);
  const [filterModalVisible, setFilterModalVisible] = useState(false);
  const [filterDate, setFilterDate] = useState('');
  const [isFiltered, setIsFiltered] = useState(false);

  useEffect(() => {
    loadAllTransactions();
  }, []);

  const loadAllTransactions = async () => {
    const allTransactions = await getTransactions();
    setTransactions(allTransactions);
    setIsFiltered(false);
    setFilterDate('');
  };

  const loadTransactionsByDate = async (date: string) => {
    const dateTransactions = await getTransactionsByDate(date);
    setTransactions(dateTransactions);
    setIsFiltered(true);
    setFilterDate(date);
    setFilterModalVisible(false);
  };

  const handleDeleteTransaction = async (id: number) => {
    Alert.alert('Delete Transaction', 'Are you sure you want to delete this transaction?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await deleteTransaction(id);
          if (isFiltered && filterDate) {
            loadTransactionsByDate(filterDate);
          } else {
            loadAllTransactions();
          }
        },
      },
    ]);
  };

  const renderTransaction = ({ item }: { item: TransactionWithCategory }) => (
    <TransactionRow transaction={item} onDelete={handleDeleteTransaction} />
  );

  const groupTransactionsByDate = () => {
    const grouped: { [key: string]: TransactionWithCategory[] } = {};
    transactions.forEach((tx) => {
      if (!grouped[tx.date]) {
        grouped[tx.date] = [];
      }
      grouped[tx.date].push(tx);
    });
    return grouped;
  };

  const groupedData = groupTransactionsByDate();
  const dates = Object.keys(groupedData).sort((a, b) => b.localeCompare(a));

  return (
    <View style={styles.container}>
      {/* Filter Bar */}
      <View style={styles.filterBar}>
        <TouchableOpacity
          style={styles.filterButton}
          onPress={() => setFilterModalVisible(true)}
        >
          <Ionicons name="calendar-outline" size={20} color="#3B82F6" />
          <Text style={styles.filterButtonText}>
            {isFiltered ? `Filtered: ${filterDate}` : 'Filter by Date'}
          </Text>
        </TouchableOpacity>
        {isFiltered && (
          <TouchableOpacity style={styles.clearButton} onPress={loadAllTransactions}>
            <Ionicons name="close-circle" size={20} color="#EF4444" />
            <Text style={styles.clearButtonText}>Clear</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Transactions List */}
      <FlatList
        data={dates}
        keyExtractor={(date) => date}
        renderItem={({ item: date }) => (
          <View style={styles.dateSection}>
            <Text style={styles.dateHeader}>{formatDate(date)}</Text>
            <Text style={styles.dateTotalLabel}>
              Total: ₹{groupedData[date].reduce((sum, tx) => sum + tx.amount, 0).toFixed(2)}
            </Text>
            {groupedData[date].map((tx) => (
              <TransactionRow key={tx.id} transaction={tx} onDelete={handleDeleteTransaction} />
            ))}
          </View>
        )}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="receipt-outline" size={48} color="#D1D5DB" />
            <Text style={styles.emptyText}>
              {isFiltered ? 'No transactions on this date' : 'No transactions yet'}
            </Text>
          </View>
        }
      />

      {/* Filter Modal */}
      <Modal
        visible={filterModalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setFilterModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Filter by Date</Text>
              <TouchableOpacity onPress={() => setFilterModalVisible(false)}>
                <Ionicons name="close" size={24} color="#111827" />
              </TouchableOpacity>
            </View>

            <Text style={styles.inputLabel}>Enter Date (YYYY-MM-DD)</Text>
            <TextInput
              style={styles.input}
              value={filterDate}
              onChangeText={setFilterDate}
              placeholder="2024-12-25"
              placeholderTextColor="#9CA3AF"
            />

            <View style={styles.quickFilters}>
              <Text style={styles.quickFilterLabel}>Quick Filters:</Text>
              <TouchableOpacity
                style={styles.quickFilterButton}
                onPress={() => {
                  const today = new Date().toISOString().split('T')[0];
                  loadTransactionsByDate(today);
                }}
              >
                <Text style={styles.quickFilterText}>Today</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.quickFilterButton}
                onPress={() => {
                  const yesterday = new Date();
                  yesterday.setDate(yesterday.getDate() - 1);
                  loadTransactionsByDate(yesterday.toISOString().split('T')[0]);
                }}
              >
                <Text style={styles.quickFilterText}>Yesterday</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.quickFilterButton}
                onPress={() => {
                  const lastWeek = new Date();
                  lastWeek.setDate(lastWeek.getDate() - 7);
                  loadTransactionsByDate(lastWeek.toISOString().split('T')[0]);
                }}
              >
                <Text style={styles.quickFilterText}>Last Week</Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={styles.modalSubmitButton}
              onPress={() => {
                if (filterDate) {
                  loadTransactionsByDate(filterDate);
                }
              }}
            >
              <Text style={styles.modalSubmitText}>Apply Filter</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const formatDate = (dateStr: string): string => {
  const date = new Date(dateStr + 'T00:00:00');
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  if (dateStr === today.toISOString().split('T')[0]) {
    return 'Today';
  } else if (dateStr === yesterday.toISOString().split('T')[0]) {
    return 'Yesterday';
  } else {
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  }
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  filterBar: {
    flexDirection: 'row',
    padding: 16,
    backgroundColor: '#FFFFFF',
    gap: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  filterButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EFF6FF',
    padding: 12,
    borderRadius: 8,
    gap: 8,
  },
  filterButtonText: {
    fontSize: 14,
    color: '#3B82F6',
    fontWeight: '500',
  },
  clearButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEE2E2',
    padding: 12,
    borderRadius: 8,
    gap: 8,
  },
  clearButtonText: {
    fontSize: 14,
    color: '#EF4444',
    fontWeight: '500',
  },
  list: {
    padding: 16,
  },
  dateSection: {
    marginBottom: 24,
  },
  dateHeader: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 4,
  },
  dateTotalLabel: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 12,
  },
  emptyState: {
    padding: 48,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 14,
    color: '#9CA3AF',
    marginTop: 12,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 24,
    minHeight: 350,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#111827',
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#F3F4F6',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: '#111827',
    marginBottom: 20,
  },
  quickFilters: {
    marginBottom: 24,
  },
  quickFilterLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 12,
  },
  quickFilterButton: {
    backgroundColor: '#F3F4F6',
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
  },
  quickFilterText: {
    fontSize: 14,
    color: '#111827',
    fontWeight: '500',
  },
  modalSubmitButton: {
    backgroundColor: '#3B82F6',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  modalSubmitText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});
