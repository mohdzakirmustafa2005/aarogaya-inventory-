/**
 * Calculates GST amount and total amount from a base amount and GST percentage.
 * @param baseAmount - The base amount before tax.
 * @param gstPercent - The GST percentage to apply.
 * @returns An object containing the calculated gstAmount and totalAmount.
 */
export const calculateGst = (baseAmount: number, gstPercent: number): { gstAmount: number; totalAmount: number } => {
  const gstAmount = baseAmount * (gstPercent / 100);
  const totalAmount = baseAmount + gstAmount;
  return { gstAmount, totalAmount };
};
