/**
 * An error with a message that is safe to show a user.
 *
 * Anything thrown that is *not* an AppError is treated as internal by the error
 * handler and replaced with a generic message, so provider errors and key
 * fragments can never reach the client.
 */
export class AppError extends Error {
  constructor(message, { statusCode = 400, code = 'BAD_REQUEST', details } = {}) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
    this.isPublic = true;
  }

  static validation(details) {
    return new AppError('Some of the details you entered are not valid.', {
      statusCode: 422,
      code: 'VALIDATION_ERROR',
      details,
    });
  }

  static aiUnavailable() {
    return new AppError('Unable to generate the job description. Please try again.', {
      statusCode: 502,
      code: 'AI_UNAVAILABLE',
    });
  }
}
