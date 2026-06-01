import { createContext, useContext, useEffect, useState } from 'react';

const StateContext = createContext({
  user: null,
  token: null,
  notification: null,
  setUser: () => {},
  setToken: () => {},
  setNotification: () => {},
});

export const TOKEN_KEY = 'ACCESS_TOKEN';
export const USER_KEY = 'USER_DATA';

export function ContextProvider({ children }) {
  const [user, _setUser] = useState(() => {
    const saved = localStorage.getItem(USER_KEY);
    return saved ? JSON.parse(saved) : null;
  });
  const [notification, _setNotification] = useState('');
  const [token, _setToken] = useState(() => localStorage.getItem(TOKEN_KEY));

  const setUser = (userData) => {
    _setUser(userData);
    if (userData && Object.keys(userData).length) {
      localStorage.setItem(USER_KEY, JSON.stringify(userData));
    } else {
      localStorage.removeItem(USER_KEY);
    }
  };

  const setNotification = (message) => {
    _setNotification(message);
    setTimeout(() => _setNotification(''), 2500);
  };

  const setToken = (value) => {
    if (value && typeof value === 'string') {
      _setToken(value);
      localStorage.setItem(TOKEN_KEY, value);
    } else {
      _setToken(null);
      localStorage.removeItem(TOKEN_KEY);
      setUser(null);
    }
  };

  useEffect(() => {
    const savedToken = localStorage.getItem(TOKEN_KEY);
    const savedUser = localStorage.getItem(USER_KEY);
    if (savedToken && !token) _setToken(savedToken);
    if (savedToken && !user && savedUser) _setUser(JSON.parse(savedUser));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <StateContext.Provider value={{ user, token, setToken, setUser, notification, setNotification }}>
      {children}
    </StateContext.Provider>
  );
}

/** @deprecated Teammate alias */
export const ContexteProvider = ContextProvider;

export function useAuth() {
  return useContext(StateContext);
}

/** @deprecated Teammate alias */
export const useStateContext = useAuth;
