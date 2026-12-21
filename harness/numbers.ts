/** Round the binary value to even at exact ties. toFixed alone rounds ties away from zero. */
export function fixed(value: number, digits: number): string {
  const scaled = value * 2 ** (digits + 1);
  // A decimal halfway point must be an odd multiple of 1 / 2^(digits + 1).
  // Multiplying the numerator by 5^(digits + 1) preserves its residue modulo 4.
  if (Math.abs(scaled) % 4 === 1) {
    return (Math.trunc(value * 10 ** digits) / 10 ** digits).toFixed(digits);
  }
  return value.toFixed(digits);
}

export const round = (value: number, digits = 0) => Number(fixed(value, digits));
export const grouped = (value: number) => round(value).toLocaleString("en-US");
