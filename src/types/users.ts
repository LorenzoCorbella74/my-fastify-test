// 🗄️ Interfacce per i tipi di dati
export interface User {
  id: number;
  name: string;
  email: string;
  age: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateUserBody {
  name: string;
  email: string;
  age: number;
}

export interface UpdateUserBody extends Partial<CreateUserBody> {}

export interface UserParams {
  id: string;
}

export interface UserQuery {
  limit?: number;
  offset?: number;
  search?: string;
}