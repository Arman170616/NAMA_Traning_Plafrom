import Cookies from 'js-cookie';

export interface User {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
  phone?: string;
  role: 'student' | 'admin' | 'instructor';
  is_active: boolean;
  created_at: string;
  bio?: string;
  avatar_url?: string;
}

export function getToken(): string | undefined {
  return Cookies.get('token');
}

export function setToken(token: string): void {
  Cookies.set('token', token, { expires: 1, sameSite: 'Lax' });
}

export function removeToken(): void {
  Cookies.remove('token');
}

export function isAuthenticated(): boolean {
  return !!getToken();
}

export function decodeToken(token: string): { sub: string; role: string; exp: number } | null {
  try {
    const payload = token.split('.')[1];
    return JSON.parse(atob(payload));
  } catch {
    return null;
  }
}

export function getUserRole(): string | null {
  const token = getToken();
  if (!token) return null;
  const decoded = decodeToken(token);
  return decoded?.role ?? null;
}

export function isAdmin(): boolean {
  return getUserRole() === 'admin';
}

export function logout(): void {
  removeToken();
  window.location.href = '/';
}

export function getFullName(user: User): string {
  return `${user.first_name} ${user.last_name}`;
}
