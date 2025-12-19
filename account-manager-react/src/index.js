import React from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';

import 'react-confirm-alert/src/react-confirm-alert.css'

import App from './App';
// service worker not used with Vite

const container = document.getElementById('root');
const root = createRoot(container);
root.render(<App />);

// Vite entry; no service worker registration
