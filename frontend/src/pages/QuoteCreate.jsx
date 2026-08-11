import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import QuoteForm from '../components/QuoteForm.jsx';
import { api } from '../api.js';
import { emptyQuote, validateQuote } from '../constants.js';

export default function QuoteCreate() {
  const [value, setValue] = useState(emptyQuote);
  const [errors, setErrors] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    const clientErrors = validateQuote(value);
    if (clientErrors.length > 0) {
      setErrors(clientErrors);
      window.scrollTo(0, 0);
      return;
    }

    setSubmitting(true);
    try {
      const created = await api.create(value);
      navigate(`/quotes/${created.id}`);
    } catch (err) {
      setErrors(err.errors && err.errors.length ? err.errors : [err.message]);
      window.scrollTo(0, 0);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="page">
      <h1>New quote</h1>
      <form onSubmit={handleSubmit}>
        <QuoteForm value={value} onChange={setValue} errors={errors} />
        <div className="form-actions">
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? 'Calculating…' : 'Create quote'}
          </button>
        </div>
      </form>
    </div>
  );
}
