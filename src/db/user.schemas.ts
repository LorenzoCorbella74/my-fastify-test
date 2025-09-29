// 📝 Schemi di validazione per le richieste API

export const createUserSchema = {
  body: {
    type: 'object',
    required: ['name', 'email', 'age'],
    properties: {
      name: { 
        type: 'string', 
        minLength: 2, 
        maxLength: 100,
        pattern: '^[a-zA-ZÀ-ÿ\\s\\.]+$'
      },
      email: { 
        type: 'string', 
        format: 'email',
        maxLength: 255
      },
      age: { 
        type: 'number', 
        minimum: 0, 
        maximum: 150 
      }
    },
    additionalProperties: false
  },
  response: {
    201: {
      type: 'object',
      properties: {
        success: { type: 'boolean' },
        data: {
          type: 'object',
          properties: {
            id: { type: 'number' },
            name: { type: 'string' },
            email: { type: 'string' },
            age: { type: 'number' },
            createdAt: { type: 'string' },
            updatedAt: { type: 'string' }
          }
        },
        message: { type: 'string' }
      }
    },
    400: {
      type: 'object',
      properties: {
        error: { type: 'string' },
        details: { type: 'string' }
      }
    }
  }
};

export const updateUserSchema = {
  params: {
    type: 'object',
    required: ['id'],
    properties: {
      id: { type: 'string', pattern: '^[1-9]\\d*$' }
    }
  },
  body: {
    type: 'object',
    properties: {
      name: { 
        type: 'string', 
        minLength: 2, 
        maxLength: 100,
        pattern: '^[a-zA-ZÀ-ÿ\\s\\.]+$'
      },
      email: { 
        type: 'string', 
        format: 'email',
        maxLength: 255
      },
      age: { 
        type: 'number', 
        minimum: 0, 
        maximum: 150 
      }
    },
    additionalProperties: false,
    minProperties: 1
  },
  response: {
    200: {
      type: 'object',
      properties: {
        success: { type: 'boolean' },
        data: {
          type: 'object',
          properties: {
            id: { type: 'number' },
            name: { type: 'string' },
            email: { type: 'string' },
            age: { type: 'number' },
            createdAt: { type: 'string' },
            updatedAt: { type: 'string' }
          }
        },
        message: { type: 'string' }
      }
    }
  }
};

export const getUserSchema = {
  params: {
    type: 'object',
    required: ['id'],
    properties: {
      id: { type: 'string', pattern: '^[1-9]\\d*$' }
    }
  },
  response: {
    200: {
      type: 'object',
      properties: {
        success: { type: 'boolean' },
        data: {
          type: 'object',
          properties: {
            id: { type: 'number' },
            name: { type: 'string' },
            email: { type: 'string' },
            age: { type: 'number' },
            createdAt: { type: 'string' },
            updatedAt: { type: 'string' }
          }
        }
      }
    }
  }
};

export const getUsersSchema = {
  querystring: {
    type: 'object',
    properties: {
      limit: { type: 'number', minimum: 1, maximum: 100, default: 10 },
      offset: { type: 'number', minimum: 0, default: 0 },
      search: { type: 'string', minLength: 1, maxLength: 100 }
    }
  },
  response: {
    200: {
      type: 'object',
      properties: {
        success: { type: 'boolean' },
        data: {
          type: 'object',
          properties: {
            users: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  id: { type: 'number' },
                  name: { type: 'string' },
                  email: { type: 'string' },
                  age: { type: 'number' },
                  createdAt: { type: 'string' },
                  updatedAt: { type: 'string' }
                }
              }
            },
            total: { type: 'number' },
            pagination: {
              type: 'object',
              properties: {
                limit: { type: 'number' },
                offset: { type: 'number' },
                totalPages: { type: 'number' },
                currentPage: { type: 'number' }
              }
            }
          }
        }
      }
    }
  }
};

export const deleteUserSchema = {
  params: {
    type: 'object',
    required: ['id'],
    properties: {
      id: { type: 'string', pattern: '^[1-9]\\d*$' }
    }
  },
  response: {
    200: {
      type: 'object',
      properties: {
        success: { type: 'boolean' },
        message: { type: 'string' }
      }
    }
  }
};
