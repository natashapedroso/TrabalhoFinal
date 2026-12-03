import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Alert, Box, Button, Card, CardContent, CircularProgress,
  Container, IconButton, Stack, TextField, Typography,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import SaveIcon from '@mui/icons-material/Save';
import api, { mensagemErro } from '../services/api';

const formularioInicial = { nome: '', descricao: '' };

export default function Categorias() {
  const [categorias, setCategorias] = useState([]);
  const [form, setForm] = useState(formularioInicial);
  const [editandoId, setEditandoId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState('');
  const [sucesso, setSucesso] = useState('');
  const navigate = useNavigate();

  const carregarCategorias = useCallback(async () => {
    try {
      const response = await api.get('/categorias');
      setCategorias(response.data);
      setErro('');
    } catch (error) {
      setErro(mensagemErro(error, 'Não foi possível carregar as categorias.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    carregarCategorias();
  }, [carregarCategorias]);

  const limparFormulario = () => {
    setForm(formularioInicial);
    setEditandoId(null);
  };

  const salvar = async (event) => {
    event.preventDefault();
    setErro('');
    setSucesso('');
    setSalvando(true);

    try {
      const dados = { nome: form.nome.trim(), descricao: form.descricao.trim() };
      if (editandoId) {
        await api.put(`/categorias/${editandoId}`, dados);
        setSucesso('Categoria atualizada com sucesso.');
      } else {
        await api.post('/categorias', dados);
        setSucesso('Categoria cadastrada com sucesso.');
      }
      limparFormulario();
      await carregarCategorias();
    } catch (error) {
      setErro(mensagemErro(error, 'Não foi possível salvar a categoria.'));
    } finally {
      setSalvando(false);
    }
  };

  const editar = (categoria) => {
    setForm({ nome: categoria.nome, descricao: categoria.descricao || '' });
    setEditandoId(categoria.id);
    setErro('');
    setSucesso('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const excluir = async (categoria) => {
    if (!window.confirm(`Deseja excluir a categoria "${categoria.nome}"?`)) return;
    setErro('');
    setSucesso('');
    try {
      await api.delete(`/categorias/${categoria.id}`);
      setSucesso('Categoria excluída com sucesso.');
      if (editandoId === categoria.id) limparFormulario();
      await carregarCategorias();
    } catch (error) {
      setErro(mensagemErro(error, 'Não foi possível excluir a categoria.'));
    }
  };

  return (
    <Container maxWidth="md" sx={{ py: { xs: 3, md: 5 } }}>
      <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 3 }}>
        <IconButton aria-label="Voltar" onClick={() => navigate('/')}><ArrowBackIcon /></IconButton>
        <Box>
          <Typography variant="h4" fontWeight={700}>Categorias</Typography>
          <Typography color="text.secondary">Cadastre, edite e organize as categorias dos produtos.</Typography>
        </Box>
      </Stack>

      {erro && <Alert severity="error" sx={{ mb: 2 }}>{erro}</Alert>}
      {sucesso && <Alert severity="success" sx={{ mb: 2 }}>{sucesso}</Alert>}

      <Card variant="outlined" sx={{ mb: 4 }}>
        <CardContent>
          <Typography variant="h6" fontWeight={700} sx={{ mb: 2 }}>
            {editandoId ? 'Editar categoria' : 'Nova categoria'}
          </Typography>
          <Box component="form" onSubmit={salvar} sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <TextField
              label="Nome"
              value={form.nome}
              onChange={(event) => setForm({ ...form, nome: event.target.value })}
              slotProps={{ htmlInput: { maxLength: 120 } }}
              required
              fullWidth
            />
            <TextField
              label="Descrição (opcional)"
              value={form.descricao}
              onChange={(event) => setForm({ ...form, descricao: event.target.value })}
              slotProps={{ htmlInput: { maxLength: 500 } }}
              multiline
              minRows={2}
              fullWidth
            />
            <Stack direction="row" spacing={1}>
              <Button type="submit" variant="contained" startIcon={salvando ? <CircularProgress size={18} color="inherit" /> : <SaveIcon />} disabled={salvando || !form.nome.trim()}>
                {salvando ? 'Salvando...' : editandoId ? 'Salvar alterações' : 'Cadastrar categoria'}
              </Button>
              {editandoId && <Button variant="outlined" onClick={limparFormulario} disabled={salvando}>Cancelar edição</Button>}
            </Stack>
          </Box>
        </CardContent>
      </Card>

      <Typography variant="h5" fontWeight={700} sx={{ mb: 2 }}>Categorias cadastradas</Typography>
      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 5 }}><CircularProgress /></Box>
      ) : categorias.length === 0 ? (
        <Alert severity="info">Nenhuma categoria cadastrada. Use o formulário acima para criar a primeira.</Alert>
      ) : (
        <Stack spacing={2}>
          {categorias.map((categoria) => (
            <Card variant="outlined" key={categoria.id}>
              <CardContent>
                <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ xs: 'stretch', sm: 'center' }} spacing={2}>
                  <Box sx={{ minWidth: 0 }}>
                    <Typography variant="h6" fontWeight={700}>{categoria.nome}</Typography>
                    {categoria.descricao && <Typography color="text.secondary">{categoria.descricao}</Typography>}
                    <Typography variant="body2" sx={{ mt: 0.5 }} color="text.secondary">
                      {categoria.quantidadeProdutos} produto(s) vinculado(s)
                    </Typography>
                  </Box>
                  <Stack direction="row" justifyContent="flex-end">
                    <IconButton aria-label={`Editar ${categoria.nome}`} color="primary" onClick={() => editar(categoria)}>
                      <EditIcon />
                    </IconButton>
                    <IconButton aria-label={`Excluir ${categoria.nome}`} color="error" onClick={() => excluir(categoria)}>
                      <DeleteIcon />
                    </IconButton>
                  </Stack>
                </Stack>
              </CardContent>
            </Card>
          ))}
        </Stack>
      )}
    </Container>
  );
}
