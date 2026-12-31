import React from 'react';
import ReactDOM from 'react-dom/client';
import { App } from './App';
import './index.css';
import '@geeksman/core-ui/styles.css';
import { GeeksmanAppShell, resolveTenantCodeFromServer } from '@geeksman/core-ui';
import { getAppConfig } from './config';

// Initialize core-ui configuration
getAppConfig();

const mountApp = () => {
  ReactDOM.createRoot(document.getElementById('root')!).render(
    <GeeksmanAppShell appName="Samvad" appPrefix="samwad-">
      <App />
    </GeeksmanAppShell>
  );

  // Smoothly remove the initial HTML loader once React has painted its first frame
  if (typeof window !== 'undefined') {
    requestAnimationFrame(() => {
      const initialLoader = document.getElementById('initial-app-loader');
      if (initialLoader) {
        initialLoader.style.transition = 'opacity 200ms cubic-bezier(0.22, 1, 0.36, 1)';
        initialLoader.style.opacity = '0';
        setTimeout(() => initialLoader.remove(), 220);
      }
    });

    const cap = (window as any).Capacitor;
    if (cap?.Plugins?.SplashScreen?.hide) {
      setTimeout(() => {
        cap.Plugins.SplashScreen.hide({ fadeOutDuration: 300 });
      }, 150);
    }
  }
};

// Resolve tenant code from server before mounting application
resolveTenantCodeFromServer()
  .then(() => {
    mountApp();
  })
  .catch((err) => {
    console.error('Failed to bootstrap application:', err);
    mountApp();
  });


