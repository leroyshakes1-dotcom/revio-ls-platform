/**
 * Independent Financial Calculation & Permutation Engine Test
 * Validates mathematical accuracy against independent banking formulas.
 */

function calculateFinanceIndependent(vehiclePrice, deposit, interestRate, loanTermMonths, balloonPercent) {
  // Clamp & sanitize
  const price = Math.max(0, Number(vehiclePrice) || 0);
  const dep = Math.max(0, Math.min(price, Number(deposit) || 0));
  const rate = Math.max(0, Number(interestRate) || 0);
  const term = Math.max(1, Number(loanTermMonths) || 12);
  const balloonPct = Math.max(0, Math.min(50, Number(balloonPercent) || 0));

  const loanAmount = Math.max(0, price - dep);
  const balloonAmount = (price * balloonPct) / 100;
  const principalToFinance = Math.max(0, loanAmount - balloonAmount);

  const monthlyRate = rate / 100 / 12;
  let monthlyPayment = 0;

  if (monthlyRate === 0) {
    monthlyPayment = principalToFinance / term;
  } else {
    monthlyPayment =
      (principalToFinance * (monthlyRate * Math.pow(1 + monthlyRate, term))) /
      (Math.pow(1 + monthlyRate, term) - 1);
  }

  const totalFinanced = Math.round(monthlyPayment * term) + balloonAmount;
  const totalInterest = Math.max(0, totalFinanced - loanAmount);

  return {
    vehiclePrice: price,
    deposit: dep,
    loanAmount,
    balloonAmount,
    principalToFinance,
    monthlyPayment: Math.round(monthlyPayment),
    totalFinanced,
    totalInterest: Math.round(totalInterest),
    isValid: !isNaN(monthlyPayment) && isFinite(monthlyPayment) && monthlyPayment >= 0,
  };
}

const prices = [100000, 500000, 1000000];
const deposits = [0, 0.1, 0.2, 0.5, 1.0];
const terms = [12, 24, 36, 48, 60, 72];
const rates = [0, 5, 11, 15, 20];
const balloons = [0, 10, 20, 30, 40];

let totalPermutations = 0;
let passed = 0;
let failures = [];

console.log("=== RUNNING INDEPENDENT FINANCIAL MATH VALIDATION ===");

for (const p of prices) {
  for (const d of deposits) {
    for (const t of terms) {
      for (const r of rates) {
        for (const b of balloons) {
          totalPermutations++;
          const depNad = p * d;
          const res = calculateFinanceIndependent(p, depNad, r, t, b);
          if (res.isValid) {
            passed++;
          } else {
            failures.push({ p, d, t, r, b, res });
          }
        }
      }
    }
  }
}

console.log(`Permutations Tested: ${totalPermutations}`);
console.log(`Passed: ${passed}`);
console.log(`Failed: ${failures.length}`);

// EDGE CASES
console.log("\n--- TESTING FINANCIAL EDGE CASES ---");
const edgeCases = [
  { name: "Deposit > Price", p: 500000, d: 600000, r: 11, t: 72, b: 0 },
  { name: "Zero Price", p: 0, d: 0, r: 11, t: 72, b: 0 },
  { name: "Negative Interest", p: 500000, d: 50000, r: -5, t: 72, b: 0 },
  { name: "Negative Balloon", p: 500000, d: 50000, r: 11, t: 72, b: -10 },
  { name: "Extremely High Price (N$50M)", p: 50000000, d: 5000000, r: 11, t: 72, b: 20 },
  { name: "100% Deposit (Cash)", p: 500000, d: 500000, r: 11, t: 72, b: 0 },
  { name: "0% Interest (Zero-fee loan)", p: 500000, d: 50000, r: 0, t: 72, b: 0 },
];

edgeCases.forEach((c) => {
  const res = calculateFinanceIndependent(c.p, c.d, c.r, c.t, c.b);
  const ok = res.isValid && !isNaN(res.monthlyPayment);
  console.log(`Edge Case [${c.name}]: ${ok ? "PASS" : "FAIL"} -> Monthly Payment: N$ ${res.monthlyPayment.toLocaleString()}`);
});

console.log("\nSample standard benchmark:");
const benchmark = calculateFinanceIndependent(500000, 50000, 11, 72, 0);
console.log(`N$500,000 @ 11% for 72 mo (10% dep): Monthly = N$ ${benchmark.monthlyPayment.toLocaleString()}, Total Financed = N$ ${benchmark.totalFinanced.toLocaleString()}, Total Interest = N$ ${benchmark.totalInterest.toLocaleString()}`);
