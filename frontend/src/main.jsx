import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { CssBaseline, ThemeProvider, createTheme } from '@mui/material';
import ProtectedRoute from './components/ProtectedRoute';
import Home from './pages/Home';
import Cadastro from './pages/Cadastro';
import Editar from './pages/Editar';
import Categorias from './pages/Categorias';
import Login from './pages/Login';
import Register from './pages/Register';

const tema = createTheme({
  palette: {
    mode: 'light',
    primary: { main: '#2457a7' },
    secondary: { main: '#64748b' },
    background: { default: '#f5f7fb', paper: '#ffffff' },
  },
  shape: { borderRadius: 12 },
  typography: {
    fontFamily: 'Inter, Roboto, Arial, sans-serif',
    button: { textTransform: 'none', fontWeight: 600 },
  },
});

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ThemeProvider theme={tema}>
      <CssBaseline />
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route element={<ProtectedRoute />}>
            <Route path="/" element={<Home />} />
            <Route path="/categorias" element={<Categorias />} />
            <Route path="/cadastro" element={<Cadastro />} />
            <Route path="/editar/:id" element={<Editar />} />
          </Route>
          <Route path="*" element={<Login />} />
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  </React.StrictMode>,
);
