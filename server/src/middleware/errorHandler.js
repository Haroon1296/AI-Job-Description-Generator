import { AppError } from '../utils/AppError.js';
import { env } from '../config/env.js';

export function notFound(req, res) {
  res.status(404).json({
    error: { code: 'NOT_FOUND', message: `No route matches ${req.method} ${req.originalUrl}.` },
  });
}

/**
 * The single place where an error becomes a response.
 *
 * Only AppError messages are shown to the user. Everything else is logged in
 * full server-side and replaced with a generic message, so provider responses,
 * stack traces and key fragments never leave the process.
 */
// The unused `next` is required: Express identifies error handlers by arity.
export function errorHandler(err, req, res, next) {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      error: { code: err.code, message: err.message, ...(err.details && { details: err.details }) },
    });
  }

  if (err?.type === 'entity.too.large') {
    return res.status(413).json({
      error: { code: 'PAYLOAD_TOO_LARGE', message: 'That request is too large to process.' },
    });
  }

  if (err instanceof SyntaxError && 'body' in err) {
    return res.status(400).json({
      error: { code: 'INVALID_JSON', message: 'The request body is not valid JSON.' },
    });
  }

  if (!env.isTest) {
    console.error(`[error] ${req.method} ${req.originalUrl}`, err);
  }

  return res.status(500).json({
    error: { code: 'INTERNAL_ERROR', message: 'Something went wrong. Please try again.' },
  });
}
