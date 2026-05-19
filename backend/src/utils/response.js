/**
 * Unified API response format
 */

class ApiResponse {
  static success(data = null, message = 'Success', code = 200) {
    return { code, message, data };
  }

  static paginate(list, total, page, pageSize) {
    return {
      code: 200,
      message: 'Success',
      data: {
        list,
        pagination: {
          total,
          page,
          pageSize,
          totalPages: Math.ceil(total / pageSize)
        }
      }
    };
  }

  static error(message = 'Server Error', code = 500) {
    return { code, message, data: null };
  }
}

module.exports = ApiResponse;
