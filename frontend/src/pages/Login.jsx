import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Alert, Box, Button, Card, CardContent, CircularProgress,
  Container, TextField, Typography,
} from '@mui/material';
import api, { mensagemErro } from '../services/api';

export default function Login() {
  const [login, setLogin] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogin = async (event) => {
    event.preventDefault();
    setErro('');
    setLoading(true);

    try {
      const response = await api.post('/auth/login', { login: login.trim(), senha });
      if (!response.data?.token) throw new Error('A API não retornou um token de acesso.');
      localStorage.setItem('token', response.data.token);
      navigate('/', { replace: true });
    } catch (error) {
      setErro(error.response ? mensagemErro(error, 'Usuário ou senha inválidos.') : mensagemErro(error));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container maxWidth="sm" sx={{ mt: { xs: 6, md: 10 } }}>
      <Card elevation={3}>
        <CardContent sx={{ p: { xs: 3, sm: 4 } }}>
          <Typography variant="h4" gutterBottom align="center">Entrar</Typography>
          <Typography color="text.secondary" align="center" sx={{ mb: 3 }}>
            Acesse seu catálogo de produtos.
          </Typography>
          {location.state?.mensagem && <Alert severity="success" sx={{ mb: 2 }}>{location.state.mensagem}</Alert>}
          {erro && <Alert severity="error" sx={{ mb: 2 }}>{erro}</Alert>}

          <Box component="form" onSubmit={handleLogin} sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <TextField
              label="Login"
              value={login}
              onChange={(event) => setLogin(event.target.value)}
              autoComplete="username"
              required
              fullWidth
            />
            <TextField
              label="Senha"
              type="password"
              value={senha}
              onChange={(event) => setSenha(event.target.value)}
              autoComplete="current-password"
              required
              fullWidth
            />
            <Button variant="contained" type="submit" size="large" disabled={loading}>
              {loading ? <CircularProgress size={24} color="inherit" /> : 'Entrar'}
            </Button>
          </Box>

          <Typography variant="body2" align="center" sx={{ mt: 3 }}>
            Ainda não tem conta? <Link to="/register">Cadastre-se</Link>
          </Typography>
        </CardContent>
      </Card>
    </Container>
  );
}
