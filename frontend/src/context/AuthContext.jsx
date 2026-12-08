import { createContext, useState, useContext } from 'react';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [authState, setAuthState] = useState({
    customer: null,
    token: null,
    role: null
  });

  const login = (customer, token, role) => {
    setAuthState({
      customer,
      token,
      role
    });
  };

  const logout = () => {
    setAuthState({
      customer: null,
      token: null,
      role: null
    });
  };

  return (
    <AuthContext.Provider value={{ ...authState, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
