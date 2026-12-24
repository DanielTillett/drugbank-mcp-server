// Keep the original half_life text for the reported precision and units.
export function parseHalfLifeToHours(text) {
  if (typeof text !== 'string') return null;
  const normalized = text
    .replace(/(\d),(?=\d{3}(?:\D|$))/g, '$1')
    .replace(/\bbetween\s+(\d+(?:\.\d+)?)\s+and\s+(\d+(?:\.\d+)?)/gi, '$1-$2')
    .replace(/\(\s*(±|\+\/-)\s*(\d+(?:\.\d+)?)\s*\)/g, '$1$2');

  // Alternative values or multiple reported durations have no single midpoint.
  if (/\d\s*(?:or|and|\/)\s*\d/i.test(normalized)) return null;
  const duration = /(?<![\d.,])(\d+(?:\.\d+)?)\s*(?:(±|\+\/-|[-–]|to)\s*(\d+(?:\.\d+)?)\s*)?(hours?|hrs?|h|minutes?|mins?|days?|d|weeks?|wks?|w)\b/gi;
  const match = duration.exec(normalized);
  if (!match || duration.test(normalized)) return null;

  const [, first, separator, second, unit] = match;
  const range = separator && !['±', '+/-'].includes(separator);
  const value = range ? (Number(first) + Number(second)) / 2 : Number(first);
  const factor = { h: 1, m: 1 / 60, d: 24, w: 168 }[unit[0].toLowerCase()];
  return value * factor;
}
