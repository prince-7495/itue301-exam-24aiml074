import { createContext, useState, useContext, useEffect } from 'react';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [authState, setAuthState] = useState({
    customer: null,
    token: null,
    role: null
  });

  // Load auth state from localStorage on mount
  useEffect(() => {
    const storedToken = localStorage.getItem('token');
    const storedCustomer = localStorage.getItem('customer');
    const storedRole = localStorage.getItem('role');

    if (storedToken && storedCustomer && storedRole) {
      setAuthState({
        token: storedToken,
        customer: JSON.parse(storedCustomer),
        role: storedRole
      });
    }
  }, []);

  const login = (customer, token, role) => {
    // Store in memory
    setAuthState({
      customer,
      token,
      role
    });
    
    // Persist to localStorage
    localStorage.setItem('token', token);
    localStorage.setItem('customer', JSON.stringify(customer));
    localStorage.setItem('role', role);
  };

  const logout = () => {
    // Clear memory
    setAuthState({
      customer: null,
      token: null,
      role: null
    });
    
    // Clear localStorage
    localStorage.removeItem('token');
    localStorage.removeItem('customer');
    localStorage.removeItem('role');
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
