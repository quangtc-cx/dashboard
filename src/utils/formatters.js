export function formatPercentDisplay(percentValue) {
  const numericValue = Number(percentValue) || 0;
  const rounded = Math.round(numericValue);

  if (Math.abs(numericValue - rounded) < 0.005) {
    return `${rounded}%`;
  }

  return `${numericValue.toFixed(2)}%`;
}

export function formatRatioAsPercent(ratio) {
  return formatPercentDisplay((Number(ratio) || 0) * 100);
}

export function formatCompactMoney(value) {
  const amount = Number(value || 0);

  if (amount >= 1_000_000_000) {
    return `${(amount / 1_000_000_000).toFixed(2)}B`;
  }

  return `${(amount / 1_000_000).toFixed(2)}M`;
}

export function formatSalaryK(value) {
  const amount = Number(value || 0);
  return `${(amount / 1000).toFixed(3)}k`;
}

export function formatDeltaPercent(value, digits = 1) {
  const numeric = Number(value || 0);
  return `${numeric >= 0 ? "+" : ""}${numeric.toFixed(digits)}%`;
}
