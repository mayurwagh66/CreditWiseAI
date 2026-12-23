const MAX_SAFE_MONEY = 1_000_000_000; // ₹100 Crore safety cap

const toSafeNumber = (val, fallback = 0) => {
  if (val === undefined || val === null || val === '') return fallback;
  const num = Number(val);
  if (!Number.isFinite(num)) return null;
  return num;
};

const validateNonNegative = (val, fieldName, max = MAX_SAFE_MONEY) => {
  const num = toSafeNumber(val);
  if (num === null) return { valid: false, error: `${fieldName} must be a valid number.` };
  if (num < 0) return { valid: false, error: `${fieldName} cannot be negative.` };
  if (num > max) return { valid: false, error: `${fieldName} exceeds maximum allowed limit.` };
  return { valid: true, value: num };
};

const validatePositive = (val, fieldName, max = MAX_SAFE_MONEY) => {
  const res = validateNonNegative(val, fieldName, max);
  if (!res.valid) return res;
  if (res.value <= 0) return { valid: false, error: `${fieldName} must be greater than zero.` };
  return res;
};

const validateDateString = (dateStr, fieldName = 'Date') => {
  if (!dateStr) return { valid: false, error: `${fieldName} is required.` };
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) {
    return { valid: false, error: `${fieldName} is not a valid date.` };
  }
  return { valid: true, value: parsed };
};

const round2 = (num) => Math.round((Number(num) + Number.EPSILON) * 100) / 100;

const clamp = (num, min, max) => Math.min(Math.max(num, min), max);

module.exports = {
  MAX_SAFE_MONEY,
  toSafeNumber,
  validateNonNegative,
  validatePositive,
  validateDateString,
  round2,
  clamp,
};
