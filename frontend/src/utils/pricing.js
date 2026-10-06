export function getDiscountPercent(price, discountPrice) {
  const original = Number(price);
  const discounted = Number(discountPrice);
  if (!Number.isFinite(original) || !Number.isFinite(discounted) || original <= 0 || discounted >= original) return 0;
  return Math.round(((original - discounted) / original) * 100);
}
