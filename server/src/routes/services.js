const router = require('express').Router();
const { z } = require('zod');
const Service = require('../models/Service');
const Incident = require('../models/Incident');
const { fail, requireAdmin, validate, checkId } = require('../middleware');

const body = validate(z.object({ name: z.string().trim().min(2), description: z.string().max(300).optional() }));
router.param('id', checkId);

router.get('/', async (req, res) => res.json(await Service.find().sort('name')));
router.post('/', requireAdmin, body, async (req, res) => res.status(201).json(await Service.create(req.body)));
router.put('/:id', requireAdmin, body, async (req, res) => {
  const service = await Service.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!service) throw fail(404, 'Service not found');
  res.json(service);
});
router.delete('/:id', requireAdmin, async (req, res) => {
  if (await Incident.exists({ service: req.params.id })) throw fail(409, 'Service has incidents');
  if (!(await Service.findByIdAndDelete(req.params.id))) throw fail(404, 'Service not found');
  res.status(204).end();
});

module.exports = router;
