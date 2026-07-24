import AsyncStorage from '@react-native-async-storage/async-storage';
import { User, StoredUser } from '../types';

const USERS_KEY   = '@currency_users';
const SESSION_KEY = '@currency_session';

export async function register(
  name: string,
  email: string,
  password: string,
): Promise<User> {
  if (!name.trim() || !email.trim() || !password)
    throw new Error('Preencha todos os campos.');
  if (!/\S+@\S+\.\S+/.test(email))
    throw new Error('Informe um e-mail válido.');
  if (password.length < 6)
    throw new Error('A senha deve ter pelo menos 6 caracteres.');

  const raw   = await AsyncStorage.getItem(USERS_KEY);
  const users: StoredUser[] = raw ? JSON.parse(raw) : [];

  if (users.find((u) => u.email.toLowerCase() === email.toLowerCase()))
    throw new Error('Este e-mail já está cadastrado.');

  const user: StoredUser = {
    id: Date.now().toString(),
    name: name.trim(),
    email: email.trim().toLowerCase(),
    password,
  };

  await AsyncStorage.setItem(USERS_KEY, JSON.stringify([...users, user]));

  const session: User = { id: user.id, name: user.name, email: user.email };
  await AsyncStorage.setItem(SESSION_KEY, JSON.stringify(session));
  return session;
}

export async function login(email: string, password: string): Promise<User> {
  if (!email || !password) throw new Error('Preencha e-mail e senha.');

  const raw   = await AsyncStorage.getItem(USERS_KEY);
  const users: StoredUser[] = raw ? JSON.parse(raw) : [];

  const found = users.find(
    (u) => u.email === email.trim().toLowerCase() && u.password === password,
  );
  if (!found) throw new Error('E-mail ou senha incorretos.');

  const session: User = { id: found.id, name: found.name, email: found.email };
  await AsyncStorage.setItem(SESSION_KEY, JSON.stringify(session));
  return session;
}

export async function logout(): Promise<void> {
  await AsyncStorage.removeItem(SESSION_KEY);
}

export async function getSession(): Promise<User | null> {
  const raw = await AsyncStorage.getItem(SESSION_KEY);
  return raw ? (JSON.parse(raw) as User) : null;
}
