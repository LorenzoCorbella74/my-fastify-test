import Fastify from 'fastify';
import databasePlugin from './plugins/database';
import { userRoutes } from './routes/users';

// 🚀 Crea l'istanza del server Fastify
const server = Fastify({
  logger: {
    level: 'info',
    transport: {
      target: 'pino-pretty',
      options: {
        colorize: true,
        translateTime: 'HH:MM:ss Z',
        ignore: 'pid,hostname'
      }
    }
  }
});

// 🎯 Configurazione CORS per sviluppo
server.register(require('@fastify/cors'), {
  origin: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE']
});

// 🗄️ Registra il plugin del database
server.register(databasePlugin, {
  dbPath: './src/database.sqlite',
  foreignKeys: true,
  verbose: false
});

// 📝 Rotta di welcome
server.get('/', async (request, reply) => {
  return {
    message: 'Benvenuto nell\'API CRUD con Fastify e TypeScript! 🚀',
    version: '1.0.0',
    endpoints: {
      users: {
        'GET /users': 'Ottieni tutti gli utenti (con paginazione e ricerca)',
        'GET /users/:id': 'Ottieni un utente specifico',
        'POST /users': 'Crea un nuovo utente',
        'PUT /users/:id': 'Aggiorna un utente esistente',
        'DELETE /users/:id': 'Elimina un utente',
        'GET /users/stats': 'Statistiche utenti'
      }
    },
    exampleRequests: {
      createUser: {
        method: 'POST',
        url: '/users',
        body: {
          name: 'Paolo Rossi',
          email: 'paolo.rossi@email.com',
          age: 28
        }
      },
      searchUsers: {
        method: 'GET',
        url: '/users?search=paolo&limit=5&offset=0'
      }
    }
  };
});

// 📋 Registra le route degli utenti
server.register(userRoutes);

// 🛡️ Health check endpoint
server.get('/health', async (request, reply) => {
  return {
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    database: 'Connected ✅'
  };
});

// 🚨 Error handler globale
server.setErrorHandler((error, request, reply) => {
  server.log.error(error);
  
  // Errori di validazione schema
  if (error.validation) {
    reply.status(400).send({
      error: 'Errore di validazione',
      details: error.message,
      validationErrors: error.validation
    });
    return;
  }
  
  // Altri errori
  reply.status(500).send({
    error: 'Errore interno del server',
    details: error.message
  });
});

// 🚀 Avvio del server
const start = async (): Promise<void> => {
  try {
    // Avvia il server
    const address = await server.listen({
      port: parseInt(process.env.PORT || '3000'),
      host: '0.0.0.0'
    });
    
    console.log('🎉 Server CRUD Fastify + TypeScript avviato!');
    console.log(`🌐 Server in ascolto su: ${address}`);
    console.log('📋 Endpoints disponibili:');
    console.log('  GET    /           - Informazioni API');
    console.log('  GET    /health     - Health check');
    console.log('  GET    /users      - Lista utenti');
    console.log('  GET    /users/:id  - Dettaglio utente');
    console.log('  POST   /users      - Crea utente');
    console.log('  PUT    /users/:id  - Aggiorna utente');
    console.log('  DELETE /users/:id  - Elimina utente');
    console.log('  GET    /users/stats - Statistiche');
    console.log('');
    console.log('💡 Prova con: curl http://localhost:3000/users');
    
  } catch (err) {
    server.log.error(err);
    process.exit(1);
  }
};

// 🧹 Chiusura graceful
process.on('SIGINT', async () => {
  console.log('\n🛑 Arresto del server in corso...');
  
  try {
    await server.close();
    console.log('✅ Server arrestato correttamente!');
    process.exit(0);
  } catch (err) {
    console.error('❌ Errore durante l\'arresto:', err);
    process.exit(1);
  }
});

// Avvia il server
start();
