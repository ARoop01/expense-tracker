// Sample Data Seeding Script
// Run this in your app to quickly populate with test data

import {
  addTransaction,
  addLoan,
  getCategories,
} from './src/db/repository';

export const seedSampleData = async () => {
  try {
    console.log('Seeding sample data...');

    // Get existing categories
    const categories = await getCategories();
    if (categories.length === 0) {
      console.error('No categories found. Please initialize database first.');
      return;
    }

    // Sample transactions for the past week
    const today = new Date();
    const transactions = [
      {
        amount: 250.50,
        daysAgo: 0,
        categoryName: 'Food',
        note: 'Lunch at restaurant',
      },
      {
        amount: 50.00,
        daysAgo: 0,
        categoryName: 'Transport',
        note: 'Uber ride',
      },
      {
        amount: 1200.00,
        daysAgo: 1,
        categoryName: 'Subscription',
        note: 'Netflix monthly',
      },
      {
        amount: 350.00,
        daysAgo: 2,
        categoryName: 'Food',
        note: 'Groceries',
      },
      {
        amount: 800.00,
        daysAgo: 3,
        categoryName: 'Entertainment',
        note: 'Movie tickets',
      },
      {
        amount: 150.00,
        daysAgo: 4,
        categoryName: 'Transport',
        note: 'Fuel',
      },
      {
        amount: 500.00,
        daysAgo: 5,
        categoryName: 'Other',
        note: 'Medical supplies',
      },
    ];

    for (const tx of transactions) {
      const date = new Date(today);
      date.setDate(date.getDate() - tx.daysAgo);
      const dateStr = date.toISOString().split('T')[0];

      const category = categories.find((c) => c.name === tx.categoryName);
      if (category) {
        await addTransaction(tx.amount, dateStr, category.id, tx.note);
        console.log(`Added transaction: ${tx.note}`);
      }
    }

    // Sample loans
    const loans = [
      {
        direction: 'lent' as const,
        person_name: 'John Doe',
        amount: 5000.00,
        daysAgo: 10,
        reason: 'Emergency medical expenses',
        urgency: 2,
      },
      {
        direction: 'lent' as const,
        person_name: 'Jane Smith',
        amount: 2000.00,
        daysAgo: 5,
        reason: 'Business startup loan',
        urgency: 1,
      },
      {
        direction: 'owed' as const,
        person_name: 'Bob Wilson',
        amount: 3500.00,
        daysAgo: 15,
        reason: 'Borrowed for car repair',
        urgency: 3,
      },
      {
        direction: 'owed' as const,
        person_name: 'Alice Johnson',
        amount: 1500.00,
        daysAgo: 7,
        reason: 'Rent advance',
        urgency: 2,
      },
    ];

    for (const loan of loans) {
      const date = new Date(today);
      date.setDate(date.getDate() - loan.daysAgo);
      const dateStr = date.toISOString().split('T')[0];

      await addLoan(
        loan.direction,
        loan.person_name,
        loan.amount,
        dateStr,
        loan.reason,
        loan.urgency
      );
      console.log(`Added loan: ${loan.person_name}`);
    }

    console.log('Sample data seeded successfully!');
  } catch (error) {
    console.error('Error seeding sample data:', error);
  }
};

// To use this script:
// 1. Import it in your DashboardScreen or App.tsx
// 2. Call seedSampleData() after database initialization
// 3. Comment it out after first run to avoid duplicates

// Example usage in DashboardScreen:
/*
import { seedSampleData } from '../utils/seedData';

// In your component:
useEffect(() => {
  const init = async () => {
    // Uncomment below to seed data once
    // await seedSampleData();
    loadData();
  };
  init();
}, []);
*/
