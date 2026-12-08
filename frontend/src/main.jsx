import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import ErrorPage from './components/layout/ErrorPage';
import { AuthProvider } from './context/AuthContext';
import './styles/global.css';
createRoot(document.getElementById('root')).render(
  <ErrorPage><BrowserRouter><AuthProvider><App /></AuthProvider></BrowserRouter></ErrorPage>,
);
