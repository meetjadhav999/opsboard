const jwt = require('jsonwebtoken');
const { isValidObjectId } = require('mongoose');
const User = require('../models/User');

const fail = (statusCode, message) => Object.assign(new Error(message), { statusCode });

async function requireAuth(req, res, next) {
  const token = (req.headers.authorization || '').replace('Bearer ', '');
  let payload;
  try { payload = jwt.verify(token, process.env.JWT_SECRET); }
  catch { throw fail(401, 'Please log in'); }
  req.user = await User.findById(payload.id);
  if (!req.user) throw fail(401, 'Please log in');
  next();
}

const requireAdmin = (req, res, next) =>
  next(req.user.role === 'admin' ? undefined : fail(403, 'Admins only'));

const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body);
  if (!result.success) return next(fail(400, result.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join(', ')));
  req.body = result.data;
  next();
};

const checkId = (req, res, next, id) => next(isValidObjectId(id) ? undefined : fail(400, 'Invalid ID'));

function errorHandler(err, req, res, next) {
  let status = err.statusCode || err.status || 500;
  let message = err.message;
  if (err.name === 'ValidationError' || err.name === 'CastError') status = 400;
  if (err.name === 'VersionError') [status, message] = [409, 'Updated by someone else. Reload and retry'];
  if (err.code === 11000) [status, message] = [409, 'Already exists'];
  if (status === 500) { console.error(err); message = 'Something went wrong'; }
  res.status(status).json({ message });
}

module.exports = { fail, requireAuth, requireAdmin, validate, checkId, errorHandler };
