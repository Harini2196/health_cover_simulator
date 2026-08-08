import React from 'react';
import {
  COVER_TYPES,
  HISTORY_VALUES,
  HOSPITAL_LEVELS,
  EXTRAS_LEVELS,
  PAYMENT_FREQUENCIES,
} from '../constants.js';

/**
 * Controlled form for creating/editing a quote.
 * Applicant 2 fields render only when cover_type is Couple or Family.
 */
export default function QuoteForm({ value, onChange, errors = [] }) {
  const needsApplicant2 = value.cover_type === 'Couple' || value.cover_type === 'Family';

  function set(field, val) {
    onChange({ ...value, [field]: val });
  }

  return (
    <div className="form">
      {errors.length > 0 && (
        <div className="alert alert-error" role="alert">
          <strong>Please fix the following:</strong>
          <ul>
            {errors.map((e, i) => (
              <li key={i}>{e}</li>
            ))}
          </ul>
        </div>
      )}

      <fieldset>
        <legend>Customer</legend>

        <label htmlFor="customer_name">
          Customer name <span className="req">*</span>
        </label>
        <input
          id="customer_name"
          type="text"
          value={value.customer_name}
          onChange={(e) => set('customer_name', e.target.value)}
          placeholder="e.g. Chris Harris"
        />

        <label htmlFor="cover_type">
          Cover type <span className="req">*</span>
        </label>
        <select
          id="cover_type"
          value={value.cover_type}
          onChange={(e) => set('cover_type', e.target.value)}
        >
          {COVER_TYPES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </fieldset>

      <fieldset>
        <legend>Applicant 1</legend>

        <label htmlFor="applicant1_age">
          Age <span className="req">*</span>
        </label>
        <input
          id="applicant1_age"
          type="number"
          min="18"
          max="100"
          value={value.applicant1_age}
          onChange={(e) => set('applicant1_age', e.target.value)}
          placeholder="18–100"
        />

        <label htmlFor="applicant1_cover_history">
          Prior hospital cover? <span className="req">*</span>
        </label>
        <select
          id="applicant1_cover_history"
          value={value.applicant1_cover_history}
          onChange={(e) => set('applicant1_cover_history', e.target.value)}
        >
          {HISTORY_VALUES.map((h) => (
            <option key={h} value={h}>
              {h}
            </option>
          ))}
        </select>
      </fieldset>

      {needsApplicant2 && (
        <fieldset>
          <legend>Applicant 2</legend>

          <label htmlFor="applicant2_age">
            Age <span className="req">*</span>
          </label>
          <input
            id="applicant2_age"
            type="number"
            min="18"
            max="100"
            value={value.applicant2_age}
            onChange={(e) => set('applicant2_age', e.target.value)}
            placeholder="18–100"
          />

          <label htmlFor="applicant2_cover_history">
            Prior hospital cover? <span className="req">*</span>
          </label>
          <select
            id="applicant2_cover_history"
            value={value.applicant2_cover_history}
            onChange={(e) => set('applicant2_cover_history', e.target.value)}
          >
            {HISTORY_VALUES.map((h) => (
              <option key={h} value={h}>
                {h}
              </option>
            ))}
          </select>
        </fieldset>
      )}

      {value.cover_type === 'Family' && (
        <p className="hint">
          Family cover automatically adds a $30/month upgrade fee. Children's ages are not required.
        </p>
      )}

      <fieldset>
        <legend>Cover levels</legend>

        <label htmlFor="hospital_cover">
          Hospital cover <span className="req">*</span>
        </label>
        <select
          id="hospital_cover"
          value={value.hospital_cover}
          onChange={(e) => set('hospital_cover', e.target.value)}
        >
          {HOSPITAL_LEVELS.map((h) => (
            <option key={h} value={h}>
              {h}
            </option>
          ))}
        </select>

        <label htmlFor="extras_cover">
          Extras cover <span className="req">*</span>
        </label>
        <select
          id="extras_cover"
          value={value.extras_cover}
          onChange={(e) => set('extras_cover', e.target.value)}
        >
          {EXTRAS_LEVELS.map((e) => (
            <option key={e} value={e}>
              {e}
            </option>
          ))}
        </select>
      </fieldset>

      <fieldset>
        <legend>Payment</legend>

        <label htmlFor="payment_frequency">
          Payment frequency <span className="req">*</span>
        </label>
        <select
          id="payment_frequency"
          value={value.payment_frequency}
          onChange={(e) => set('payment_frequency', e.target.value)}
        >
          {PAYMENT_FREQUENCIES.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>

        {value.payment_frequency === 'Yearly' && (
          <>
            <label htmlFor="annual_discount">
              Annual-payment discount (%) <span className="req">*</span>
            </label>
            <input
              id="annual_discount"
              type="number"
              min="0"
              max="10"
              step="0.5"
              value={value.annual_discount}
              onChange={(e) => set('annual_discount', e.target.value)}
              placeholder="0–10"
            />
          </>
        )}
      </fieldset>

      <fieldset>
        <legend>Notes</legend>
        <label htmlFor="notes">Notes (optional)</label>
        <textarea
          id="notes"
          rows={3}
          value={value.notes || ''}
          onChange={(e) => set('notes', e.target.value)}
          placeholder="Anything else worth recording about this quote..."
        />
      </fieldset>
    </div>
  );
}
