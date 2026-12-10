import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/global.css';
import App from './App.jsx';

if (typeof __CUDA_RELEASE__ !== 'undefined' && typeof document !== 'undefined') {
  document.documentElement.dataset.release = `${__CUDA_RELEASE__.version}-${__CUDA_RELEASE__.commit}`;
  window.__CUDA_RELEASE__ = __CUDA_RELEASE__;
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
