import React, { useState, useMemo } from "react";
import {
  TrendingUp,
  Percent,
  Sliders,
  CheckCircle,
  AlertTriangle,
  ArrowRight,
  ShieldCheck,
  Zap
} from "lucide-react";
import { PrimaryButton, SecondaryButton, StatusBadge } from "./ui/DesignSystem";

interface TradeCreditMatrixViewProps {
  initialAmount?: number;
  initialDays?: number;
  onNavigateToNegotiation?: (buyerId?: string, terms?: string) => void;
}

export const TradeCreditMatrixView: React.FC<TradeCreditMatrixViewProps> = ({
  initialAmount = 500000,
  initialDays = 60,
  onNavigateToNegotiation,
}) => {
  const [amount, setAmount] = useState<number>(initialAmount);
  const [currentDays, setCurrentDays] = useState<number>(initialDays);
  const [targetDays, setTargetDays] = useState<number>(30);
  const [discountRate, setDiscountRate] = useState<number>(2.0);
  const [discountDays, setDiscountDays] = useState<number>(10);
  const [borrowingRate, setBorrowingRate] = useState<number>(13.0);

  const calc = useMemo(() => {
    const effectiveNetDays = Math.max(1, currentDays - discountDays);
    const discountFactor = discountRate / (100 - discountRate);
    const timeFactor = 365 / effectiveNetDays;
    const apr = Number((discountFactor * timeFactor * 100).toFixed(1));
    const isAprHigher = apr > borrowingRate;

    const daysReduced = Math.max(0, currentDays - targetDays);
    const interestSaved = Number(((amount * (borrowingRate / 100) * daysReduced) / 365).toFixed(0));
    const discountCost = Number((amount * (discountRate / 100)).toFixed(0));
    const netImpact = interestSaved - discountCost;
    const equilibriumDiscount = Number(((borrowingRate * daysReduced) / 365).toFixed(2));

    return {
      apr,
      isAprHigher,
      interestSaved,
      discountCost,
      netImpact,
      equilibriumDiscount,
    };
  }, [amount, currentDays, targetDays, discountRate, discountDays, borrowingRate]);

  const sensitivityOptions = [
    { rate: 1.0, days: 10, label: "1/10 Net 30" },
    { rate: 1.5, days: 15, label: "1.5/15 Net 30" },
    { rate: 2.0, days: 10, label: "2/10 Net 30" },
    { rate: 2.0, days: 15, label: "2/15 Net 45" },
    { rate: 3.0, days: 10, label: "3/10 Net 60" },
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-16">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1a1c1a] tracking-tight">
            Trade Credit & Early Pay Calculator
          </h1>
          <p className="text-xs sm:text-sm text-[#6B665F] mt-1">
            Evaluate prompt payment discounts against your cost of capital to avoid margin dilution.
          </p>
        </div>

        <PrimaryButton
          onClick={() => onNavigateToNegotiation && onNavigateToNegotiation(undefined, `${discountRate}% in ${discountDays} days`)}
          icon={ArrowRight}
          iconPosition="right"
          className="self-start sm:self-auto"
        >
          Draft Discount Offer
        </PrimaryButton>
      </div>

      {/* 3 Top Result Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-6 rounded-2xl bg-white border border-[#E5E1D8] space-y-1">
          <span className="text-xs font-bold tracking-wider uppercase text-[#6B665F]">
            Annualized Cost (APR)
          </span>
          <div className={`text-3xl sm:text-4xl font-extrabold ${calc.isAprHigher ? "text-[#B53D3D]" : "text-[#1a1c1a]"}`}>
            {calc.apr}%
          </div>
          <p className="text-xs text-[#6B665F] pt-1">
            vs {borrowingRate}% Bank Loan APR
          </p>
        </div>

        <div className="p-6 rounded-2xl bg-white border border-[#E5E1D8] space-y-1">
          <span className="text-xs font-bold tracking-wider uppercase text-[#6B665F]">
            Net Working Capital Impact
          </span>
          <div className={`text-3xl sm:text-4xl font-extrabold ${calc.netImpact >= 0 ? "text-[#2d5738]" : "text-[#B53D3D]"}`}>
            {calc.netImpact >= 0 ? `+₹${calc.netImpact.toLocaleString()}` : `-₹${Math.abs(calc.netImpact).toLocaleString()}`}
          </div>
          <p className="text-xs text-[#6B665F] pt-1">Interest saved minus discount cost</p>
        </div>

        <div className="p-6 rounded-2xl bg-white border border-[#E5E1D8] space-y-1">
          <span className="text-xs font-bold tracking-wider uppercase text-[#6B665F]">
            Break-Even Discount Rate
          </span>
          <div className="text-3xl sm:text-4xl font-extrabold text-[#84340e]">
            {calc.equilibriumDiscount}%
          </div>
          <p className="text-xs text-[#6B665F] pt-1">Max discount before margin loss</p>
        </div>
      </div>

      {/* 2-Column Grid: Sliders on Left, Sensitivity Matrix on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Sliders (7 Cols) */}
        <div className="lg:col-span-7 p-6 rounded-2xl bg-white border border-[#E5E1D8] space-y-5">
          <div className="flex items-center gap-2">
            <Sliders className="w-4 h-4 text-[#84340e]" />
            <h3 className="text-sm font-bold text-[#1a1c1a]">Simulation Controls</h3>
          </div>

          <div className="space-y-4 pt-1">
            {/* Amount */}
            <div>
              <div className="flex items-center justify-between text-xs font-bold text-[#1a1c1a] mb-1.5">
                <label htmlFor="credit-amount">Invoice / Annual Amount</label>
                <span className="text-[#84340e]">₹{amount.toLocaleString()}</span>
              </div>
              <input
                id="credit-amount"
                type="range"
                min="50000"
                max="2000000"
                step="25000"
                value={amount}
                onChange={(e) => setAmount(Number(e.target.value))}
                className="w-full accent-[#84340e] cursor-pointer"
              />
            </div>

            {/* Current Days vs Target Days */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="flex items-center justify-between text-xs font-bold text-[#1a1c1a] mb-1.5">
                  <label htmlFor="credit-current-days">Current Days</label>
                  <span>{currentDays}d</span>
                </div>
                <input
                  id="credit-current-days"
                  type="range"
                  min="30"
                  max="120"
                  step="5"
                  value={currentDays}
                  onChange={(e) => setCurrentDays(Number(e.target.value))}
                  className="w-full accent-[#84340e] cursor-pointer"
                />
              </div>

              <div>
                <div className="flex items-center justify-between text-xs font-bold text-[#1a1c1a] mb-1.5">
                  <label htmlFor="credit-target-days">Target Days</label>
                  <span>{targetDays}d</span>
                </div>
                <input
                  id="credit-target-days"
                  type="range"
                  min="15"
                  max="90"
                  step="5"
                  value={targetDays}
                  onChange={(e) => setTargetDays(Number(e.target.value))}
                  className="w-full accent-[#84340e] cursor-pointer"
                />
              </div>
            </div>

            {/* Discount Rate & Discount Days */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="flex items-center justify-between text-xs font-bold text-[#1a1c1a] mb-1.5">
                  <label htmlFor="credit-discount-rate">Offered Discount %</label>
                  <span className="text-[#84340e]">{discountRate}%</span>
                </div>
                <input
                  id="credit-discount-rate"
                  type="range"
                  min="0.5"
                  max="5.0"
                  step="0.1"
                  value={discountRate}
                  onChange={(e) => setDiscountRate(Number(e.target.value))}
                  className="w-full accent-[#84340e] cursor-pointer"
                />
              </div>

              <div>
                <div className="flex items-center justify-between text-xs font-bold text-[#1a1c1a] mb-1.5">
                  <label htmlFor="credit-discount-days">Paid Within</label>
                  <span>{discountDays} days</span>
                </div>
                <input
                  id="credit-discount-days"
                  type="range"
                  min="5"
                  max="30"
                  step="1"
                  value={discountDays}
                  onChange={(e) => setDiscountDays(Number(e.target.value))}
                  className="w-full accent-[#84340e] cursor-pointer"
                />
              </div>
            </div>

            {/* Safeguard Feedback Card */}
            <div
              className={`p-4 rounded-xl border flex items-start gap-3 mt-4 ${
                calc.isAprHigher
                  ? "bg-[#ffeceb] border-[#f5b8b6] text-[#B53D3D]"
                  : "bg-[#edf7ee] border-[#c7e9ce] text-[#2d5738]"
              }`}
            >
              {calc.isAprHigher ? (
                <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
              ) : (
                <CheckCircle className="w-5 h-5 shrink-0 mt-0.5" />
              )}
              <div className="space-y-0.5 text-xs">
                <span className="font-bold block">
                  {calc.isAprHigher
                    ? "Warning: Expensive Trade Credit (APR > Debt Rate)"
                    : "Accretive Early Payment Terms"}
                </span>
                <p className="leading-relaxed opacity-90">
                  {calc.isAprHigher
                    ? `Giving a ${discountRate}% discount equates to ${calc.apr}% annualized APR, exceeding your ${borrowingRate}% borrowing rate. Better to maintain Net 45 or request advance payments.`
                    : `The ${discountRate}% discount (${calc.apr}% APR) is financially sound compared to carrying receivables at ${borrowingRate}% cost of capital.`}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Sensitivity Matrix Table (5 Cols) */}
        <div className="lg:col-span-5 p-6 rounded-2xl bg-white border border-[#E5E1D8] space-y-4">
          <div>
            <h3 className="text-sm font-bold text-[#1a1c1a]">Standard Market Structures</h3>
            <p className="text-xs text-[#6B665F]">Compare standard terms for ₹{amount.toLocaleString()}</p>
          </div>

          <div className="space-y-2 pt-2">
            {sensitivityOptions.map((opt, i) => {
              const eff = Math.max(1, currentDays - opt.days);
              const optApr = Number(((opt.rate / (100 - opt.rate)) * (365 / eff) * 100).toFixed(1));
              const isFeasible = optApr <= borrowingRate;

              return (
                <div
                  key={i}
                  onClick={() => {
                    setDiscountRate(opt.rate);
                    setDiscountDays(opt.days);
                  }}
                  className="p-3 rounded-xl border border-[#E5E1D8] hover:border-[#84340e] cursor-pointer flex items-center justify-between transition-colors text-xs"
                >
                  <div>
                    <span className="font-bold text-[#1a1c1a] block">{opt.label}</span>
                    <span className="text-[11px] text-[#6B665F]">
                      Cost: ₹{((amount * opt.rate) / 100).toLocaleString()}
                    </span>
                  </div>

                  <div className="text-right">
                    <span className={`font-extrabold ${isFeasible ? "text-[#2d5738]" : "text-[#B53D3D]"}`}>
                      {optApr}% APR
                    </span>
                    <span className="block text-[10px] text-[#6B665F]">
                      {isFeasible ? "Profitable" : "Costly"}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
