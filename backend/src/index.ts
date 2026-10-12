import 'dotenv/config';
import cors from 'cors';
import express from 'express';
import eventsRouter from './routes/events.js';

const app = express();
const PORT = Number(process.env.PORT ?? 9000);
const ALLOWED_ORIGINS = (process.env.FRONTEND_ORIGIN ?? 'http://localhost:3000').split(',');

app.use(cors({ origin: ALLOWED_ORIGINS }));
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api/events', eventsRouter);

app.listen(PORT, () => {
  console.log(`UC DEVS API listening on http://localhost:${PORT}`);
});
