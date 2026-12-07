export function notFound(req, res) { res.status(404).json({ message: 'API route not found' }); }
export function errorHandler(err, req, res, next) {
  console.error(err);
  const status = err.status || (err.name === 'ValidationError' ? 400 : 500);
  res.status(status).json({ message: err.message || 'Server error' });
}
