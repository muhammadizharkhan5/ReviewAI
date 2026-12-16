export const errorHandler = (err, req, res, next) => {
  const statusCode = err.statusCode || err.status || 500;

  if (statusCode >= 500) {
    console.error(err);
  }

  const message =
    process.env.NODE_ENV === 'production' && statusCode >= 500
      ? 'Internal server error.'
      : err.message || 'Something went wrong.';

  res.status(statusCode).json({
    success: false,
    message,
  });
};
