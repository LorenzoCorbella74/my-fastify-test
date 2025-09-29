import fp from 'fastify-plugin';
import Database from 'better-sqlite3';
import path from 'path';
import { FastifyInstance, FastifyPluginCallback } from 'fastify';

// 🔧 Interface per le opzioni del plugin
export interface DatabasePluginOptions {
  dbPath?: string;
  foreignKeys?: boolean;
  verbose?: boolean;
}

// 🗄️ Interface per il database decorator
export interface DatabaseInstance {
  db: Database.Database;
}

// 📋 Dichiarazione dei tipi per TypeScript (declaration merging)
declare module 'fastify' {
  interface FastifyInstance {
    db: Database.Database;
  }
}

// 🚀 Plugin per la gestione del database SQLite
const databasePlugin: FastifyPluginCallback<DatabasePluginOptions> = (
  fastify: FastifyInstance,
  options: DatabasePluginOptions,
  done
) => {
  const {
    dbPath = path.join(__dirname, '..', 'database.sqlite'),
    foreignKeys = true,
    verbose = false
  } = options;

  try {
    // 📂 Inizializzazione del database
    const db = new Database(dbPath, { verbose: verbose ? console.log : undefined });
    
    // ⚙️ Configurazione del database
    if (foreignKeys) {
      db.pragma('foreign_keys = ON');
    }
    
    // 🔧 Decora l'istanza Fastify con il database
    fastify.decorate('db', db);
    
    // 📋 Crea le tabelle se non esistono
    initializeTables(db, fastify);
    
    // 🧹 Hook per chiudere la connessione quando il server si chiude
    fastify.addHook('onClose', (fastify, done) => {
      fastify.log.info('🗄️ Chiusura connessione database...');
      if (fastify.db) {
        fastify.db.close();
        fastify.log.info('✅ Database chiuso correttamente');
      }
      done();
    });
    
    fastify.log.info('✅ Plugin database inizializzato con successo!');
    
    done();
  } catch (error) {
    fastify.log.error({ error }, '❌ Errore durante l\'inizializzazione del database');
    done(error as Error);
  }
};

// 📋 Funzione per inizializzare le tabelle
function initializeTables(db: Database.Database, fastify: FastifyInstance): void {
  try {
    // Crea la tabella users se non esiste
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

    fastify.log.info('📋 Tabelle database inizializzate');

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
        ['Giuseppe Verdi', 'giuseppe.verdi@email.com', 45],
        ['Anna Neri', 'anna.neri@email.com', 32],
        ['Luca Ferrari', 'luca.ferrari@email.com', 28]
      ];
      
      const transaction = db.transaction((users: any[]) => {
        for (const user of users) {
          insertUser.run(user[0], user[1], user[2]);
        }
      });
      
      transaction(users);
      
      fastify.log.info(`🎯 Inseriti ${users.length} utenti di esempio`);
    }
  } catch (error) {
    fastify.log.error({ error }, '❌ Errore durante l\'inizializzazione delle tabelle');
    throw error;
  }
}

// 🎯 Esporta il plugin con fastify-plugin per bypassare l'encapsulation
export default fp(databasePlugin, {
  name: 'database-plugin',
  fastify: '5.x'
});