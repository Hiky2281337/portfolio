import React from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/instrument-sans/wdth.css';
import '@fontsource/dm-mono/400.css';
import '@fontsource/dm-mono/500.css';
import './styles/base.css';
import './styles/demo.css';
import './styles/sections.css';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<App />);
