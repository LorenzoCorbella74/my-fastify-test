import Database from 'better-sqlite3';
import path from 'path';


// 🚀 Inizializzazione del database
const dbPath = path.join(__dirname, '..', 'database.sqlite');
export const db = new Database(dbPath) as any;

// 📋 Creazione delle tabelle
export function initializeDatabase() {
  // Abilita le foreign keys
  db.pragma('foreign_keys = ON');
  
  // Crea la tabella users se non exists
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      age INTEGER NOT NULL CHECK (age >= 0 AND age <= 150),
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // Trigger per aggiornare updated_at automaticamente
  db.exec(`
    CREATE TRIGGER IF NOT EXISTS update_users_updated_at
    AFTER UPDATE ON users
    FOR EACH ROW
    BEGIN
      UPDATE users SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
    END;
  `);

  console.log('✅ Database inizializzato con successo!');

  // Inserisci alcuni dati di esempio se la tabella è vuota
  const count = db.prepare('SELECT COUNT(*) as count FROM users').get() as { count: number };
  
  if (count.count === 0) {
    const insertUser = db.prepare(`
      INSERT INTO users (name, email, age) 
      VALUES (?, ?, ?)
    `);
    
    const users = [
      ['Mario Rossi', 'mario.rossi@email.com', 30],
      ['Laura Bianchi', 'laura.bianchi@email.com', 25],
      ['Giuseppe Verdi', 'giuseppe.verdi@email.com', 45]
    ];

    for (const user of users) {
      insertUser.run(...user);
    }
    
    console.log('🎉 Dati di esempio inseriti!');
  }
}


