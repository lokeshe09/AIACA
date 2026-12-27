import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.tsx';
import { afterPaint } from './lib/afterPaint';
import { finishPageGently } from './lib/firstLook';
import './index.css';

const root = document.getElementById('root')!;
const website = (
  <StrictMode>
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <App />
    </BrowserRouter>
  </StrictMode>
);

// Published pages arrive already written, so visitors see them before any of this
// runs. While developing, the page starts empty.
if (root.firstElementChild) {
  afterPaint(() => {
    hydrateRoot(root, website);
    finishPageGently();
  });
} else {
  createRoot(root).render(website);
  finishPageGently();
}
