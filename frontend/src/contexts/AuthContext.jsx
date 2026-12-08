import { createContext, useContext, useMemo, useState } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState({
    customer: null,
    token: null,
    role: null,
  });

  function login({ customer, token, role }) {
    setSession({ customer, token, role });
  }

  function logout() {
    setSession({ customer: null, token: null, role: null });
  }

  const value = useMemo(
    () => ({ ...session, login, logout }),
    [session],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
