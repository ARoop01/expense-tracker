import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  RefreshControl,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { TransactionRow } from '../components/TransactionRow';
import { SimpleChart } from '../components/SimpleChart';
import {
  getTotalForDate,
  getTotalForMonth,
  getTransactionsByDate,
  getMonthlySpendByDay,
  getTotalsForLoans,
  deleteTransaction,
} from '../db/repository';
import { TransactionWithCategory, MonthlySpend, LoanTotals } from '../types';

export const DashboardScreen = ({ navigation }: any) => {
  const [todayTotal, setTodayTotal] = useState(0);
  const [monthTotal, setMonthTotal] = useState(0);
  const [todayTransactions, setTodayTransactions] = useState<TransactionWithCategory[]>([]);
  const [monthlySpend, setMonthlySpend] = useState<MonthlySpend[]>([]);
  const [loanTotals, setLoanTotals] = useState<LoanTotals>({
    totalLent: 0,
    totalOwed: 0,
    urgentCount: 0,
  });
  const [refreshing, setRefreshing] = useState(false);

  const today = new Date();
  const todayStr = today.toISOString().split('T')[0];
  const currentMonth = today.getMonth();
  const currentYear = today.getFullYear();

  const loadData = async () => {
    try {
      const [dayTotal, monthTot, transactions, spending, loans] = await Promise.all([
        getTotalForDate(todayStr),
        getTotalForMonth(currentYear, currentMonth),
        getTransactionsByDate(todayStr),
        getMonthlySpendByDay(currentYear, currentMonth),
        getTotalsForLoans(),
      ]);

      setTodayTotal(dayTotal);
      setMonthTotal(monthTot);
      setTodayTransactions(transactions);
      setMonthlySpend(spending);
      setLoanTotals(loans);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
      Alert.alert('Error', 'Failed to load dashboard data');
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const handleDeleteTransaction = async (id: number) => {
    Alert.alert('Delete Transaction', 'Are you sure you want to delete this transaction?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await deleteTransaction(id);
          loadData();
        },
      },
    ]);
  };

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Expense Tracker</Text>
        <Text style={styles.headerDate}>{today.toLocaleDateString()}</Text>
      </View>

      {/* Summary Cards */}
      <View style={styles.summaryRow}>
        <View style={[styles.summaryCard, { backgroundColor: '#EFF6FF' }]}>
          <Text style={styles.summaryLabel}>Today</Text>
          <Text style={styles.summaryAmount}>₹{todayTotal.toFixed(2)}</Text>
        </View>
        <View style={[styles.summaryCard, { backgroundColor: '#F0FDF4' }]}>
          <Text style={styles.summaryLabel}>This Month</Text>
          <Text style={styles.summaryAmount}>₹{monthTotal.toFixed(2)}</Text>
        </View>
      </View>

      {/* Loans Summary */}
      <View style={styles.loansSection}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Loans Summary</Text>
          <TouchableOpacity onPress={() => navigation.navigate('Loans')}>
            <Text style={styles.viewAllText}>View All →</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.loansSummaryRow}>
          <View style={[styles.loanCard, { backgroundColor: '#E6F9F1' }]}>
            <Text style={styles.loanLabel}>Lent</Text>
            <Text style={styles.loanAmount}>₹{loanTotals.totalLent.toFixed(2)}</Text>
          </View>
          <View style={[styles.loanCard, { backgroundColor: '#FFF4E6' }]}>
            <Text style={styles.loanLabel}>Owed</Text>
            <Text style={styles.loanAmount}>₹{loanTotals.totalOwed.toFixed(2)}</Text>
          </View>
          {loanTotals.urgentCount > 0 && (
            <View style={[styles.loanCard, { backgroundColor: '#FFEBEB' }]}>
              <Text style={styles.loanLabel}>Urgent</Text>
              <Text style={styles.loanAmount}>{loanTotals.urgentCount}</Text>
            </View>
          )}
        </View>
      </View>

      {/* Monthly Chart */}
      <SimpleChart data={monthlySpend} month={currentMonth} year={currentYear} />

      {/* Today's Transactions */}
      <View style={styles.transactionsSection}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Today's Transactions</Text>
          <TouchableOpacity onPress={() => navigation.navigate('AllTransactions')}>
            <Text style={styles.viewAllText}>View All →</Text>
          </TouchableOpacity>
        </View>
        {todayTransactions.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>No transactions today</Text>
          </View>
        ) : (
          todayTransactions.map((transaction) => (
            <TransactionRow
              key={transaction.id}
              transaction={transaction}
              onDelete={handleDeleteTransaction}
            />
          ))
        )}
      </View>

      {/* Add Transaction Button */}
      <TouchableOpacity
        style={styles.addButton}
        onPress={() => navigation.navigate('AddTransaction')}
      >
        <Ionicons name="add" size={24} color="#FFFFFF" />
        <Text style={styles.addButtonText}>Add Transaction</Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  header: {
    padding: 20,
    backgroundColor: '#FFFFFF',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 4,
  },
  headerDate: {
    fontSize: 14,
    color: '#6B7280',
  },
  summaryRow: {
    flexDirection: 'row',
    padding: 16,
    gap: 12,
  },
  summaryCard: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
  },
  summaryLabel: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 4,
  },
  summaryAmount: {
    fontSize: 20,
    fontWeight: '700',
    color: '#111827',
  },
  loansSection: {
    padding: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
  },
  viewAllText: {
    fontSize: 14,
    color: '#3B82F6',
    fontWeight: '500',
  },
  loansSummaryRow: {
    flexDirection: 'row',
    gap: 12,
  },
  loanCard: {
    flex: 1,
    padding: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  loanLabel: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 4,
  },
  loanAmount: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
  },
  transactionsSection: {
    padding: 16,
  },
  emptyState: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 32,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 14,
    color: '#9CA3AF',
  },
  addButton: {
    flexDirection: 'row',
    backgroundColor: '#3B82F6',
    margin: 16,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  addButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});
