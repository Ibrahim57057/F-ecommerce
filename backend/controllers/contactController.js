import ContactMessage from '../models/contactMessageModel.js';
import catchAsync from '../utils/catchAsync.js';

export const sendMessage = catchAsync(async (req, res, next) => {
  await ContactMessage.create({ ...req.body, kind: 'contact' });
  res.status(201).json({
    status: 'success',
    message: 'Your message has been sent. We will reply within 24 hours.',
  });
});

export const subscribe = catchAsync(async (req, res, next) => {
  const email = req.body.email.toLowerCase();

  const existing = await ContactMessage.findOne({ email, kind: 'newsletter' });
  if (existing) {
    return res.status(200).json({
      status: 'success',
      message: "You're already subscribed to our newsletter.",
    });
  }

  await ContactMessage.create({ email, kind: 'newsletter' });

  res.status(201).json({
    status: 'success',
    message: 'Thanks for subscribing to the Furniro newsletter!',
  });
});
