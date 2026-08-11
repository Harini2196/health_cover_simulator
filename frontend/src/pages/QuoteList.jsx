import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';

function money(n) {
  return `$${Number(n).toFixed(2)}`;
}

export default function QuoteList() {
  const [quotes, setQuotes] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    load();
  }, []);

  function load() {
    api
      .list()
      .then(setQuotes)
      .catch((e) => setError(e.message));
  }

  async function handleDelete(id, name) {
    if (!window.confirm(`Delete the quote for "${name}"? This cannot be undone.`)) return;
    try {
      await api.remove(id);
      load();
    } catch (e) {
      setError(e.message);
    }
  }

  return (
    <div className="page">
      <div className="page-header">
        <h1>Quotes</h1>
        <Link to="/quotes/new" className="btn btn-primary">
          + New quote
        </Link>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {quotes === null && !error && <p>Loading quotes…</p>}

      {quotes && quotes.length === 0 && (
        <div className="empty-state">
          <p>No quotes yet. Create your first quote to see an estimated premium.</p>
          <Link to="/quotes/new" className="btn btn-primary">
            Create a quote
          </Link>
        </div>
      )}

      {quotes && quotes.length > 0 && (
        <table className="quote-table">
          <thead>
            <tr>
              <th>Customer</th>
              <th>Cover type</th>
              <th>Hospital</th>
              <th>Extras</th>
              <th>Payment</th>
              <th>Monthly</th>
              <th>Yearly</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {quotes.map((q) => (
              <tr key={q.id}>
                <td>
                  <Link to={`/quotes/${q.id}`}>{q.customer_name}</Link>
                </td>
                <td>{q.cover_type}</td>
                <td>{q.hospital_cover}</td>
                <td>{q.extras_cover}</td>
                <td>{q.payment_frequency}</td>
                <td className="num">{money(q.breakdown.monthlyPremium)}</td>
                <td className="num">
                  {money(
                    q.payment_frequency === 'Yearly'
                      ? q.breakdown.yearlyAfterDiscount
                      : q.breakdown.yearlyBeforeDiscount
                  )}
                </td>
                <td className="row-actions">
                  <Link to={`/quotes/${q.id}`}>View</Link>
                  <Link to={`/quotes/${q.id}/edit`}>Edit</Link>
                  <button className="link-btn danger" onClick={() => handleDelete(q.id, q.customer_name)}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
