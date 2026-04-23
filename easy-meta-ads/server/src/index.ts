import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import authRoutes from './routes/auth';
import campaignRoutes from './routes/campaigns';
import adRoutes from './routes/ads';
import historyRoutes from './routes/history';
import enhancementRoutes from './routes/enhancements';
import mediaRoutes from './routes/media';

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors({
  origin: ['http://localhost:5173', 'http://127.0.0.1:5173'],
  credentials: true
}));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Health check
app.get('/api/health', (req, res) => {
  const configured = !!(
    process.env.META_ACCESS_TOKEN &&
    process.env.META_AD_ACCOUNT_ID &&
    process.env.META_APP_ID &&
    process.env.META_PAGE_ID
  );
  res.json({
    status: 'ok',
    configured,
    account_id: configured ? process.env.META_AD_ACCOUNT_ID : null
  });
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/campaigns', campaignRoutes);
app.use('/api/ads', adRoutes);
app.use('/api/history', historyRoutes);
app.use('/api/enhancements', enhancementRoutes);
app.use('/api/media', mediaRoutes);

// Global error handler
app.use((err: Error, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('[Error]', err.message);
  res.status(500).json({ error: err.message || 'Internal server error' });
});

// 404
app.use((req, res) => {
  res.status(404).json({ error: `Route not found: ${req.method} ${req.path}` });
});

app.listen(PORT, () => {
  console.log(`Easy Meta Ads server running on http://localhost:${PORT}`);
  const configured = !!(process.env.META_ACCESS_TOKEN && process.env.META_AD_ACCOUNT_ID);
  if (!configured) {
    console.log('⚠  Credenziali Meta API non configurate — avvia l\'app e vai su Setup');
  } else {
    console.log(`✓  Account: ${process.env.META_AD_ACCOUNT_ID}`);
  }
});

export default app;
