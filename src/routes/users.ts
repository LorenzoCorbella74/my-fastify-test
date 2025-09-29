import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';

import { 
  createUserSchema,
  updateUserSchema,
  getUserSchema,
  getUsersSchema,
  deleteUserSchema
} from '../db/user.schemas';

import { UserRepository } from '../controllers/users';
import { UserQuery, UserParams, CreateUserBody, UpdateUserBody } from '../types/users';

export async function userRoutes(fastify: FastifyInstance) {
  // 📋 GET /users - Ottieni tutti gli utenti con paginazione
  fastify.get<{ 
    Querystring: UserQuery 
  }>('/users', {
    schema: getUsersSchema,
    handler: async (request, reply) => {
      try {
        const { limit = 10, offset = 0, search } = request.query;
        const { users, total } = UserRepository.findAll(fastify.db, { limit, offset, search: search ?? '' });
        
        const totalPages = Math.ceil(total / limit);
        const currentPage = Math.floor(offset / limit) + 1;
        
        return {
          success: true,
          data: {
            users,
            total,
            pagination: {
              limit,
              offset,
              totalPages,
              currentPage
            }
          }
        };
      } catch (error) {
        fastify.log.error(error);
        reply.status(500);
        return { 
          error: 'Errore interno del server',
          details: 'Impossibile recuperare gli utenti 😢'
        };
      }
    }
  });

  // 🎯 GET /users/:id - Ottieni un utente specifico
  fastify.get<{ 
    Params: UserParams 
  }>('/users/:id', {
    schema: getUserSchema,
    handler: async (request, reply) => {
      try {
        const id = parseInt(request.params.id);
        const user = UserRepository.findById(fastify.db, id);
        
        if (!user) {
          reply.status(404);
          return { 
            error: 'Utente non trovato',
            details: `Nessun utente trovato con ID ${id} 😢`
          };
        }
        
        return {
          success: true,
          data: user
        };
      } catch (error) {
        fastify.log.error(error);
        reply.status(500);
        return { 
          error: 'Errore interno del server',
          details: 'Impossibile recuperare l\'utente 😢'
        };
      }
    }
  });

  // ➕ POST /users - Crea un nuovo utente
  fastify.post<{ 
    Body: CreateUserBody 
  }>('/users', {
    schema: createUserSchema,
    handler: async (request, reply) => {
      try {
        const { name, email, age } = request.body;
        
        // Verifica se l'email esiste già
        if (UserRepository.emailExists(fastify.db, email)) {
          reply.status(400);
          return {
            error: 'Email già esistente',
            details: `L'email ${email} è già in uso 📧`
          };
        }
        
        const newUser = UserRepository.create(fastify.db, { name, email, age });
        
        reply.status(201);
        return {
          success: true,
          data: newUser,
          message: `Utente ${name} creato con successo! 🎉`
        };
      } catch (error) {
        fastify.log.error(error);
        reply.status(500);
        return { 
          error: 'Errore interno del server',
          details: 'Impossibile creare l\'utente 😢'
        };
      }
    }
  });

  // ✏️ PUT /users/:id - Aggiorna un utente esistente
  fastify.put<{ 
    Params: UserParams, 
    Body: UpdateUserBody 
  }>('/users/:id', {
    schema: updateUserSchema,
    handler: async (request, reply) => {
      try {
        const id = parseInt(request.params.id);
        const updates = request.body;
        
        // Verifica se l'utente esiste
        const existingUser = UserRepository.findById(fastify.db, id);
        if (!existingUser) {
          reply.status(404);
          return { 
            error: 'Utente non trovato',
            details: `Nessun utente trovato con ID ${id} 😢`
          };
        }
        
        // Se si sta aggiornando l'email, verifica che non sia già in uso
        if (updates.email && UserRepository.emailExists(fastify.db, updates.email, id)) {
          reply.status(400);
          return {
            error: 'Email già esistente',
            details: `L'email ${updates.email} è già in uso da un altro utente 📧`
          };
        }
        
        const updatedUser = UserRepository.update(fastify.db, id, updates);
        
        return {
          success: true,
          data: updatedUser,
          message: `Utente ${updatedUser?.name} aggiornato con successo! ✨`
        };
      } catch (error) {
        fastify.log.error(error);
        reply.status(500);
        return { 
          error: 'Errore interno del server',
          details: 'Impossibile aggiornare l\'utente 😢'
        };
      }
    }
  });

  // 🗑️ DELETE /users/:id - Elimina un utente
  fastify.delete<{ 
    Params: UserParams 
  }>('/users/:id', {
    schema: deleteUserSchema,
    handler: async (request, reply) => {
      try {
        const id = parseInt(request.params.id);
        
        // Verifica se l'utente esiste prima di eliminarlo
        const existingUser = UserRepository.findById(fastify.db, id);
        if (!existingUser) {
          reply.status(404);
          return { 
            error: 'Utente non trovato',
            details: `Nessun utente trovato con ID ${id} 😢`
          };
        }
        
        const deleted = UserRepository.delete(fastify.db, id);
        
        if (!deleted) {
          reply.status(500);
          return { 
            error: 'Errore durante l\'eliminazione',
            details: 'Impossibile eliminare l\'utente 😢'
          };
        }
        
        return {
          success: true,
          message: `Utente ${existingUser.name} eliminato con successo! 🗑️`
        };
      } catch (error) {
        fastify.log.error(error);
        reply.status(500);
        return { 
          error: 'Errore interno del server',
          details: 'Impossibile eliminare l\'utente 😢'
        };
      }
    }
  });

  // 📊 GET /users/stats - Statistiche utenti
  fastify.get('/users/stats', async (request, reply) => {
    try {
      const { users, total } = UserRepository.findAll(fastify.db);
      
      // Calcola statistiche età
      const ages = users.map(u => u.age);
      const avgAge = ages.length > 0 ? Math.round(ages.reduce((a, b) => a + b, 0) / ages.length) : 0;
      const minAge = ages.length > 0 ? Math.min(...ages) : 0;
      const maxAge = ages.length > 0 ? Math.max(...ages) : 0;
      
      // Categorie per età
      const ageGroups = {
        giovani: users.filter(u => u.age < 30).length,
        adulti: users.filter(u => u.age >= 30 && u.age < 60).length,
        anziani: users.filter(u => u.age >= 60).length
      };
      
      return {
        success: true,
        data: {
          totalUsers: total,
          ageStats: {
            average: avgAge,
            min: minAge,
            max: maxAge
          },
          ageGroups,
          recentUsers: users.slice(0, 5) // Ultimi 5 utenti creati
        },
        message: '📊 Statistiche caricate con successo!'
      };
    } catch (error) {
      fastify.log.error(error);
      reply.status(500);
      return { 
        error: 'Errore interno del server',
        details: 'Impossibile recuperare le statistiche 😢'
      };
    }
  });
}
