const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const Service = require('./models/Service');
const Incident = require('./models/Incident');
const { requireAuth, errorHandler } = require('./middleware');

const app = express();
app.use(helmet(), cors(), express.json({ limit: '20kb' }));

// Public status page data: no notes, titles or users
app.get('/api/status', async (req, res) => {
  const [services, affected] = await Promise.all([
    Service.find().sort('name'),
    Incident.distinct('service', { status: { $ne: 'resolved' } }),
  ]);
  const down = new Set(affected.map(String));
  res.json(services.map((s) => ({ name: s.name, healthy: !down.has(s.id) })));
});

app.use('/api/auth', require('./routes/auth'));
app.use('/api/services', requireAuth, require('./routes/services'));
app.use('/api/incidents', requireAuth, require('./routes/incidents'));
app.use(errorHandler);
module.exports = app;
