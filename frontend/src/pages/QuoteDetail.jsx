import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../api.js';
import Breakdown from '../components/Breakdown.jsx';

export default function QuoteDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [quote, setQuote] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get(id)
      .then(setQuote)
      .catch((e) => setError(e.message));
  }, [id]);

  async function handleDelete() {
    if (!window.confirm(`Delete the quote for "${quote.customer_name}"? This cannot be undone.`)) return;
    try {
      await api.remove(id);
      navigate('/quotes');
    } catch (e) {
      setError(e.message);
    }
  }

  if (error) {
    return (
      <div className="page">
        <div className="alert alert-error">{error}</div>
        <Link to="/quotes">Back to quotes</Link>
      </div>
    );
  }

  if (!quote) return <div className="page">Loading…</div>;

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <Link to="/quotes" className="back-link">
            ← Back to quotes
          </Link>
          <h1>{quote.customer_name}</h1>
          <p className="subtitle">
            {quote.cover_type} cover · {quote.payment_frequency} payment
          </p>
        </div>
        <div className="page-header-actions">
          <Link to={`/quotes/${id}/edit`} className="btn btn-secondary">
            Edit
          </Link>
          <button className="btn btn-danger" onClick={handleDelete}>
            Delete
          </button>
        </div>
      </div>

      <Breakdown quote={quote} />

      {quote.notes && (
        <div className="notes-block">
          <h3>Notes</h3>
          <p>{quote.notes}</p>
        </div>
      )}

      <p className="meta">Quote created {new Date(quote.created_at + 'Z').toLocaleString()}</p>
    </div>
  );
}
