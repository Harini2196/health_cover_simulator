// validation.js
// Backend validation - the API must never crash or silently accept bad data,
// even if the frontend is bypassed (e.g. a raw POST from Postman/curl).

const HOSPITAL_LEVELS = ['None', 'Basic', 'Bronze', 'Silver', 'Gold'];
const EXTRAS_LEVELS = ['None', 'Basic', 'Standard', 'Premium'];
const COVER_TYPES = ['Single', 'Couple', 'Family'];
const HISTORY_VALUES = ['Yes', 'No', 'Not sure'];
const PAYMENT_FREQUENCIES = ['Monthly', 'Yearly'];

function isValidAge(age) {
  return Number.isInteger(age) && age >= 18 && age <= 100;
}

/**
 * Validates a quote payload. Returns { valid: boolean, errors: string[] }.
 * Does not mutate input.
 */
function validateQuoteInput(body) {
  const errors = [];

  const customer_name = (body.customer_name || '').trim();
  if (!customer_name) errors.push('Customer name is required.');

  if (!COVER_TYPES.includes(body.cover_type)) {
    errors.push('Cover type must be Single, Couple, or Family.');
  }

  if (!isValidAge(Number(body.applicant1_age))) {
    errors.push('Applicant 1 age must be a whole number between 18 and 100.');
  }
  if (!HISTORY_VALUES.includes(body.applicant1_cover_history)) {
    errors.push('Applicant 1 hospital cover history must be Yes, No, or Not sure.');
  }

  const needsApplicant2 = body.cover_type === 'Couple' || body.cover_type === 'Family';
  if (needsApplicant2) {
    if (body.applicant2_age === null || body.applicant2_age === undefined || body.applicant2_age === '') {
      errors.push('Applicant 2 age is required for Couple or Family cover.');
    } else if (!isValidAge(Number(body.applicant2_age))) {
      errors.push('Applicant 2 age must be a whole number between 18 and 100.');
    }
    if (!HISTORY_VALUES.includes(body.applicant2_cover_history)) {
      errors.push('Applicant 2 hospital cover history is required for Couple or Family cover.');
    }
  }

  if (!HOSPITAL_LEVELS.includes(body.hospital_cover)) {
    errors.push('Hospital cover must be one of: ' + HOSPITAL_LEVELS.join(', ') + '.');
  }
  if (!EXTRAS_LEVELS.includes(body.extras_cover)) {
    errors.push('Extras cover must be one of: ' + EXTRAS_LEVELS.join(', ') + '.');
  }

  if (!PAYMENT_FREQUENCIES.includes(body.payment_frequency)) {
    errors.push('Payment frequency must be Monthly or Yearly.');
  }

  const discount = Number(body.annual_discount);
  if (body.payment_frequency === 'Yearly') {
    if (Number.isNaN(discount) || discount < 0 || discount > 10) {
      errors.push('Annual discount must be between 0% and 10%.');
    }
  }

  return { valid: errors.length === 0, errors };
}

/**
 * Normalizes a validated payload into the exact shape stored in the DB
 * (e.g. sets applicant2 fields to null for Single cover).
 */
function normalizeQuoteInput(body) {
  const needsApplicant2 = body.cover_type === 'Couple' || body.cover_type === 'Family';
  return {
    customer_name: String(body.customer_name).trim(),
    cover_type: body.cover_type,
    applicant1_age: Number(body.applicant1_age),
    applicant1_cover_history: body.applicant1_cover_history,
    applicant2_age: needsApplicant2 ? Number(body.applicant2_age) : null,
    applicant2_cover_history: needsApplicant2 ? body.applicant2_cover_history : null,
    hospital_cover: body.hospital_cover,
    extras_cover: body.extras_cover,
    payment_frequency: body.payment_frequency,
    annual_discount: body.payment_frequency === 'Yearly' ? Number(body.annual_discount) || 0 : 0,
    notes: body.notes ? String(body.notes) : null,
  };
}

module.exports = {
  HOSPITAL_LEVELS,
  EXTRAS_LEVELS,
  COVER_TYPES,
  HISTORY_VALUES,
  PAYMENT_FREQUENCIES,
  validateQuoteInput,
  normalizeQuoteInput,
};
