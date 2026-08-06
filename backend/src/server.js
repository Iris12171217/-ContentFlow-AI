const express = require('express');
const cors = require('cors');
require('dotenv').config();

const statsRoutes = require('./routes/stats');
const topicsRoutes = require('./routes/topics');
const worksRoutes = require('./routes/works');
const accountsRoutes = require('./routes/accounts');
const aiRoutes = require('./routes/ai');
const hotTopicsRoutes = require('./routes/hotTopics');

const app = express();
const PORT = process.env.PORT || 8000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// API Routes
app.use('/api/stats', statsRoutes);
app.use('/api/topics', topicsRoutes);
app.use('/api/works', worksRoutes);
app.use('/api/accounts', accountsRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/hot-topics', hotTopicsRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'AI Media Platform API is running', timestamp: new Date().toISOString() });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'API endpoint not found' });
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ success: false, message: 'Internal server error', error: err.message });
});

app.listen(PORT, () => {
  console.log(`\n🚀 AI Media Platform Backend running on port ${PORT}`);
  console.log(`📊 API Health: http://localhost:${PORT}/api/health\n`);
});
