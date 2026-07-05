import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './Style.css';
import AuthProvider from './Routes/AuthContext';
import { registerSW } from './registerSW';

// Apply saved theme before render to avoid flash of unstyled content
const savedTheme = localStorage.getItem('theme');
if (savedTheme === 'dark' || (!savedTheme && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
  document.documentElement.classList.add('dark');
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <AuthProvider>
    <App />
  </AuthProvider>
);
registerSW();