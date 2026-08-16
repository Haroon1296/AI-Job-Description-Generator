/** Express 4 does not forward rejected promises, so route handlers are wrapped. */
export const asyncHandler = (handler) => (req, res, next) =>
  Promise.resolve(handler(req, res, next)).catch(next);
