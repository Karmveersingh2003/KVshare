import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';

const RoomContext = createContext(null);

export const RoomProvider = ({ children }) => {
  const [room, setRoom] = useState(null);
  const [userName, setUserName] = useState(() => localStorage.getItem('kvshare_username') || '');
  const [userId] = useState(() => {
    let id = localStorage.getItem('kvshare_userid');
    if (!id) {
      id = Math.random().toString(36).substring(2, 10);
      localStorage.setItem('kvshare_userid', id);
    }
    return id;
  });
  const [theme, setTheme] = useState(() => localStorage.getItem('kvshare_theme') || 'light');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('kvshare_theme', theme);
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((t) => (t === 'light' ? 'dark' : 'light'));
  }, []);

  const saveName = useCallback((name) => {
    setUserName(name);
    localStorage.setItem('kvshare_username', name);
  }, []);

  return (
    <RoomContext.Provider value={{ room, setRoom, userName, setUserName: saveName, userId, theme, toggleTheme }}>
      {children}
    </RoomContext.Provider>
  );
};

export const useRoomContext = () => useContext(RoomContext);
