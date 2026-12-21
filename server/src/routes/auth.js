const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { z } = require('zod');
const User = require('../models/User');
const { fail, validate } = require('../middleware');

const email = z.string().trim().toLowerCase().email();
const send = (res, user, status = 200) => res.status(status).json({
  token: jwt.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn: '1d' }),
  user: { id: user.id, name: user.name, role: user.role },
});

router.post('/register', validate(z.object({ name: z.string().trim().min(2), email, password: z.string().min(8).max(72) })), async (req, res) => {
  const password = await bcrypt.hash(req.body.password, 10);
  send(res, await User.create({ ...req.body, password }), 201);
});

router.post('/login', validate(z.object({ email, password: z.string() })), async (req, res) => {
  const user = await User.findOne({ email: req.body.email }).select('+password');
  if (!user || !(await bcrypt.compare(req.body.password, user.password))) throw fail(401, 'Wrong email or password');
  send(res, user);
});

module.exports = router;
