export const AVERAGE_AH_DISCOUNT = 0.3863;

export function ahValuation(aPrice: number, hPrice: number, cnyHkd: number) {
  if (![aPrice, hPrice, cnyHkd].every(v => Number.isFinite(v) && v > 0)) return null;
  const aPriceHkd = aPrice * cnyHkd;
  const referenceHkd = aPriceHkd * (1 - AVERAGE_AH_DISCOUNT);
  return {
    aPriceHkd,
    referenceHkd,
    currentDiscountPct: (1 - hPrice / aPriceHkd) * 100,
    discountToReferencePct: (1 - hPrice / referenceHkd) * 100,
    gapHkd: referenceHkd - hPrice,
  };
}
