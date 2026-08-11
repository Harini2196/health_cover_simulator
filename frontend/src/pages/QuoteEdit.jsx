import React, { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import QuoteForm from '../components/QuoteForm.jsx';
import { api } from '../api.js';
import { validateQuote } from '../constants.js';

export default function QuoteEdit() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [value, setValue] = useState(null);
  const [errors, setErrors] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    api
      .get(id)
      .then((q) =>
        setValue({
          customer_name: q.customer_name,
          cover_type: q.cover_type,
          applicant1_age: q.applicant1_age,
          applicant1_cover_history: q.applicant1_cover_history,
          applicant2_age: q.applicant2_age ?? '',
          applicant2_cover_history: q.applicant2_cover_history ?? 'Yes',
          hospital_cover: q.hospital_cover,
          extras_cover: q.extras_cover,
          payment_frequency: q.payment_frequency,
          annual_discount: q.annual_discount,
          notes: q.notes || '',
        })
      )
      .catch((e) => setLoadError(e.message));
  }, [id]);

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
      await api.update(id, value);
      navigate(`/quotes/${id}`);
    } catch (err) {
      setErrors(err.errors && err.errors.length ? err.errors : [err.message]);
      window.scrollTo(0, 0);
    } finally {
      setSubmitting(false);
    }
  }

  if (loadError) {
    return (
      <div className="page">
        <div className="alert alert-error">{loadError}</div>
        <Link to="/quotes">Back to quotes</Link>
      </div>
    );
  }

  if (!value) return <div className="page">Loading…</div>;

  return (
    <div className="page">
      <h1>Edit quote</h1>
      <form onSubmit={handleSubmit}>
        <QuoteForm value={value} onChange={setValue} errors={errors} />
        <div className="form-actions">
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? 'Saving…' : 'Save changes'}
          </button>
          <Link to={`/quotes/${id}`} className="btn btn-secondary">
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}
