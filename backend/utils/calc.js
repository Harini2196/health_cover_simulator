// calc.js
// Pure calculation logic for HealthCoverSim.
// Kept isolated from Express so it's easy to unit-test and reason about.

const HOSPITAL_PRICES = {
  None: 0,
  Basic: 90,
  Bronze: 120,
  Silver: 160,
  Gold: 220,
};

const EXTRAS_PRICES = {
  None: 0,
  Basic: 25,
  Standard: 45,
  Premium: 70,
};

const LHC_STATEMENT =
  'Lifetime Health Cover loading applies only to hospital cover. It does not apply to extras cover.';

function adultCountFor(coverType) {
  if (coverType === 'Single') return 1;
  if (coverType === 'Couple' || coverType === 'Family') return 2;
  return 0;
}

/**
 * Work out one applicant's LHC loading (as a decimal, e.g. 0.2 = 20%).
 * Rules:
 *  - No LHC loading at all if hospital cover is 'None' (nothing to load).
 *  - History 'Yes'      -> 0% loading.
 *  - History 'Not sure' -> 0% loading, but flag a warning (quote may be inaccurate).
 *  - History 'No'       -> (age - 30) * 2%, only if age > 30. Otherwise 0%.
 */
function calcApplicantLoading({ age, history, hospitalCover, applicantLabel }) {
  const warnings = [];

  if (hospitalCover === 'None') {
    return { loadingPct: 0, warnings };
  }

  if (history === 'Yes') {
    return { loadingPct: 0, warnings };
  }

  if (history === 'Not sure') {
    warnings.push(
      `Applicant ${applicantLabel}: Cover history is unknown — LHC loading has not been applied. This quote may be inaccurate.`
    );
    return { loadingPct: 0, warnings };
  }

  // history === 'No'
  const loadingPct = age > 30 ? (age - 30) * 0.02 : 0;
  return { loadingPct, warnings };
}

/**
 * Calculate a full quote breakdown from raw input fields.
 * Input fields mirror the `quotes` table / API payload.
 */
function calculateQuote(input) {
  const {
    cover_type,
    applicant1_age,
    applicant1_cover_history,
    applicant2_age,
    applicant2_cover_history,
    hospital_cover,
    extras_cover,
    payment_frequency,
    annual_discount,
  } = input;

  const adultCount = adultCountFor(cover_type);
  const hospitalPrice = HOSPITAL_PRICES[hospital_cover];
  const extrasPrice = EXTRAS_PRICES[extras_cover];

  const applicants = [
    { label: 1, age: applicant1_age, history: applicant1_cover_history },
  ];
  if (adultCount === 2) {
    applicants.push({ label: 2, age: applicant2_age, history: applicant2_cover_history });
  }

  let hospitalTotal = 0;
  const applicantBreakdown = [];
  const warnings = [];

  for (const a of applicants) {
    const { loadingPct, warnings: w } = calcApplicantLoading({
      age: a.age,
      history: a.history,
      hospitalCover: hospital_cover,
      applicantLabel: a.label,
    });
    warnings.push(...w);

    const applicantHospitalCost = hospitalPrice * (1 + loadingPct);
    hospitalTotal += applicantHospitalCost;

    applicantBreakdown.push({
      applicant: a.label,
      age: a.age,
      coverHistory: a.history,
      lhcLoadingPct: Math.round(loadingPct * 10000) / 100, // e.g. 20 (%)
      hospitalCost: round2(applicantHospitalCost),
    });
  }

  const extrasTotal = extrasPrice * adultCount;
  const familyFee = cover_type === 'Family' ? 30 : 0;

  const monthlyPremium = hospitalTotal + extrasTotal + familyFee;
  const yearlyBeforeDiscount = monthlyPremium * 12;

  let yearlyAfterDiscount = null;
  if (payment_frequency === 'Yearly') {
    const discount = Number(annual_discount) || 0;
    yearlyAfterDiscount = yearlyBeforeDiscount * (1 - discount / 100);
  }

  return {
    adultCount,
    hospitalTierPrice: hospitalPrice,
    extrasTierPrice: extrasPrice,
    hospitalTotal: round2(hospitalTotal),
    extrasTotal: round2(extrasTotal),
    familyFee: round2(familyFee),
    monthlyPremium: round2(monthlyPremium),
    yearlyBeforeDiscount: round2(yearlyBeforeDiscount),
    yearlyAfterDiscount: yearlyAfterDiscount === null ? null : round2(yearlyAfterDiscount),
    applicantBreakdown,
    warnings,
    lhcStatement: LHC_STATEMENT,
  };
}

function round2(n) {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

module.exports = {
  HOSPITAL_PRICES,
  EXTRAS_PRICES,
  LHC_STATEMENT,
  adultCountFor,
  calculateQuote,
};
