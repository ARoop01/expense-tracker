import { getDatabase } from './db';
import {
  Category,
  Transaction,
  TransactionWithCategory,
  Loan,
  LoanDirection,
  LoanTotals,
  MonthlySpend,
} from '../types';

// ===== CATEGORIES =====

export const getCategories = async (): Promise<Category[]> => {
  const db = getDatabase();
  const result = await db.getAllAsync<Category>('SELECT * FROM categories ORDER BY name');
  return result;
};

export const addCategory = async (name: string, color: string): Promise<number> => {
  const db = getDatabase();
  const result = await db.runAsync('INSERT INTO categories (name, color) VALUES (?, ?)', [
    name,
    color,
  ]);
  return result.lastInsertRowId;
};

export const deleteCategory = async (id: number): Promise<void> => {
  const db = getDatabase();
  // Check if category has transactions
  const transactions = await db.getFirstAsync<{ count: number }>(
    'SELECT COUNT(*) as count FROM transactions WHERE categoryId = ?',
    [id]
  );
  
  if (transactions && transactions.count > 0) {
    throw new Error('Cannot delete category with existing transactions');
  }
  
  await db.runAsync('DELETE FROM categories WHERE id = ?', [id]);
};

// ===== TRANSACTIONS =====

export const addTransaction = async (
  amount: number,
  date: string,
  categoryId: number,
  note: string
): Promise<number> => {
  const db = getDatabase();
  const result = await db.runAsync(
    'INSERT INTO transactions (amount, date, categoryId, note) VALUES (?, ?, ?, ?)',
    [amount, date, categoryId, note]
  );
  return result.lastInsertRowId;
};

export const getTransactions = async (): Promise<TransactionWithCategory[]> => {
  const db = getDatabase();
  const result = await db.getAllAsync<TransactionWithCategory>(`
    SELECT 
      t.*,
      c.name as categoryName,
      c.color as categoryColor
    FROM transactions t
    JOIN categories c ON t.categoryId = c.id
    ORDER BY t.date DESC, t.created_at DESC
  `);
  return result;
};

export const getTransactionsByDate = async (date: string): Promise<TransactionWithCategory[]> => {
  const db = getDatabase();
  const result = await db.getAllAsync<TransactionWithCategory>(
    `
    SELECT 
      t.*,
      c.name as categoryName,
      c.color as categoryColor
    FROM transactions t
    JOIN categories c ON t.categoryId = c.id
    WHERE t.date = ?
    ORDER BY t.created_at DESC
  `,
    [date]
  );
  return result;
};

export const deleteTransaction = async (id: number): Promise<void> => {
  const db = getDatabase();
  await db.runAsync('DELETE FROM transactions WHERE id = ?', [id]);
};

// ===== SUMMARY HELPERS =====

export const getTotalForDate = async (date: string): Promise<number> => {
  const db = getDatabase();
  const result = await db.getFirstAsync<{ total: number | null }>(
    'SELECT SUM(amount) as total FROM transactions WHERE date = ?',
    [date]
  );
  return result?.total ?? 0;
};

export const getTotalForMonth = async (year: number, month: number): Promise<number> => {
  const db = getDatabase();
  // month is 0-indexed in JS Date, but we store YYYY-MM-DD
  const monthStr = String(month + 1).padStart(2, '0');
  const pattern = `${year}-${monthStr}-%`;

  const result = await db.getFirstAsync<{ total: number | null }>(
    'SELECT SUM(amount) as total FROM transactions WHERE date LIKE ?',
    [pattern]
  );
  return result?.total ?? 0;
};

export const getMonthlySpendByDay = async (year: number, month: number): Promise<MonthlySpend[]> => {
  const db = getDatabase();
  const monthStr = String(month + 1).padStart(2, '0');
  const pattern = `${year}-${monthStr}-%`;

  const result = await db.getAllAsync<{ date: string; amount: number }>(
    `
    SELECT date, SUM(amount) as amount
    FROM transactions
    WHERE date LIKE ?
    GROUP BY date
    ORDER BY date
  `,
    [pattern]
  );

  // Extract day from YYYY-MM-DD
  return result.map((row) => ({
    day: parseInt(row.date.split('-')[2], 10),
    amount: row.amount,
  }));
};

// ===== LOANS =====

export const addLoan = async (
  direction: LoanDirection,
  person_name: string,
  amount: number,
  date: string,
  reason: string,
  urgency: number
): Promise<number> => {
  const db = getDatabase();
  const result = await db.runAsync(
    'INSERT INTO loans (direction, person_name, amount, date, reason, urgency) VALUES (?, ?, ?, ?, ?, ?)',
    [direction, person_name, amount, date, reason, urgency]
  );
  return result.lastInsertRowId;
};

export const getLoansByDirection = async (direction: LoanDirection): Promise<Loan[]> => {
  const db = getDatabase();
  const result = await db.getAllAsync<Loan>(
    'SELECT * FROM loans WHERE direction = ? ORDER BY returned ASC, date DESC',
    [direction]
  );
  return result;
};

export const markLoanReturned = async (id: number, createTransaction: boolean, categoryId?: number): Promise<void> => {
  const db = getDatabase();

  // Get loan details
  const loan = await db.getFirstAsync<Loan>('SELECT * FROM loans WHERE id = ?', [id]);
  if (!loan) return;

  // Mark as returned
  await db.runAsync('UPDATE loans SET returned = 1 WHERE id = ?', [id]);

  // Optionally create matching transaction
  if (createTransaction && categoryId) {
    const today = new Date().toISOString().split('T')[0];
    await addTransaction(
      loan.amount,
      today,
      categoryId,
      `Loan returned: ${loan.person_name} - ${loan.reason}`
    );
  }
};

export const deleteLoan = async (id: number): Promise<void> => {
  const db = getDatabase();
  await db.runAsync('DELETE FROM loans WHERE id = ?', [id]);
};

export const getTotalsForLoans = async (): Promise<LoanTotals> => {
  const db = getDatabase();

  const lentResult = await db.getFirstAsync<{ total: number | null }>(
    'SELECT SUM(amount) as total FROM loans WHERE direction = ? AND returned = 0',
    ['lent']
  );

  const owedResult = await db.getFirstAsync<{ total: number | null }>(
    'SELECT SUM(amount) as total FROM loans WHERE direction = ? AND returned = 0',
    ['owed']
  );

  const urgentResult = await db.getFirstAsync<{ count: number }>(
    'SELECT COUNT(*) as count FROM loans WHERE returned = 0 AND urgency >= 2'
  );

  return {
    totalLent: lentResult?.total ?? 0,
    totalOwed: owedResult?.total ?? 0,
    urgentCount: urgentResult?.count ?? 0,
  };
};

// Check if loan is overdue (simple helper)
export const isOverdue = (loanDate: string): boolean => {
  const today = new Date().toISOString().split('T')[0];
  return loanDate < today;
};
