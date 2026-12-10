import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { App } from './App';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import { AuthProvider } from './context/AuthContext';
import { HabitProvider } from './context/HabitContext';
import { LibraryProvider } from './context/LibraryContext';
import { JournalProvider } from './context/JournalContext';
import './index.css';
import './calm.css';
import './motion.css';

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <ThemeProvider>
          <ToastProvider>
            <HabitProvider>
              <LibraryProvider>
                <JournalProvider>
                  <App />
                </JournalProvider>
              </LibraryProvider>
            </HabitProvider>
          </ToastProvider>
        </ThemeProvider>
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>
);
