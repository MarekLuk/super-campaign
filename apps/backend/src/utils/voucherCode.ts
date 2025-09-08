// With only 6 size suffix it's not possible to guarantee
// global uniqueness. base-62^6 = approx 57mil
// But this should be unique enough

const letters =
  "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";

export function generateVoucherCode(prefix: string): string {
  let suffix = "";
  for (let i = 0; i < 6; i++) {
    suffix += letters.charAt(Math.floor(Math.random() * letters.length));
  }
  return `${prefix}-${suffix}`;
}
