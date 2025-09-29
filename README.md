# My Fastify Test

A RESTful API built with **Fastify** and **TypeScript** featuring CRUD operations for user management with SQLite database and input/output validation.


## 📦 Usage

1. Clone the repository:
2. Install dependencies with: `npm install`
3. Start the server in development: `npm run dev`
4. For production, build and start the server:
   ```bash
   npm run build
   npm start
   ```
5. The server will start on `http://localhost:3000`

## 📡 API Endpoints

### Welcome
- `GET /` - Welcome message and API info

### Users
- `GET /api/users` - Get all users (with pagination and search)
- `GET /api/users/:id` - Get user by ID
- `POST /api/users` - Create new user
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user

### Query Parameters for GET /api/users
- `limit` - Number of users per page (default: 10)
- `offset` - Number of users to skip (default: 0)
- `search` - Search by name or email

## Notes
- [Tutorila Fastify + typescript](https://krython.com/tutorial/typescript/fastify-with-typescript-high-performance-server/)

## 📄 License

ISC License