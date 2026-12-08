const authService = require('../services/authService');

async function register(req, res) {
  const { name, email, password, phone } = req.body ?? {};
  if (
    typeof name !== 'string' || !name.trim()
    || typeof email !== 'string' || !email.trim()
    || typeof password !== 'string' || password.length < 8
  ) {
    return res.status(400).json({
      success: false,
      message: 'Name, valid email, and password of at least 8 characters are required',
    });
  }

  const customer = await authService.register({ name: name.trim(), email, password, phone });
  return res.status(201).json({ success: true, data: { customer } });
}

async function login(req, res) {
  const { email, password } = req.body ?? {};
  if (typeof email !== 'string' || typeof password !== 'string') {
    return res.status(400).json({ success: false, message: 'Email and password are required' });
  }

  const data = await authService.login({ email, password });
  return res.status(200).json({ success: true, data });
}

module.exports = { register, login };
