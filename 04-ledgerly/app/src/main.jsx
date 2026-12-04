import React from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/instrument-serif/400.css';
import '@fontsource/instrument-serif/400-italic.css';
import '@fontsource-variable/manrope';
import './styles/base.css';
import './styles/demo.css';
import './styles/sections.css';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<App />);
