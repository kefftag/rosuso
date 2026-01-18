import * as SQLite from 'expo-sqlite';
import { Receipt } from '../types/Receipt';

let db: SQLite.SQLiteDatabase | null = null;

export async function initDatabase() {
  db = await SQLite.openDatabaseAsync('rosuso.db');

  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS receipts (
      id TEXT PRIMARY KEY,
      date TEXT NOT NULL,
      time TEXT NOT NULL,
      address TEXT NOT NULL,
      name TEXT NOT NULL,
      pax INTEGER NOT NULL,
      totalPaid REAL NOT NULL,
      taxRate INTEGER NOT NULL,
      businessPurpose TEXT NOT NULL,
      photoUri TEXT NOT NULL,
      notes TEXT,
      createdAt TEXT NOT NULL
    );
  `);
}

export async function saveReceipt(receipt: Receipt): Promise<void> {
  if (!db) throw new Error('Database not initialized');

  await db.runAsync(
    `INSERT OR REPLACE INTO receipts
     (id, date, time, address, name, pax, totalPaid, taxRate, businessPurpose, photoUri, notes, createdAt)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      receipt.id,
      receipt.date,
      receipt.time,
      receipt.address,
      receipt.name,
      receipt.pax,
      receipt.totalPaid,
      receipt.taxRate,
      receipt.businessPurpose,
      receipt.photoUri,
      receipt.notes,
      receipt.createdAt,
    ]
  );
}

export async function getAllReceipts(): Promise<Receipt[]> {
  if (!db) throw new Error('Database not initialized');

  const result = await db.getAllAsync<Receipt>(
    'SELECT * FROM receipts ORDER BY date DESC, time DESC'
  );

  return result;
}

export async function getReceiptById(id: string): Promise<Receipt | null> {
  if (!db) throw new Error('Database not initialized');

  const result = await db.getFirstAsync<Receipt>(
    'SELECT * FROM receipts WHERE id = ?',
    [id]
  );

  return result || null;
}

export async function deleteReceipt(id: string): Promise<void> {
  if (!db) throw new Error('Database not initialized');

  await db.runAsync('DELETE FROM receipts WHERE id = ?', [id]);
}

export async function updateReceipt(receipt: Receipt): Promise<void> {
  if (!db) throw new Error('Database not initialized');

  await db.runAsync(
    `UPDATE receipts
     SET date = ?, time = ?, address = ?, name = ?, pax = ?, totalPaid = ?,
         taxRate = ?, businessPurpose = ?, photoUri = ?, notes = ?
     WHERE id = ?`,
    [
      receipt.date,
      receipt.time,
      receipt.address,
      receipt.name,
      receipt.pax,
      receipt.totalPaid,
      receipt.taxRate,
      receipt.businessPurpose,
      receipt.photoUri,
      receipt.notes,
      receipt.id,
    ]
  );
}
