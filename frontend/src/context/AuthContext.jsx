import { createContext, useContext, useState } from 'react';
import { session } from '../lib/api/client';
const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);
export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(session.read);
  const login = (token, user) => { session.write({ token, user }); setAuth({ token, user }); };
  const logout = () => { session.write(null); setAuth(null); };
  const value = { user: auth?.user ?? null, token: auth?.token ?? null, role: auth?.user?.role ?? null, login, logout };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
