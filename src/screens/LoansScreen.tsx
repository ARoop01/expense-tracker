import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  RefreshControl,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { LoanRow } from '../components/LoanRow';
import { getLoansByDirection, markLoanReturned, deleteLoan, getCategories } from '../db/repository';
import { Loan, LoanDirection } from '../types';

export const LoansScreen = ({ navigation }: any) => {
  const [direction, setDirection] = useState<LoanDirection>('lent');
  const [loans, setLoans] = useState<Loan[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const loadLoans = async () => {
    const result = await getLoansByDirection(direction);
    setLoans(result);
  };

  useFocusEffect(
    useCallback(() => {
      loadLoans();
    }, [direction])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await loadLoans();
    setRefreshing(false);
  };

  const handleMarkReturned = async (id: number) => {
    Alert.alert(
      'Mark as Returned',
      'Do you want to create a transaction for this returned loan?',
      [
        {
          text: 'No',
          onPress: async () => {
            await markLoanReturned(id, false);
            loadLoans();
          },
        },
        {
          text: 'Yes',
          onPress: async () => {
            const categories = await getCategories();
            if (categories.length === 0) {
              Alert.alert('Error', 'No categories available. Please create one first.');
              return;
            }
            await markLoanReturned(id, true, categories[0].id);
            loadLoans();
            Alert.alert('Success', 'Loan marked as returned and transaction created');
          },
        },
        { text: 'Cancel', style: 'cancel' },
      ]
    );
  };

  const handleDeleteLoan = async (id: number) => {
    Alert.alert('Delete Loan', 'Are you sure you want to delete this loan?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await deleteLoan(id);
          loadLoans();
        },
      },
    ]);
  };

  const renderLoan = ({ item }: { item: Loan }) => (
    <LoanRow loan={item} onMarkReturned={handleMarkReturned} onDelete={handleDeleteLoan} />
  );

  return (
    <View style={styles.container}>
      {/* Segmented Control */}
      <View style={styles.segmentedControl}>
        <TouchableOpacity
          style={[styles.segment, direction === 'lent' && styles.segmentActive]}
          onPress={() => setDirection('lent')}
        >
          <Text
            style={[styles.segmentText, direction === 'lent' && styles.segmentTextActive]}
          >
            Lent
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.segment, direction === 'owed' && styles.segmentActive]}
          onPress={() => setDirection('owed')}
        >
          <Text
            style={[styles.segmentText, direction === 'owed' && styles.segmentTextActive]}
          >
            Owed
          </Text>
        </TouchableOpacity>
      </View>

      {/* Loans List */}
      <FlatList
        data={loans}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderLoan}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="receipt-outline" size={48} color="#D1D5DB" />
            <Text style={styles.emptyText}>No {direction} loans</Text>
          </View>
        }
      />

      {/* Add Loan Button */}
      <TouchableOpacity
        style={styles.addButton}
        onPress={() => navigation.navigate('AddLoan')}
      >
        <Ionicons name="add" size={24} color="#FFFFFF" />
        <Text style={styles.addButtonText}>Add Loan</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  segmentedControl: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    margin: 16,
    borderRadius: 12,
    padding: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  segment: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 8,
  },
  segmentActive: {
    backgroundColor: '#3B82F6',
  },
  segmentText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
  },
  segmentTextActive: {
    color: '#FFFFFF',
  },
  list: {
    padding: 16,
    paddingTop: 0,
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
