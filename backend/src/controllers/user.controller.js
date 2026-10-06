const User = require('../models/User');
const generateVerificationToken = require('../utils/generateVerificationToken');
const { sendVerificationEmail } = require('../services/email.service');

async function listUsers(req, res) { res.json({ success: true, data: await User.find().sort({ createdAt: -1 }) }); }
async function createAdmin(req, res) {
  const { firstName, lastName, email, password, phone } = req.body;
  const exists = await User.findOne({ email: email.toLowerCase() });
  if (exists) return res.status(409).json({ success: false, message: 'Email is already registered' });
  const admin = await User.create({ firstName, lastName, email, password, phone, role: 'admin', isVerify: true });
  admin.password = undefined;
  res.status(201).json({ success: true, message: 'Admin account created successfully', data: admin });
}
async function getUser(req, res) {
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ success: false, message: 'User not found' });
  res.json({ success: true, data: user });
}
async function updateMe(req, res) {
  const changingCredentials = Boolean(req.body.email || req.body.password);
  const user = await User.findById(req.user._id).select('+password +verificationToken +verificationTokenExpires');
  if (!user) return res.status(404).json({ success: false, message: 'User not found' });

  if (changingCredentials && !req.body.currentPassword) {
    return res.status(400).json({ success: false, message: 'Current password is required to change email or password' });
  }
  if (changingCredentials && !(await user.comparePassword(req.body.currentPassword))) {
    return res.status(401).json({ success: false, message: 'Current password is incorrect' });
  }
  if (req.body.email && req.body.email.toLowerCase() !== user.email) {
    const emailTaken = await User.findOne({ email: req.body.email.toLowerCase(), _id: { $ne: user._id } });
    if (emailTaken) return res.status(409).json({ success: false, message: 'Email is already registered' });
  }

  const snapshot = {
    firstName: user.firstName,
    lastName: user.lastName,
    phone: user.phone,
    email: user.email,
    password: user.password,
    isVerify: user.isVerify,
    verificationToken: user.verificationToken,
    verificationTokenExpires: user.verificationTokenExpires
  };
  const allowed = ['firstName', 'lastName', 'phone'];
  const data = Object.fromEntries(Object.entries(req.body).filter(([key]) => allowed.includes(key)));
  Object.assign(user, data);
  if (req.body.email) user.email = req.body.email.toLowerCase();
  if (req.body.password) user.password = req.body.password;
  if (changingCredentials) {
    const verification = generateVerificationToken();
    user.isVerify = false;
    user.verificationToken = verification.value;
    user.verificationTokenExpires = verification.expires;
  }
  await user.save();
  if (changingCredentials) {
    try {
      await sendVerificationEmail(user, user.verificationToken);
    } catch (error) {
      Object.assign(user, snapshot);
      await user.save();
      throw error;
    }
  }
  user.password = undefined;
  res.json({
    success: true,
    message: changingCredentials ? 'Changes saved. Please verify your email again.' : 'Profile updated successfully',
    requiresVerification: changingCredentials,
    data: user
  });
}
async function deleteUser(req, res) {
  const id = req.params.id === 'me' ? req.user._id : req.params.id;
  const user = await User.findByIdAndDelete(id);
  if (!user) return res.status(404).json({ success: false, message: 'User not found' });
  res.json({ success: true, message: 'User deleted successfully' });
}
module.exports = { listUsers, getUser, createAdmin, updateMe, deleteUser };
