import {
  generateInputSchema,
  refineInputSchema,
  regenerateInputSchema,
  regenerateSectionInputSchema,
} from '@jd/shared';
import { AppError } from '../utils/AppError.js';
import { sanitizeDeep } from '../utils/sanitize.js';

/**
 * Request validation, applied before any AI call is made.
 *
 * Order matters: reject bad input first so malformed requests never cost a
 * token, then sanitize what survived before it reaches a prompt.
 */
export function validateBody(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      const details = result.error.issues.map((issue) => ({
        field: issue.path.join('.') || '(body)',
        message: issue.message,
      }));
      return next(AppError.validation(details));
    }

    req.validated = sanitizeDeep(result.data);
    return next();
  };
}

export const validateGenerate = validateBody(generateInputSchema);
export const validateRegenerate = validateBody(regenerateInputSchema);
export const validateRefine = validateBody(refineInputSchema);
export const validateRegenerateSection = validateBody(regenerateSectionInputSchema);
