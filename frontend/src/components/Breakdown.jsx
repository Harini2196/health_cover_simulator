import React from 'react';

function money(n) {
  return `$${Number(n).toFixed(2)}`;
}

/**
 * The plain-English explanation sheet for a quote's calculated breakdown.
 * Shows monthly/yearly premiums, hospital/extras as separate line items,
 * each applicant's LHC loading, warnings, and the required LHC statement.
 */
export default function Breakdown({ quote }) {
  const b = quote.breakdown;
  const isYearly = quote.payment_frequency === 'Yearly';

  return (
    <div className="breakdown">
      <div className="breakdown-headline">
        <div className="headline-item">
          <span className="headline-label">Monthly premium</span>
          <span className="headline-value">{money(b.monthlyPremium)}</span>
        </div>
        <div className="headline-item">
          <span className="headline-label">Yearly premium (before discount)</span>
          <span className="headline-value">{money(b.yearlyBeforeDiscount)}</span>
        </div>
        {isYearly && (
          <div className="headline-item highlight">
            <span className="headline-label">
              Yearly premium after {Number(quote.annual_discount)}% discount
            </span>
            <span className="headline-value">{money(b.yearlyAfterDiscount)}</span>
          </div>
        )}
      </div>

      {!isYearly && (
        <p className="hint">
          This quote is paid monthly, so the annual-payment discount is not applied. The yearly
          figure above is shown before discount for comparison only.
        </p>
      )}

      <h3>Cost breakdown</h3>
      <table className="line-items">
        <tbody>
          <tr>
            <td>Hospital premium ({quote.hospital_cover}, {b.adultCount} adult{b.adultCount > 1 ? 's' : ''}, incl. LHC loading)</td>
            <td className="num">{money(b.hospitalTotal)}</td>
          </tr>
          <tr>
            <td>Extras premium ({quote.extras_cover}, {b.adultCount} adult{b.adultCount > 1 ? 's' : ''})</td>
            <td className="num">{money(b.extrasTotal)}</td>
          </tr>
          {quote.cover_type === 'Family' && (
            <tr>
              <td>Family upgrade fee</td>
              <td className="num">{money(b.familyFee)}</td>
            </tr>
          )}
          <tr className="total-row">
            <td>Monthly premium total</td>
            <td className="num">{money(b.monthlyPremium)}</td>
          </tr>
        </tbody>
      </table>

      <h3>Lifetime Health Cover (LHC) loading</h3>
      <p className="lhc-statement">{b.lhcStatement}</p>
      <table className="line-items">
        <thead>
          <tr>
            <th>Applicant</th>
            <th>Age</th>
            <th>Cover history</th>
            <th>LHC loading</th>
            <th>Hospital cost</th>
          </tr>
        </thead>
        <tbody>
          {b.applicantBreakdown.map((a) => (
            <tr key={a.applicant}>
              <td>Applicant {a.applicant}</td>
              <td>{a.age}</td>
              <td>{a.coverHistory}</td>
              <td>{a.lhcLoadingPct}%</td>
              <td className="num">{money(a.hospitalCost)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {b.warnings.length > 0 && (
        <div className="alert alert-warning">
          {b.warnings.map((w, i) => (
            <p key={i}>⚠️ {w}</p>
          ))}
        </div>
      )}

      <h3>How this quote was calculated</h3>
      <p className="explanation">
        Hospital cover and extras cover are priced separately, then added together. Each adult on the
        policy is charged the hospital tier's base price, adjusted by that individual's LHC loading —
        which only applies to hospital cover, never extras. Extras cover is charged per adult at the
        selected tier with no loading. {quote.cover_type === 'Family' && 'A flat $30/month family upgrade fee is added for Family cover. '}
        The monthly premium is the sum of these parts. The yearly premium before discount is simply the
        monthly premium × 12
        {isYearly
          ? `, and because this quote is paid yearly, a ${Number(quote.annual_discount)}% annual-payment discount is applied to that yearly total.`
          : '. Monthly payers do not receive the annual-payment discount.'}
      </p>
    </div>
  );
}
