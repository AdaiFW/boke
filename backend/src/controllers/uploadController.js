const ApiResponse = require('../utils/response');

const uploadController = {
  image(req, res, next) {
    try {
      if (!req.file) {
        return res.status(400).json(ApiResponse.error('No file uploaded', 400));
      }
      const url = `/uploads/images/${req.file.filename}`;
      res.json(ApiResponse.success({ url }, 'Upload successful'));
    } catch (err) {
      next(err);
    }
  },

  avatar(req, res, next) {
    try {
      if (!req.file) {
        return res.status(400).json(ApiResponse.error('No file uploaded', 400));
      }
      const url = `/uploads/avatars/${req.file.filename}`;
      res.json(ApiResponse.success({ url }, 'Upload successful'));
    } catch (err) {
      next(err);
    }
  }
};

module.exports = uploadController;
