import { createContext, useContext } from 'react';

export const MyGarage = createContext();

export const useMyGarage = () => {
  const context = useContext(MyGarage);
  if (!context) {
    throw new Error('useMyGarage must be used within an AuthProvider');
  }
  return context;
};