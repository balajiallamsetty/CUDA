import { AppError } from './errorHandler.js';

function rejectOperators(value, fieldName = 'input') {
  if (value == null || typeof value !== 'object') return;
  if (Array.isArray(value)) {
    value.forEach((item, i) => rejectOperators(item, `${fieldName}[${i}]`));
    return;
  }
  for (const key of Object.keys(value)) {
    if (key.startsWith('$') || key.includes('.')) {
      throw new AppError(`Invalid ${fieldName}`, 400);
    }
    rejectOperators(value[key], key);
  }
}

export function mongoSanitize(req, res, next) {
  try {
    rejectOperators(req.query, 'query');
    if (req.body && !Buffer.isBuffer(req.body)) {
      rejectOperators(req.body, 'body');
    }
    rejectOperators(req.params, 'params');
    return next();
  } catch (err) {
    return next(err);
  }
}
