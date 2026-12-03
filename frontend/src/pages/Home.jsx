import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Alert, Box, Button, Card, CardContent, CircularProgress, Container,
  Grid, IconButton, Stack, Typography,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import CategoryIcon from '@mui/icons-material/Category';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import LogoutIcon from '@mui/icons-material/Logout';
import api, { mensagemErro } from '../services/api';

export default function Home() {
  const [categorias, setCategorias] = useState([]);
  const [produtos, setProdutos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState('');
  const [excluindo, setExcluindo] = useState(null);
  const navigate = useNavigate();

  const carregarDados = useCallback(async () => {
    try {
      const [resCategorias, resProdutos] = await Promise.all([
        api.get('/categorias'),
        api.get('/produtos'),
      ]);
      setCategorias(resCategorias.data);
      setProdutos(resProdutos.data);
      setErro('');
    } catch (error) {
      setErro(mensagemErro(error, 'Não foi possível carregar os dados.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    carregarDados();
  }, [carregarDados]);

  const sair = () => {
    localStorage.removeItem('token');
    navigate('/login', { replace: true });
  };

  const deletarProduto = async (id) => {
    if (!window.confirm('Tem certeza de que deseja excluir este produto?')) return;
    setExcluindo(id);
    try {
      await api.delete(`/produtos/${id}`);
      await carregarDados();
    } catch (error) {
      setErro(mensagemErro(error, 'Não foi possível excluir o produto.'));
    } finally {
      setExcluindo(null);
    }
  };

  if (loading) {
    return <Box sx={{ display: 'flex', justifyContent: 'center', mt: 10 }}><CircularProgress /></Box>;
  }

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 3, md: 5 } }}>
      <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ xs: 'stretch', sm: 'center' }} spacing={2} sx={{ mb: 4 }}>
        <Box>
          <Typography variant="h4" fontWeight={700}>Painel de produtos</Typography>
          <Typography color="text.secondary">Gerencie seu catálogo e suas categorias.</Typography>
        </Box>
        <Stack direction="row" spacing={1} flexWrap="wrap">
          <Button variant="outlined" startIcon={<CategoryIcon />} onClick={() => navigate('/categorias')}>
            Categorias
          </Button>
          <Button variant="outlined" color="inherit" startIcon={<LogoutIcon />} onClick={sair}>
            Sair
          </Button>
        </Stack>
      </Stack>

      {erro && <Alert severity="error" sx={{ mb: 3 }}>{erro}</Alert>}

      <Grid container spacing={2} sx={{ mb: 4 }}>
        <Grid size={{ xs: 12, sm: 6 }}>
          <Card variant="outlined"><CardContent>
            <Typography color="text.secondary">Categorias cadastradas</Typography>
            <Typography variant="h3" fontWeight={700}>{categorias.length}</Typography>
          </CardContent></Card>
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <Card variant="outlined"><CardContent>
            <Typography color="text.secondary">Produtos cadastrados</Typography>
            <Typography variant="h3" fontWeight={700}>{produtos.length}</Typography>
          </CardContent></Card>
        </Grid>
      </Grid>

      <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ xs: 'stretch', sm: 'center' }} spacing={2} sx={{ mb: 2 }}>
        <Typography variant="h5" fontWeight={700}>Produtos</Typography>
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => navigate('/cadastro')} disabled={categorias.length === 0}>
          Novo produto
        </Button>
      </Stack>

      {categorias.length === 0 && (
        <Alert severity="info" sx={{ mb: 2 }} action={<Button color="inherit" size="small" onClick={() => navigate('/categorias')}>Criar categoria</Button>}>
          Cadastre pelo menos uma categoria antes de adicionar produtos.
        </Alert>
      )}

      <Grid container spacing={2}>
        {produtos.map((produto) => (
          <Grid size={{ xs: 12, sm: 6, md: 4 }} key={produto.id}>
            <Card variant="outlined" sx={{ height: '100%' }}>
              <CardContent>
                <Typography variant="h6" fontWeight={700} sx={{ overflowWrap: 'anywhere' }}>{produto.nome}</Typography>
                <Typography color="text.secondary" sx={{ mt: 1 }}>Categoria: {produto.categoriaNome}</Typography>
                <Typography sx={{ mt: 1 }}>Preço: {Number(produto.preco).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</Typography>
                <Typography>Estoque: {produto.estoque}</Typography>
                <Stack direction="row" justifyContent="flex-end" spacing={1} sx={{ mt: 2 }}>
                  <IconButton aria-label={`Editar ${produto.nome}`} color="primary" onClick={() => navigate(`/editar/${produto.id}`)}>
                    <EditIcon />
                  </IconButton>
                  <IconButton aria-label={`Excluir ${produto.nome}`} color="error" disabled={excluindo === produto.id} onClick={() => deletarProduto(produto.id)}>
                    {excluindo === produto.id ? <CircularProgress size={22} /> : <DeleteIcon />}
                  </IconButton>
                </Stack>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {produtos.length === 0 && categorias.length > 0 && (
        <Box sx={{ py: 6, textAlign: 'center' }}>
          <Typography color="text.secondary">Nenhum produto cadastrado ainda.</Typography>
          <Button sx={{ mt: 2 }} variant="contained" onClick={() => navigate('/cadastro')}>Cadastrar primeiro produto</Button>
        </Box>
      )}
    </Container>
  );
}
