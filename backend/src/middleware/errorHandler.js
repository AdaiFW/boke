const ApiResponse = require('../utils/response');

const errorHandler = (err, req, res, next) => {
  console.error('Error:', err.message);
  console.error(err.stack);

  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json(ApiResponse.error('File size exceeds limit', 400));
  }

  if (err.code === 'ER_DUP_ENTRY') {
    return res.status(409).json(ApiResponse.error('Duplicate entry', 409));
  }

  const statusCode = err.statusCode || 500;
  const message = err.statusCode ? err.message : 'Internal Server Error';
  res.status(statusCode).json(ApiResponse.error(message, statusCode));
};

module.exports = errorHandler;
