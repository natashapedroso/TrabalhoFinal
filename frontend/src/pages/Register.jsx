import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Alert, Box, Button, Card, CardContent, CircularProgress,
  Container, TextField, Typography,
} from '@mui/material';
import api, { mensagemErro } from '../services/api';

export default function Register() {
  const [login, setLogin] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleRegister = async (event) => {
    event.preventDefault();
    setErro('');
    setLoading(true);

    try {
      await api.post('/auth/register', { login: login.trim(), senha });
      navigate('/login', { replace: true, state: { mensagem: 'Conta criada! Entre com seu login e senha.' } });
    } catch (error) {
      setErro(mensagemErro(error, 'Não foi possível criar a conta. Verifique os dados e tente novamente.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container maxWidth="sm" sx={{ mt: { xs: 6, md: 10 } }}>
      <Card elevation={3}>
        <CardContent sx={{ p: { xs: 3, sm: 4 } }}>
          <Typography variant="h4" gutterBottom align="center">Criar conta</Typography>
          <Typography color="text.secondary" align="center" sx={{ mb: 3 }}>
            Cadastre um usuário para acessar o sistema.
          </Typography>
          {erro && <Alert severity="error" sx={{ mb: 2 }}>{erro}</Alert>}

          <Box component="form" onSubmit={handleRegister} sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <TextField
              label="Login (usuário)"
              value={login}
              onChange={(event) => setLogin(event.target.value)}
              autoComplete="username"
              slotProps={{ htmlInput: { maxLength: 60 } }}
              required
              fullWidth
            />
            <TextField
              label="Senha"
              type="password"
              value={senha}
              onChange={(event) => setSenha(event.target.value)}
              autoComplete="new-password"
              slotProps={{ htmlInput: { minLength: 3, maxLength: 100 } }}
              helperText="Use pelo menos 3 caracteres."
              required
              fullWidth
            />
            <Button variant="contained" type="submit" size="large" disabled={loading}>
              {loading ? <CircularProgress size={24} color="inherit" /> : 'Cadastrar'}
            </Button>
          </Box>

          <Typography variant="body2" align="center" sx={{ mt: 3 }}>
            Já tem uma conta? <Link to="/login">Faça login</Link>
          </Typography>
        </CardContent>
      </Card>
    </Container>
  );
}
