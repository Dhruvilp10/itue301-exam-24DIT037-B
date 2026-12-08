const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const Customer = require('../models/Customer');

async function register({ name, email, password, phone }) {
  const customer = await Customer.create({
    name,
    email,
    password: await bcrypt.hash(password, 12),
    phone,
    role: 'customer',
  });
  return safeCustomer(customer);
}

async function login({ email, password }) {
  const customer = await Customer.findOne({ email: email.toLowerCase() }).select('+password');
  if (!customer || !(await bcrypt.compare(password, customer.password))) {
    const error = new Error('Email or password is incorrect');
    error.status = 401;
    throw error;
  }

  const token = jwt.sign(
    { id: customer.id, role: customer.role },
    process.env.JWT_SECRET,
    { expiresIn: '1h' },
  );

  return { customer: safeCustomer(customer), token };
}

function safeCustomer(customer) {
  return {
    id: customer.id,
    name: customer.name,
    email: customer.email,
    phone: customer.phone,
    role: customer.role,
  };
}

module.exports = { register, login, safeCustomer };
