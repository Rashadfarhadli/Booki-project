function notFound(req, res) {
  res.status(404).json({ success: false, message: `Route not found: ${req.method} ${req.originalUrl}` });
}

function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);

  let status = err.statusCode || 500;
  let message = err.message || 'Internal server error';

  if (err.name === 'ValidationError') {
    status = 400;
    message = Object.values(err.errors).map((item) => item.message).join(', ');
  } else if (err.name === 'CastError') {
    status = 400;
    message = 'Invalid resource id';
  } else if (err.code === 11000) {
    status = 409;
    const duplicateField = Object.keys(err.keyPattern || {})[0];
    message = duplicateField === 'isbn'
      ? 'Bu ISBN nömrəsi ilə kitab artıq mövcuddur. Fərqli ISBN daxil edin.'
      : duplicateField === 'email'
        ? 'Bu e-poçt artıq qeydiyyatdan keçib.'
        : `Bu ${duplicateField || 'məlumat'} artıq mövcuddur.`;
  }

  if (status >= 500) console.error(err);
  res.status(status).json({ success: false, message });
}

module.exports = { notFound, errorHandler };
