const Subscription = require('../models/Subscription');
const { sendSubscriptionConfirmation } = require('../services/email.service');

async function subscribe(req, res) {
  const email = req.body.email.toLowerCase().trim();
  const existing = await Subscription.findOne({ email });
  if (existing) {
    return res.status(409).json({ success: false, message: 'Bu e-poçt artıq abunə olub.' });
  }

  const subscription = await Subscription.create({ email });
  try {
    await sendSubscriptionConfirmation(email);
  } catch (error) {
    console.error('Subscription confirmation email failed:', error.message);
    await Subscription.findByIdAndDelete(subscription._id);
    return res.status(503).json({
      success: false,
      message: 'Abunəlik məktubu göndərilə bilmədi. E-poçt xidmətinin ayarlarını yoxlayın.'
    });
  }

  res.status(201).json({
    success: true,
    message: 'Abunəliyiniz aktivləşdirildi. Yeni məhsullardan ilk siz xəbərdar olacaqsınız.'
  });
}

module.exports = { subscribe };
