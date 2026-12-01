import axios from 'axios';
import { getEnv } from '../utils/Env';

export type AuthSession = {
  email: string;
  authorization: string;
  expiresAt: string;
};

type LoginResponse = {
  email: string;
  accessToken: string;
  expiresAt: string;
};

export async function login(email: string, password: string): Promise<AuthSession> {
  const response = await axios.post<LoginResponse>(`${getEnv().API_BASE_URL}/auth/login`, {
    email: email.trim(),
    password,
  });

  return {
    email: response.data.email,
    authorization: `Bearer ${response.data.accessToken}`,
    expiresAt: response.data.expiresAt,
  };
}

export type RegisterData = {
  username: string;
  email: string;
  password: string;
};

type RegisteredUser = {
  id: string;
  username: string;
  email: string;
};

export async function register(data: RegisterData): Promise<RegisteredUser> {
  const response = await axios.post<RegisteredUser>(`${getEnv().API_BASE_URL}/users/register`, data);

  return response.data;
}
