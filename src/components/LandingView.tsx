import React from "react";

interface LandingViewProps {
  onEnterApp: () => void;
  onOpenLogin?: () => void;
}

export const LandingView: React.FC<LandingViewProps> = ({ onEnterApp, onOpenLogin }) => {
  return (
    <div className="min-h-screen bg-[#f6f0e8] text-[#3a302a] flex flex-col justify-between p-6 sm:p-12">
      {/* Top Nav */}
      <header className="max-w-6xl mx-auto w-full flex items-center justify-between py-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-[#c2652a] text-white flex items-center justify-center shadow-md shadow-[#c2652a]/25">
            <span className="material-symbols-outlined text-[24px]">payments</span>
          </div>
          <div>
            <span className="font-['EB_Garamond',serif] text-2xl font-bold tracking-tight text-[#3a302a] block leading-none">
              PayTerms AI
            </span>
            <span className="text-[10px] tracking-widest uppercase font-bold text-[#c2652a]">
              Working Capital Intelligence
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {onOpenLogin && (
            <button
              onClick={onOpenLogin}
              className="px-4 py-2.5 rounded-xl border border-[#d8d0c8] bg-white hover:bg-[#f6f0e8] text-[#3a302a] text-xs font-bold transition-all shadow-xs flex items-center gap-2 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[16px] text-[#c2652a]">lock</span>
              <span>Sign In / Personas</span>
            </button>
          )}

          <button
            onClick={onEnterApp}
            className="px-5 py-2.5 rounded-xl bg-[#3a302a] hover:bg-[#251e1a] text-white text-xs font-bold transition-all shadow-sm flex items-center gap-2 cursor-pointer"
          >
            <span>Launch Platform</span>
            <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
          </button>
        </div>
      </header>

      {/* Hero */}
      <main className="max-w-5xl mx-auto w-full my-auto py-12 space-y-8 text-center sm:text-left">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#fbe8d8] text-[#c2652a] text-xs font-bold">
          <span className="w-2 h-2 rounded-full bg-[#c2652a] animate-pulse"></span>
          <span>B2B Commercial Terms Negotiation Engine</span>
        </div>

        <h1 className="font-['EB_Garamond',serif] text-4xl sm:text-6xl lg:text-7xl font-bold tracking-tight text-[#3a302a] leading-[1.08]">
          Shift from Net 60 to <br className="hidden sm:inline" />
          <span className="text-[#c2652a] italic">Advance Cash Flow.</span>
        </h1>

        <p className="max-w-2xl text-base sm:text-lg text-[#605850] font-sans leading-relaxed">
          PayTerms AI analyzes enterprise buyer payment history, detects trapped working capital, and generates algorithmic leverage to win favorable payment terms without risking client relationships.
        </p>

        <div className="flex flex-wrap items-center gap-4 justify-center sm:justify-start pt-2">
          {onOpenLogin ? (
            <button
              onClick={onOpenLogin}
              className="px-8 py-4 rounded-2xl bg-[#c2652a] hover:bg-[#a8521d] text-white font-bold text-sm shadow-lg shadow-[#c2652a]/25 transition-all flex items-center gap-2 hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
            >
              <span className="material-symbols-outlined text-[20px]">vpn_key</span>
              <span>Sign In & Select Executive Persona</span>
            </button>
          ) : (
            <button
              onClick={onEnterApp}
              className="px-8 py-4 rounded-2xl bg-[#c2652a] hover:bg-[#a8521d] text-white font-bold text-sm shadow-lg shadow-[#c2652a]/25 transition-all flex items-center gap-2 hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
            >
              <span className="material-symbols-outlined text-[20px]">explore</span>
              <span>Open Executive Workspace</span>
            </button>
          )}

          <button
            onClick={onEnterApp}
            className="px-6 py-4 rounded-2xl border border-[#d8d0c8] bg-white hover:bg-[#f6f0e8] text-[#3a302a] font-bold text-sm shadow-xs transition-all flex items-center gap-2 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">play_circle</span>
            <span>Direct Demo Mode</span>
          </button>
        </div>

        {/* Feature Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-10 border-t border-[#d8d0c8]/60">
          <div className="p-6 rounded-3xl bg-white border border-[#d8d0c8]/70 shadow-xs space-y-2">
            <div className="w-10 h-10 rounded-xl bg-[#fbe8d8] text-[#c2652a] flex items-center justify-center">
              <span className="material-symbols-outlined text-[22px]">psychology</span>
            </div>
            <h3 className="font-['EB_Garamond',serif] text-xl font-bold text-[#3a302a]">
              AI Risk & Leverage Engine
            </h3>
            <p className="text-xs text-[#605850] leading-relaxed">
              Analyzes late-payment rates, quarterly AP patterns, and market liquidity to compute optimal contract terms.
            </p>
          </div>

          <div className="p-6 rounded-3xl bg-white border border-[#d8d0c8]/70 shadow-xs space-y-2">
            <div className="w-10 h-10 rounded-xl bg-[#fbe8d8] text-[#c2652a] flex items-center justify-center">
              <span className="material-symbols-outlined text-[22px]">chat_spark</span>
            </div>
            <h3 className="font-['EB_Garamond',serif] text-xl font-bold text-[#3a302a]">
              Negotiation Copilot
            </h3>
            <p className="text-xs text-[#605850] leading-relaxed">
              Synthesizes tailored emails across 5 tones, objection handling scripts, and 2/10 prompt discount proposals.
            </p>
          </div>

          <div className="p-6 rounded-3xl bg-white border border-[#d8d0c8]/70 shadow-xs space-y-2">
            <div className="w-10 h-10 rounded-xl bg-[#fbe8d8] text-[#c2652a] flex items-center justify-center">
              <span className="material-symbols-outlined text-[22px]">show_chart</span>
            </div>
            <h3 className="font-['EB_Garamond',serif] text-xl font-bold text-[#3a302a]">
              Cash Flow Simulator
            </h3>
            <p className="text-xs text-[#605850] leading-relaxed">
              Quantifies trapped liquidity and models immediate cash recovery across 30D, 90D, and 1Y horizons.
            </p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="max-w-6xl mx-auto w-full flex flex-col sm:flex-row items-center justify-between text-xs text-[#78706a] py-4 border-t border-[#d8d0c8]/50">
        <div>© {new Date().getFullYear()} PayTerms AI Inc. All rights reserved.</div>
        <div className="flex items-center gap-4 mt-2 sm:mt-0">
          <span>SOC2 Type II Certified</span>
          <span>•</span>
          <span>Zero Data Retention</span>
          <span>•</span>
          <span>Enterprise Grade</span>
        </div>
      </footer>
    </div>
  );
};
