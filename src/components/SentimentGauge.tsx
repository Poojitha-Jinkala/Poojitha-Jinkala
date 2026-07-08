import { motion } from "motion/react";

interface SentimentGaugeProps {
  score: number; // -1.0 to 1.0
  distribution: {
    positive: number;
    neutral: number;
    negative: number;
  };
}

export default function SentimentGauge({ score, distribution }: SentimentGaugeProps) {
  // Convert score (-1 to 1) to angle (-90deg to 90deg)
  const angle = score * 90;
  
  // Percentage value for center display
  const displayScorePercentage = Math.round(((score + 1) / 2) * 100);

  // Helper for background/needle colors
  let colorClass = "text-amber-500";
  let bgGradient = "from-amber-400 to-amber-500";
  let labelText = "Neutral";
  
  if (score > 0.15) {
    colorClass = "text-emerald-500";
    bgGradient = "from-emerald-400 to-emerald-500";
    labelText = "Overall Positive";
  } else if (score < -0.15) {
    colorClass = "text-rose-500";
    bgGradient = "from-rose-400 to-rose-500";
    labelText = "Overall Negative";
  }

  return (
    <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm flex flex-col items-center justify-between h-full min-h-[300px]">
      <div className="w-full text-center">
        <span className="text-xs font-mono font-medium tracking-wider text-slate-400 uppercase">
          Aggregate Sentiment Score
        </span>
        <h3 className="text-xl font-semibold text-slate-800 mt-1">Sentiment Velocity</h3>
      </div>

      {/* SVG Speedometer Gauge */}
      <div className="relative w-64 h-36 mt-4 flex justify-center items-end overflow-hidden">
        <svg className="w-64 h-64 absolute top-0" viewBox="0 0 200 200">
          <defs>
            <linearGradient id="gauge-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#ef4444" /> {/* Red */}
              <stop offset="50%" stopColor="#f59e0b" /> {/* Amber */}
              <stop offset="100%" stopColor="#10b981" /> {/* Emerald */}
            </linearGradient>
            <shadow id="needle-shadow">
              <feDropShadow dx="0" dy="1" stdDeviation="1" floodOpacity="0.3" />
            </shadow>
          </defs>

          {/* Background Arc */}
          <path
            d="M 20 100 A 80 80 0 0 1 180 100"
            fill="none"
            stroke="#f1f5f9"
            strokeWidth="18"
            strokeLinecap="round"
          />

          {/* Colored Gauge Arc */}
          <path
            d="M 20 100 A 80 80 0 0 1 180 100"
            fill="none"
            stroke="url(#gauge-gradient)"
            strokeWidth="18"
            strokeLinecap="round"
          />

          {/* Score Indicator Tick Marks */}
          <line x1="20" y1="100" x2="30" y2="100" stroke="#fff" strokeWidth="2" />
          <line x1="100" y1="20" x2="100" y2="30" stroke="#fff" strokeWidth="2" />
          <line x1="180" y1="100" x2="170" y2="100" stroke="#fff" strokeWidth="2" />
        </svg>

        {/* Needle */}
        <motion.div
          className="absolute origin-bottom bottom-0 left-1/2 -ml-1 h-24 w-2 rounded-full bg-slate-800 shadow"
          style={{ bottom: "0px", transformOrigin: "50% 100%" }}
          animate={{ rotate: angle }}
          transition={{ type: "spring", stiffness: 60, damping: 15 }}
        >
          <div className="w-4 h-4 rounded-full bg-slate-800 -ml-1 mt-20 border-2 border-white shadow"></div>
        </motion.div>

        {/* Sentiment Center Text */}
        <div className="absolute bottom-0 text-center flex flex-col justify-end h-16">
          <span className="text-4xl font-extrabold tracking-tight text-slate-850">
            {displayScorePercentage}%
          </span>
          <span className={`text-sm font-semibold tracking-wide uppercase ${colorClass}`}>
            {labelText}
          </span>
        </div>
      </div>

      {/* Distribution Bars */}
      <div className="w-full mt-6 space-y-2">
        <div className="flex justify-between items-center text-xs font-medium text-slate-500 px-1">
          <span>Negative: {distribution.negative}%</span>
          <span>Neutral: {distribution.neutral}%</span>
          <span>Positive: {distribution.positive}%</span>
        </div>
        
        {/* Compact Segmented Progress Bar */}
        <div className="h-3 w-full bg-slate-100 rounded-full overflow-hidden flex">
          <div 
            className="h-full bg-rose-500 transition-all duration-500" 
            style={{ width: `${distribution.negative}%` }}
          />
          <div 
            className="h-full bg-amber-400 transition-all duration-500" 
            style={{ width: `${distribution.neutral}%` }}
          />
          <div 
            className="h-full bg-emerald-500 transition-all duration-500" 
            style={{ width: `${distribution.positive}%` }}
          />
        </div>
        
        {/* Scale indicator legend */}
        <div className="flex justify-between text-[10px] text-slate-400 font-mono mt-1">
          <span>-1.0 (Highly Criticized)</span>
          <span>0.0</span>
          <span>+1.0 (Highly Praised)</span>
        </div>
      </div>
    </div>
  );
}
