const User = require('../models/User');
const generateToken = require('../utils/generateToken');
const generateVerificationToken = require('../utils/generateVerificationToken');
const { sendVerificationEmail } = require('../services/email.service');

async function register(req, res) {
  const { firstName, lastName, email, password, phone } = req.body;
  const exists = await User.findOne({ email });
  if (exists) return res.status(409).json({ success: false, message: 'Email is already registered' });

  const verification = generateVerificationToken();
  const user = await User.create({ firstName, lastName, email, password, phone, verificationToken: verification.value, verificationTokenExpires: verification.expires });
  try {
    await sendVerificationEmail(user, verification.value);
  } catch (error) {
    await User.findByIdAndDelete(user._id);
    throw error;
  }
  res.status(201).json({ success: true, message: 'Registration successful. Please verify your email.' });
}

async function verifyEmail(req, res) {
  if (!req.query.token) return res.status(400).json({ success: false, message: 'Verification token is required.' });
  const user = await User.findOne({ verificationToken: req.query.token, verificationTokenExpires: { $gt: new Date() } }).select('+verificationToken +verificationTokenExpires');
  if (!user) return res.status(400).json({ success: false, message: 'Invalid or expired verification token.' });
  user.isVerify = true;
  user.verificationToken = undefined;
  user.verificationTokenExpires = undefined;
  await user.save();
  res.json({ success: true, message: 'Email verified successfully.' });
}

async function resendVerification(req, res) {
  const user = await User.findOne({ email: req.body.email });
  if (!user) return res.status(404).json({ success: false, message: 'User not found' });
  if (user.isVerify) return res.status(400).json({ success: false, message: 'Email is already verified' });
  const verification = generateVerificationToken();
  user.verificationToken = verification.value;
  user.verificationTokenExpires = verification.expires;
  await user.save();
  await sendVerificationEmail(user, verification.value);
  res.json({ success: true, message: 'Verification email sent' });
}

async function login(req, res) {
  const user = await User.findOne({ email: req.body.email }).select('+password');
  if (!user || !(await user.comparePassword(req.body.password))) {
    return res.status(401).json({ success: false, message: 'Invalid email or password' });
  }
  if (!user.isVerify) return res.status(403).json({ success: false, message: 'Please verify your email before logging in' });
  res.json({ success: true, message: 'Login successful', token: generateToken(user), user: {
    id: user._id, firstName: user.firstName, lastName: user.lastName, email: user.email, phone: user.phone, role: user.role, isVerify: user.isVerify
  }});
}

function currentUser(req, res) {
  res.json({ success: true, data: req.user });
}

module.exports = { register, verifyEmail, resendVerification, login, currentUser };
