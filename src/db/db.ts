import * as SQLite from 'expo-sqlite';

const DB_NAME = 'expense_loans.db';

let db: SQLite.SQLiteDatabase | null = null;

// Open database connection
export const openDatabase = async (): Promise<SQLite.SQLiteDatabase> => {
  if (db) return db;
  db = await SQLite.openDatabaseAsync(DB_NAME);
  return db;
};

// Initialize database schema
export const initDatabase = async (): Promise<void> => {
  const database = await openDatabase();

  // Create categories table
  await database.execAsync(`
    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      color TEXT NOT NULL,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // Create transactions table
  await database.execAsync(`
    CREATE TABLE IF NOT EXISTS transactions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      amount REAL NOT NULL,
      date TEXT NOT NULL,
      categoryId INTEGER NOT NULL,
      note TEXT,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (categoryId) REFERENCES categories(id)
    );
  `);

  // Create loans table
  await database.execAsync(`
    CREATE TABLE IF NOT EXISTS loans (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      direction TEXT NOT NULL CHECK(direction IN ('lent', 'owed')),
      person_name TEXT NOT NULL,
      amount REAL NOT NULL,
      date TEXT NOT NULL,
      reason TEXT,
      urgency INTEGER DEFAULT 0,
      returned INTEGER DEFAULT 0,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // Seed default categories if empty
  const result = await database.getFirstAsync<{ count: number }>(
    'SELECT COUNT(*) as count FROM categories'
  );

  if (result && result.count === 0) {
    await seedDefaultCategories(database);
  }
};

// Seed default categories
const seedDefaultCategories = async (database: SQLite.SQLiteDatabase): Promise<void> => {
  const defaultCategories = [
    { name: 'Food', color: '#FF6B6B' },
    { name: 'Transport', color: '#4ECDC4' },
    { name: 'Entertainment', color: '#95E1D3' },
    { name: 'Subscription', color: '#F38181' },
    { name: 'Other', color: '#AAA69D' },
  ];

  for (const category of defaultCategories) {
    await database.runAsync(
      'INSERT INTO categories (name, color) VALUES (?, ?)',
      [category.name, category.color]
    );
  }
};

export const getDatabase = (): SQLite.SQLiteDatabase => {
  if (!db) throw new Error('Database not initialized');
  return db;
};
