import React, { createContext, useState } from 'react';

// 1. Create the global context
export const AppContext = createContext();

// 2. Provider component that holds the shared state
export function AppProvider({ children }) {
  const [name, setName] = useState('Guest');
  const [color, setColor] = useState('#46e5bb');
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');

  // Update the profile with a fake 1-second "saving" delay
  const updateProfile = (newName, newColor) => {
    // Error state: name cannot be empty
    if (newName.trim() === '') {
      setError('Name cannot be empty.');
      return;
    }

    setError('');
    setIsSaving(true);

    setTimeout(() => {
      setName(newName.trim());
      setColor(newColor);
      setIsSaving(false);
    }, 1000);
  };

  return (
    <AppContext.Provider value={{ name, color, isSaving, error, updateProfile }}>
      {children}
    </AppContext.Provider>
  );
}
