// constants.js
// Mirrors backend/utils/calc.js and validation.js so the frontend form
// options and client-side validation stay in sync with the server.

export const COVER_TYPES = ['Single', 'Couple', 'Family'];
export const HISTORY_VALUES = ['Yes', 'No', 'Not sure'];
export const HOSPITAL_LEVELS = ['None', 'Basic', 'Bronze', 'Silver', 'Gold'];
export const EXTRAS_LEVELS = ['None', 'Basic', 'Standard', 'Premium'];
export const PAYMENT_FREQUENCIES = ['Monthly', 'Yearly'];

export const HOSPITAL_PRICES = { None: 0, Basic: 90, Bronze: 120, Silver: 160, Gold: 220 };
export const EXTRAS_PRICES = { None: 0, Basic: 25, Standard: 45, Premium: 70 };

export const emptyQuote = {
  customer_name: '',
  cover_type: 'Single',
  applicant1_age: '',
  applicant1_cover_history: 'Yes',
  applicant2_age: '',
  applicant2_cover_history: 'Yes',
  hospital_cover: 'Silver',
  extras_cover: 'Standard',
  payment_frequency: 'Monthly',
  annual_discount: 0,
  notes: '',
};

/**
 * Client-side validation mirroring the backend rules. Runs before submit so
 * the user gets instant feedback; the backend re-validates independently.
 */
export function validateQuote(q) {
  const errors = [];

  if (!q.customer_name || !q.customer_name.trim()) errors.push('Customer name is required.');
  if (!COVER_TYPES.includes(q.cover_type)) errors.push('Please select a cover type.');

  const age1 = Number(q.applicant1_age);
  if (q.applicant1_age === '' || Number.isNaN(age1) || age1 < 18 || age1 > 100) {
    errors.push('Applicant 1 age must be between 18 and 100.');
  }
  if (!HISTORY_VALUES.includes(q.applicant1_cover_history)) {
    errors.push('Applicant 1 hospital cover history is required.');
  }

  const needsApplicant2 = q.cover_type === 'Couple' || q.cover_type === 'Family';
  if (needsApplicant2) {
    const age2 = Number(q.applicant2_age);
    if (q.applicant2_age === '' || Number.isNaN(age2) || age2 < 18 || age2 > 100) {
      errors.push('Applicant 2 age is required (18–100) for Couple or Family cover.');
    }
    if (!HISTORY_VALUES.includes(q.applicant2_cover_history)) {
      errors.push('Applicant 2 hospital cover history is required for Couple or Family cover.');
    }
  }

  if (!HOSPITAL_LEVELS.includes(q.hospital_cover)) errors.push('Please select a hospital cover level.');
  if (!EXTRAS_LEVELS.includes(q.extras_cover)) errors.push('Please select an extras cover level.');
  if (!PAYMENT_FREQUENCIES.includes(q.payment_frequency)) errors.push('Please select a payment frequency.');

  if (q.payment_frequency === 'Yearly') {
    const d = Number(q.annual_discount);
    if (Number.isNaN(d) || d < 0 || d > 10) errors.push('Annual discount must be between 0% and 10%.');
  }

  return errors;
}
