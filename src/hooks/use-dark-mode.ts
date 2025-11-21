'use client';
import { useState, useEffect } from 'react';

export function useDarkMode() {
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    // Revisar preferencia guardada en localStorage
    const stored = localStorage.getItem('darkMode');
    if (stored !== null) {
      setDarkMode(stored === 'true');
      document.documentElement.classList.toggle('dark', stored === 'true');
    } else {
      // Si no hay preferencia, usar preferencia del sistema
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      setDarkMode(prefersDark);
      document.documentElement.classList.toggle('dark', prefersDark);
    }
  }, []);

  const toggleDarkMode = () => {
    setDarkMode((prev) => {
      document.documentElement.classList.toggle('dark', !prev);
      localStorage.setItem('darkMode', (!prev).toString());
      return !prev;
    });
  };

  return { darkMode, toggleDarkMode };
}
