import React from 'react';
import { Routes, Route, Link, Navigate } from 'react-router-dom';
import QuoteList from './pages/QuoteList.jsx';
import QuoteCreate from './pages/QuoteCreate.jsx';
import QuoteDetail from './pages/QuoteDetail.jsx';
import QuoteEdit from './pages/QuoteEdit.jsx';

export default function App() {
  return (
    <div className="app-shell">
      <header className="topbar">
        <Link to="/quotes" className="brand">
          <span className="brand-mark">+</span> HealthCoverSim
        </Link>
        <nav>
          <Link to="/quotes">Quotes</Link>
          <Link to="/quotes/new" className="btn btn-primary btn-small">
            + New quote
          </Link>
        </nav>
      </header>

      <main>
        <Routes>
          <Route path="/" element={<Navigate to="/quotes" replace />} />
          <Route path="/quotes" element={<QuoteList />} />
          <Route path="/quotes/new" element={<QuoteCreate />} />
          <Route path="/quotes/:id" element={<QuoteDetail />} />
          <Route path="/quotes/:id/edit" element={<QuoteEdit />} />
        </Routes>
      </main>

      <footer className="footer">
        <p>HealthCoverSim is a learning simulator only. It is not financial advice.</p>
      </footer>
    </div>
  );
}
