export interface DealScoreResult {
  score: number; // 0 - 100
  ratingText: "Exceptional Deal" | "Great Price" | "Fair Market Value" | "Above Market";
  badgeClass: string;
  marketDeltaPercentage: number; // e.g. -8.5 means 8.5% below market value
  estimatedMarketPrice: number;
  pros: string[];
  warnings: string[];
  recommendation: string;
}

export function calculateDealScore(params: {
  price?: number;
  marketPrice?: number;
  mileage?: number;
  year?: number;
  conditionClass?: string;
  serviceHistory?: string;
  owners?: number;
  inspectionScore?: number; // 0 - 100
} = {}): DealScoreResult {
  const { 
    price = 0, 
    marketPrice = 1, 
    mileage = 0, 
    year = new Date().getFullYear(), 
    conditionClass = "Silver", 
    serviceHistory = "Partial", 
    owners = 1, 
    inspectionScore = 50 
  } = params || {};

  // Price factor (40% weight)
  const priceDelta = ((marketPrice - price) / marketPrice) * 100;
  let priceScore = 70 + priceDelta * 1.5;
  priceScore = Math.min(100, Math.max(30, priceScore));

  // Condition class bonus (20% weight)
  const conditionBonus = conditionClass === "Platinum" ? 95 : conditionClass === "Gold" ? 82 : 70;

  // Inspection Score (20% weight)
  const safeInspection = Math.min(100, Math.max(40, inspectionScore));

  // Mileage & History (20% weight)
  const currentYear = 2026;
  const age = Math.max(1, currentYear - year);
  const avgMileagePerYear = mileage / age;
  let mileageScore = avgMileagePerYear < 15000 ? 90 : avgMileagePerYear < 25000 ? 80 : 65;
  if (serviceHistory === "Full Dealership") mileageScore += 5;
  if (owners === 1) mileageScore += 5;
  mileageScore = Math.min(100, Math.max(30, mileageScore));

  const totalScore = Math.round(
    priceScore * 0.4 + conditionBonus * 0.2 + safeInspection * 0.2 + mileageScore * 0.2
  );

  let ratingText: DealScoreResult["ratingText"] = "Fair Market Value";
  if (totalScore >= 90) ratingText = "Exceptional Deal";
  else if (totalScore >= 80) ratingText = "Great Price";
  else if (totalScore < 65) ratingText = "Above Market";

  const pros: string[] = [];
  const warnings: string[] = [];

  if (priceDelta > 5) pros.push(`Priced ${priceDelta.toFixed(1)}% below current Namibian market average`);
  if (conditionClass === "Platinum") pros.push("Revio Platinum Certified - Zero body accident history & flawless mechanical report");
  if (serviceHistory === "Full Dealership") pros.push("100% verified dealer service logbook");
  if (owners === 1) pros.push("Single owner vehicle from new");

  if (mileage > 120000) warnings.push("High cumulative mileage - recommended pre-purchase gearbox check");
  if (priceDelta < -5) warnings.push(`Priced ${Math.abs(priceDelta).toFixed(1)}% higher than estimated market value`);
  if (serviceHistory === "Partial") warnings.push("Partial service records - verify physical inspection notes");

  let recommendation = "Highly recommended purchase with Revio Certification.";
  if (totalScore >= 88) recommendation = "Instant Buy Candidate: Outstanding value, verified condition, and low ownership risk.";
  else if (totalScore >= 75) recommendation = "Solid Buy: Fairly priced with good mechanical backing. Review inspection points.";
  else recommendation = "Proceed with inspection: Price is elevated or requires minor mechanical maintenance.";

  return {
    score: Math.min(99, Math.max(50, totalScore)),
    ratingText,
    badgeClass: conditionClass,
    marketDeltaPercentage: Math.round(priceDelta * 10) / 10,
    estimatedMarketPrice: marketPrice,
    pros,
    warnings,
    recommendation,
  };
}
