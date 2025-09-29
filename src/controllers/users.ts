import Database from "better-sqlite3";
import { CreateUserBody, UpdateUserBody, User, UserQuery } from "../types/users";

// 🛠️ Repository per le operazioni CRUD
export class UserRepository {
  
  // CREATE - Crea un nuovo utente
  static create(db: Database.Database, userData: CreateUserBody): User {
    const stmt = db.prepare(`
      INSERT INTO users (name, email, age) 
      VALUES (?, ?, ?)
    `);
    
    const result = stmt.run(userData.name, userData.email, userData.age);
    
    return this.findById(db, result.lastInsertRowid as number)!;
  }

  // READ - Ottieni tutti gli utenti con paginazione e ricerca
  static findAll(db: Database.Database, query: UserQuery = {}): { users: User[], total: number } {
    const { limit = 10, offset = 0, search } = query;
    
    let whereClause = '';
    const params: any[] = [];
    
    if (search) {
      whereClause = 'WHERE name LIKE ? OR email LIKE ?';
      params.push(`%${search}%`, `%${search}%`);
    }
    
    // Query per il conteggio totale
    const countStmt = db.prepare(`SELECT COUNT(*) as count FROM users ${whereClause}`);
    const { count: total } = countStmt.get(...params) as { count: number };
    
    // Query per i dati paginati
    const dataStmt = db.prepare(`
      SELECT 
        id,
        name,
        email,
        age,
        created_at as createdAt,
        updated_at as updatedAt
      FROM users 
      ${whereClause}
      ORDER BY created_at DESC
      LIMIT ? OFFSET ?
    `);
    
    const users = dataStmt.all(...params, limit, offset) as User[];
    
    return { users, total };
  }

  // READ - Ottieni un utente per ID
  static findById(db: Database.Database, id: number): User | null {
    const stmt = db.prepare(`
      SELECT 
        id,
        name,
        email,
        age,
        created_at as createdAt,
        updated_at as updatedAt
      FROM users 
      WHERE id = ?
    `);
    
    return stmt.get(id) as User || null;
  }

  // UPDATE - Aggiorna un utente esistente
  static update(db: Database.Database, id: number, userData: UpdateUserBody): User | null {
    const existingUser = this.findById(db, id);
    if (!existingUser) return null;

    const updates: string[] = [];
    const values: any[] = [];

    Object.entries(userData).forEach(([key, value]) => {
      if (value !== undefined) {
        updates.push(`${key} = ?`);
        values.push(value);
      }
    });

    if (updates.length === 0) return existingUser;

    values.push(id);
    
    const stmt = db.prepare(`
      UPDATE users 
      SET ${updates.join(', ')} 
      WHERE id = ?
    `);
    
    stmt.run(...values);
    
    return this.findById(db, id);
  }

  // DELETE - Elimina un utente
  static delete(db: Database.Database, id: number): boolean {
    const stmt = db.prepare('DELETE FROM users WHERE id = ?');
    const result = stmt.run(id);
    
    return result.changes > 0;
  }

  // Verifica se un email esiste già (per validazione)
  static emailExists(db: Database.Database, email: string, excludeId?: number): boolean {
    let query = 'SELECT COUNT(*) as count FROM users WHERE email = ?';
    const params: any[] = [email];
    
    if (excludeId) {
      query += ' AND id != ?';
      params.push(excludeId);
    }
    
    const stmt = db.prepare(query);
    const { count } = stmt.get(...params) as { count: number };
    
    return count > 0;
  }
}