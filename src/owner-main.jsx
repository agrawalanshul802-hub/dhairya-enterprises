import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import OwnerApp from './OwnerApp.jsx';
import './styles/owner.css';

createRoot(document.getElementById('owner-root')).render(
  <StrictMode>
    <OwnerApp />
  </StrictMode>
);
