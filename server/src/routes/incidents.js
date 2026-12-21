const router = require('express').Router();
const { z } = require('zod');
const Incident = require('../models/Incident');
const Service = require('../models/Service');
const { fail, validate, checkId } = require('../middleware');

const id = z.string().regex(/^[a-f\d]{24}$/i, 'Invalid ID');
const severity = z.enum(['low', 'medium', 'high', 'critical']);
const status = z.enum(['open', 'investigating', 'resolved']);
router.param('id', checkId);

router.get('/', async (req, res) => {
  const query = z.object({ status: status.optional(), severity: severity.optional(), service: id.optional(), page: z.coerce.number().int().min(1).default(1) }).safeParse(req.query);
  if (!query.success) throw fail(400, 'Invalid filter');
  const { page, ...filter } = query.data;
  const [items, total] = await Promise.all([
    Incident.find(filter).select('-timeline').populate('service owner', 'name').sort('-createdAt').skip((page - 1) * 10).limit(10),
    Incident.countDocuments(filter),
  ]);
  res.json({ items, total, page });
});

router.get('/stats', async (req, res) => {
  const [bySeverity, [average]] = await Promise.all([
    Incident.aggregate([{ $match: { status: { $ne: 'resolved' } } }, { $group: { _id: '$severity', count: { $sum: 1 } } }]),
    Incident.aggregate([{ $match: { status: 'resolved' } }, { $group: { _id: null, ms: { $avg: { $subtract: ['$resolvedAt', '$createdAt'] } } } }]),
  ]);
  res.json({ bySeverity, averageResolutionMs: average?.ms ?? null });
});

router.get('/:id', async (req, res) => {
  const incident = await Incident.findById(req.params.id).populate('service owner timeline.author', 'name');
  if (!incident) throw fail(404, 'Incident not found');
  res.json(incident);
});

router.post('/', validate(z.object({ title: z.string().trim().min(3).max(120), service: id, severity })), async (req, res) => {
  if (!(await Service.exists({ _id: req.body.service }))) throw fail(400, 'Unknown service');
  res.status(201).json(await Incident.create({ ...req.body, owner: req.user.id }));
});

router.patch('/:id/status', validate(z.object({ status, note: z.string().trim().min(1).max(500) })), async (req, res) => {
  const incident = await Incident.findById(req.params.id);
  if (!incident) throw fail(404, 'Incident not found');
  incident.changeStatus(req.body.status, req.body.note, req.user.id);
  if (req.body.status === 'investigating') incident.owner = req.user.id;
  res.json(await incident.save());
});

module.exports = router;
