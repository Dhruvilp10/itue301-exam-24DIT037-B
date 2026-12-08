const path = require('node:path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const cors = require('cors');
const express = require('express');
const connectDatabase = require('./config/database');
const requestLogger = require('./middleware/requestLogger');
const { notFound, errorHandler } = require('./middleware/errorHandlers');
const authRoutes = require('./routes/authRoutes');
const hubRoutes = require('./routes/hubRoutes');
const parcelRoutes = require('./routes/parcelRoutes');
require('./listeners/notificationListener');

if (!process.env.JWT_SECRET) {
  throw new Error('JWT_SECRET is required');
}

const app = express();
app.use(requestLogger);
app.use(cors());
app.use(express.json({ limit: '100kb' }));

app.get('/health', (req, res) => res.status(200).json({ success: true, data: { status: 'ok' } }));
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/hubs', hubRoutes);
app.use('/api/v1/parcels', parcelRoutes);
app.use(notFound);
app.use(errorHandler);

const port = Number(process.env.PORT) || 5000;

connectDatabase()
  .then(() => {
    app.listen(port, () => console.log(`[SERVER] Listening on port ${port}`));
  })
  .catch((error) => {
    console.error('[STARTUP] Unable to connect to MongoDB:', error.message);
    process.exitCode = 1;
  });
