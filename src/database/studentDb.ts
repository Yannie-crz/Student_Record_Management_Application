import type { SQLiteDatabase } from 'expo-sqlite';
import type { Student, StudentInput } from '../types/student';

export const DATABASE_NAME = 'students.db';

/**
 * Initializes the local SQLite database schema on app startup.
 */
export async function initializeDatabase(db: SQLiteDatabase): Promise<void> {
  await db.execAsync(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS students (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      course TEXT NOT NULL,
      age INTEGER NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);
}

/**
 * Retrieves all registered students, optionally filtered by name or course.
 */
export async function getAllStudents(
  db: SQLiteDatabase,
  searchQuery?: string
): Promise<Student[]> {
  const trimmed = searchQuery?.trim();
  if (trimmed) {
    const pattern = `%${trimmed}%`;
    return db.getAllAsync<Student>(
      'SELECT id, name, course, age, created_at FROM students WHERE name LIKE ? OR course LIKE ? ORDER BY id DESC',
      [pattern, pattern]
    );
  }

  return db.getAllAsync<Student>(
    'SELECT id, name, course, age, created_at FROM students ORDER BY id DESC'
  );
}

/**
 * Inserts a new student record into the SQLite database.
 */
export async function addStudent(
  db: SQLiteDatabase,
  input: StudentInput
): Promise<number> {
  const result = await db.runAsync(
    'INSERT INTO students (name, course, age) VALUES (?, ?, ?)',
    [input.name.trim(), input.course.trim(), input.age]
  );
  return result.lastInsertRowId;
}

/**
 * Updates an existing student record by ID.
 */
export async function updateStudent(
  db: SQLiteDatabase,
  id: number,
  input: StudentInput
): Promise<void> {
  await db.runAsync(
    'UPDATE students SET name = ?, course = ?, age = ? WHERE id = ?',
    [input.name.trim(), input.course.trim(), input.age, id]
  );
}

/**
 * Deletes a student record by ID.
 */
export async function deleteStudent(
  db: SQLiteDatabase,
  id: number
): Promise<void> {
  await db.runAsync('DELETE FROM students WHERE id = ?', [id]);
}
