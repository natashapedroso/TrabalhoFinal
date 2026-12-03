import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Alert, Box, Button, CircularProgress, Container, MenuItem,
  Stack, TextField, Typography,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import api, { mensagemErro } from '../services/api';

export default function Cadastro() {
  const [form, setForm] = useState({ nome: '', preco: '', estoque: '', categoriaId: '' });
  const [categorias, setCategorias] = useState([]);
  const [erro, setErro] = useState('');
  const [loadingCategorias, setLoadingCategorias] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    let ativo = true;
    api.get('/categorias')
      .then((response) => {
        if (ativo) setCategorias(response.data);
      })
      .catch((error) => {
        if (ativo) setErro(mensagemErro(error, 'Erro ao carregar categorias.'));
      })
      .finally(() => {
        if (ativo) setLoadingCategorias(false);
      });
    return () => { ativo = false; };
  }, []);

  const handleChange = (event) => {
    setForm((atual) => ({ ...atual, [event.target.name]: event.target.value }));
  };

  const salvar = async (event) => {
    event.preventDefault();
    setErro('');
    setSalvando(true);
    try {
      await api.post('/produtos', {
        nome: form.nome.trim(),
        preco: Number(form.preco),
        estoque: Number(form.estoque),
        categoriaId: Number(form.categoriaId),
      });
      navigate('/', { replace: true });
    } catch (error) {
      setErro(mensagemErro(error, 'Não foi possível cadastrar o produto.'));
    } finally {
      setSalvando(false);
    }
  };

  return (
    <Container maxWidth="sm" sx={{ mt: 4, mb: 6 }}>
      <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 3 }}>
        <Button startIcon={<ArrowBackIcon />} onClick={() => navigate('/')}>Voltar</Button>
        <Typography variant="h4" fontWeight={700}>Novo produto</Typography>
      </Stack>

      {erro && <Alert severity="error" sx={{ mb: 2 }}>{erro}</Alert>}
      {!loadingCategorias && categorias.length === 0 && (
        <Alert severity="info" sx={{ mb: 2 }} action={<Button color="inherit" size="small" onClick={() => navigate('/categorias')}>Criar categoria</Button>}>
          É necessário cadastrar uma categoria antes de criar um produto.
        </Alert>
      )}

      <Box component="form" onSubmit={salvar} sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        <TextField label="Nome do produto" name="nome" value={form.nome} onChange={handleChange} slotProps={{ htmlInput: { maxLength: 120 } }} required fullWidth />
        <TextField label="Preço (R$)" name="preco" type="number" value={form.preco} onChange={handleChange} slotProps={{ htmlInput: { min: '0.01', step: '0.01' } }} required fullWidth />
        <TextField label="Estoque" name="estoque" type="number" value={form.estoque} onChange={handleChange} slotProps={{ htmlInput: { min: '0', step: '1' } }} required fullWidth />
        <TextField select label="Categoria" name="categoriaId" value={form.categoriaId} onChange={handleChange} required fullWidth disabled={loadingCategorias || categorias.length === 0}>
          {categorias.map((categoria) => <MenuItem key={categoria.id} value={categoria.id}>{categoria.nome}</MenuItem>)}
        </TextField>
        <Stack direction="row" spacing={1} sx={{ mt: 1 }}>
          <Button variant="outlined" onClick={() => navigate('/')} disabled={salvando}>Cancelar</Button>
          <Button variant="contained" type="submit" disabled={salvando || categorias.length === 0 || loadingCategorias}>
            {salvando ? <CircularProgress size={22} color="inherit" /> : 'Salvar produto'}
          </Button>
        </Stack>
      </Box>
    </Container>
  );
}
