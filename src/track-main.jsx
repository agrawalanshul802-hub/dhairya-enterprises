import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import TrackApp from './TrackApp.jsx';
import './styles/tokens.css';
import './styles/track.css';

createRoot(document.getElementById('track-root')).render(
  <StrictMode>
    <TrackApp />
  </StrictMode>
);
