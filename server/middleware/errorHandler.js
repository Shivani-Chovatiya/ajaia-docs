export const errorHandler = (err, req, res, next) => {
  if (!err.status) console.error(err);
  res.status(err.status || 500).json({
    error: err.status === 413 ? "Too large (1 MB limit)" : "Request failed",
  });
};
