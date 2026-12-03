import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Alert, Box, Button, CircularProgress, Container, MenuItem,
  Stack, TextField, Typography,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import api, { mensagemErro } from '../services/api';

export default function Editar() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState({ nome: '', preco: '', estoque: '', categoriaId: '' });
  const [categorias, setCategorias] = useState([]);
  const [erro, setErro] = useState('');
  const [loading, setLoading] = useState(true);
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    let ativo = true;
    Promise.all([api.get(`/produtos/${id}`), api.get('/categorias')])
      .then(([resProduto, resCategorias]) => {
        if (!ativo) return;
        setForm({
          nome: resProduto.data.nome,
          preco: String(resProduto.data.preco),
          estoque: String(resProduto.data.estoque),
          categoriaId: String(resProduto.data.categoriaId),
        });
        setCategorias(resCategorias.data);
      })
      .catch((error) => {
        if (ativo) setErro(mensagemErro(error, 'Não foi possível carregar o produto.'));
      })
      .finally(() => {
        if (ativo) setLoading(false);
      });
    return () => { ativo = false; };
  }, [id]);

  const handleChange = (event) => {
    setForm((atual) => ({ ...atual, [event.target.name]: event.target.value }));
  };

  const salvar = async (event) => {
    event.preventDefault();
    setErro('');
    setSalvando(true);
    try {
      await api.put(`/produtos/${id}`, {
        nome: form.nome.trim(),
        preco: Number(form.preco),
        estoque: Number(form.estoque),
        categoriaId: Number(form.categoriaId),
      });
      navigate('/', { replace: true });
    } catch (error) {
      setErro(mensagemErro(error, 'Não foi possível atualizar o produto.'));
    } finally {
      setSalvando(false);
    }
  };

  if (loading) return <Box sx={{ display: 'flex', justifyContent: 'center', mt: 10 }}><CircularProgress /></Box>;

  return (
    <Container maxWidth="sm" sx={{ mt: 4, mb: 6 }}>
      <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 3 }}>
        <Button startIcon={<ArrowBackIcon />} onClick={() => navigate('/')}>Voltar</Button>
        <Typography variant="h4" fontWeight={700}>Editar produto</Typography>
      </Stack>

      {erro && <Alert severity="error" sx={{ mb: 2 }}>{erro}</Alert>}
      <Box component="form" onSubmit={salvar} sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        <TextField label="Nome" name="nome" value={form.nome} onChange={handleChange} slotProps={{ htmlInput: { maxLength: 120 } }} required fullWidth />
        <TextField label="Preço (R$)" name="preco" type="number" value={form.preco} onChange={handleChange} slotProps={{ htmlInput: { min: '0.01', step: '0.01' } }} required fullWidth />
        <TextField label="Estoque" name="estoque" type="number" value={form.estoque} onChange={handleChange} slotProps={{ htmlInput: { min: '0', step: '1' } }} required fullWidth />
        <TextField select label="Categoria" name="categoriaId" value={form.categoriaId} onChange={handleChange} required fullWidth>
          {categorias.map((categoria) => <MenuItem key={categoria.id} value={categoria.id}>{categoria.nome}</MenuItem>)}
        </TextField>
        <Stack direction="row" spacing={1} sx={{ mt: 1 }}>
          <Button variant="outlined" onClick={() => navigate('/')} disabled={salvando}>Cancelar</Button>
          <Button variant="contained" type="submit" disabled={salvando}>
            {salvando ? <CircularProgress size={22} color="inherit" /> : 'Salvar alterações'}
          </Button>
        </Stack>
      </Box>
    </Container>
  );
}
