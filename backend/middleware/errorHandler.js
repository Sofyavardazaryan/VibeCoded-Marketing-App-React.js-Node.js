export function errorHandler(err, req, res, next) {
  console.error(err.stack)

  // Malformed ObjectId (e.g. GET/PATCH/DELETE with an invalid :id) — treat as not found.
  if (err.name === 'CastError') {
    return res.status(404).json({ error: 'Resource not found' })
  }

  // Mongoose schema validation failures (invalid enum, missing required field, etc.).
  if (err.name === 'ValidationError') {
    const message = Object.values(err.errors)
      .map((e) => e.message)
      .join(', ')
    return res.status(400).json({ error: message || 'Validation failed' })
  }

  // Duplicate key on a unique index (e.g. email already exists).
  if (err.code === 11000) {
    return res.status(409).json({ error: 'A resource with these details already exists' })
  }

  const status = err.status || 500
  res.status(status).json({ error: err.message || 'Internal server error' })
}
