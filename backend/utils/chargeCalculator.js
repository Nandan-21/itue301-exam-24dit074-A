/**
 * Calculates parcel shipping charge on the server.
 * Rule: charge = 50 + 20 * weightKg; multiply by 1.5 for express; round to nearest rupee.
 */
const calculateParcelCharge = (weightKg, serviceType = 'standard') => {
  const baseCharge = 50 + 20 * Number(weightKg);
  const finalCharge = serviceType === 'express' ? baseCharge * 1.5 : baseCharge;
  return Math.round(finalCharge);
};

module.exports = { calculateParcelCharge };
