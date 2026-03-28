'use client';

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { authAPI } from './api-client';

interface User {
  id: number;
  name: string;
  email: string;
  roll_number: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, name: string, roll_number: string) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Load token from localStorage on mount
  useEffect(() => {
    const savedToken = localStorage.getItem('auth_token');
    const savedUser = localStorage.getItem('user');
    
    if (savedToken) {
      setToken(savedToken);
      if (savedUser) {
        setUser(JSON.parse(savedUser));
      }
    }
    setIsLoading(false);
  }, []);

  const login = async (email: string, password: string) => {
    try {
      const response = await authAPI.login(email, password);
      setToken(response.access_token);
      const userData = {
        id: response.user_id,
        name: response.name,
        email: response.email,
        roll_number: response.roll_number,
      };
      setUser(userData);
      localStorage.setItem('auth_token', response.access_token);
      localStorage.setItem('user', JSON.stringify(userData));
    } catch (error) {
      console.error('[v0] Login error:', error);
      throw error;
    }
  };

  const register = async (email: string, password: string, name: string, roll_number: string) => {
    try {
      const response = await authAPI.register(email, password, name, roll_number);
      setToken(response.access_token);
      const userData = {
        id: response.user_id,
        name,
        email,
        roll_number,
      };
      setUser(userData);
      localStorage.setItem('auth_token', response.access_token);
      localStorage.setItem('user', JSON.stringify(userData));
    } catch (error) {
      console.error('[v0] Register error:', error);
      throw error;
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('auth_token');
    localStorage.removeItem('user');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isLoading,
        login,
        register,
        logout,
        isAuthenticated: !!token && !!user,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
