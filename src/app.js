import express from 'express';
import cors from 'cors';
import authRoutes from './routes/authRoutes.js';
import registerRoutes from './routes/registerRoutes.js';
import usuariosRoutes from './routes/usuariosRoutes.js';
import pessoasRoutes from './routes/pessoasRoutes.js';
import empresasRoutes from './routes/empresasRoutes.js';
import avaliacoesRoutes from './routes/avaliacoesRoutes.js';
import avaliacoesExp1Routes from './routes/avaliacoesExperiencia1Routes.js';
import avaliacoesExp2Routes from './routes/avaliacoesExperiencia2Routes.js';
import fichasAcompanhamentoRoutes from './routes/fichasAcompanhamentoRoutes.js';
import encaminhamentosRoutes from './routes/encaminhamentosRoutes.js';
import controleInternoRoutes from './routes/controleInternoRoutes.js';
import funcoesRoutes from './routes/funcoesRoutes.js';
import avaliacaoConfigRoutes from './routes/avaliacaoConfigRoutes.js';

const app = express();

app.use(cors({ origin: true, credentials: true }));
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/register', registerRoutes);
app.use('/api/usuarios', usuariosRoutes);
app.use('/api/pessoas', pessoasRoutes);
app.use('/api/empresas', empresasRoutes);
app.use('/api/avaliacoes', avaliacoesRoutes);
app.use('/api/avaliacaoExperiencia1', avaliacoesExp1Routes);
app.use('/api/avaliacaoExperiencia2', avaliacoesExp2Routes);
app.use('/api/fichaAcompanhamento', fichasAcompanhamentoRoutes);
app.use('/api/listaUsuariosEncaminhados', encaminhamentosRoutes);
app.use('/api/controleInterno', controleInternoRoutes);
app.use('/api/funcoes', funcoesRoutes);
app.use('/api/avaliacao', avaliacaoConfigRoutes);

app.get('/api/health', (req, res) => res.json({ ok: true }));

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Erro interno do servidor' });
});

export default app;
