import { createContext, useContext, useState, type ReactNode } from 'react';
import type { User } from '../types';
import { mockUsers } from '../data/mockData';

interface StoredUser extends User {
  password: string;
}

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => boolean;
  register: (name: string, email: string, password: string) => boolean;
  logout: () => void;
  updateProfile: (updates: Partial<User>) => void;
  isAuthenticated: boolean;
}

const SESSION_KEY = 'stayease_user';
const REGISTRY_KEY = 'stayease_registered_users';

const AuthContext = createContext<AuthContextType>({
  user: null,
  login: () => false,
  register: () => false,
  logout: () => {},
  updateProfile: () => {},
  isAuthenticated: false,
});

const readUser = (): User | null => {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? (JSON.parse(raw) as User) : null;
  } catch {
    return null;
  }
};

const readRegistry = (): StoredUser[] => {
  try {
    const raw = localStorage.getItem(REGISTRY_KEY);
    return raw ? (JSON.parse(raw) as StoredUser[]) : [];
  } catch {
    return [];
  }
};

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(readUser);

  const persist = (u: User) => {
    setUser(u);
    localStorage.setItem(SESSION_KEY, JSON.stringify(u));
  };

  const login = (email: string, password: string): boolean => {
    // Mock users accept any password (demo convenience)
    const mock = mockUsers.find(u => u.email === email);
    if (mock) { persist(mock); return true; }

    const registered = readRegistry();
    const found = registered.find(u => u.email === email && u.password === password);
    if (found) {
      const { password: _pw, ...clean } = found;
      persist(clean);
      return true;
    }
    return false;
  };

  const register = (name: string, email: string, password: string): boolean => {
    const allEmails = [...mockUsers, ...readRegistry()].map(u => u.email);
    if (allEmails.includes(email)) return false;

    const newUser: StoredUser = {
      id: `u_${Date.now()}`,
      name,
      email,
      role: 'guest',
      isVerified: false,
      memberSince: new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
      password,
    };

    const registry = readRegistry();
    registry.push(newUser);
    localStorage.setItem(REGISTRY_KEY, JSON.stringify(registry));

    const { password: _pw, ...clean } = newUser;
    persist(clean);
    return true;
  };

  const updateProfile = (updates: Partial<User>) => {
    if (!user) return;
    const updated = { ...user, ...updates };
    persist(updated);
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem(SESSION_KEY);
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout, updateProfile, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
