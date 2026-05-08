import React, { createContext, useContext, useState, useEffect } from 'react';

const PSBAdminAuthContext = createContext(null);

export const PSBAdminAuthProvider = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const storedAuth = localStorage.getItem('psbAdminAuth');
    if (storedAuth === 'true') {
      setIsAuthenticated(true);
      setUser({ username: 'alhamidcintamulya' });
    }
    setIsLoading(false);
  }, []);

  const login = async (username, password) => {
    setIsLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 800)); // Simulate validation delay for animations
      if (username === 'alhamidcintamulya' && password === 'alhamidku123') {
        localStorage.setItem('psbAdminAuth', 'true');
        setIsAuthenticated(true);
        setUser({ username });
        return true;
      }
      throw new Error('Username atau password salah');
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('psbAdminAuth');
    setIsAuthenticated(false);
    setUser(null);
  };

  return (
    <PSBAdminAuthContext.Provider value={{ isAuthenticated, user, isLoading, login, logout }}>
      {children}
    </PSBAdminAuthContext.Provider>
  );
};

export const usePSBAdminAuth = () => useContext(PSBAdminAuthContext);