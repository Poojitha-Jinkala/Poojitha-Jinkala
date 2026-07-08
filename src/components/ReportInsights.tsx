import { CheckCircle2, AlertOctagon, Lightbulb, TrendingUp } from "lucide-react";

interface ReportInsightsProps {
  overallSummary: string;
  keyStrengths: string[];
  keyWeaknesses: string[];
  actionableInsights: string[];
}

export default function ReportInsights({
  overallSummary,
  keyStrengths,
  keyWeaknesses,
  actionableInsights,
}: ReportInsightsProps) {
  return (
    <div className="space-y-6 w-full">
      {/* Executive Summary Card */}
      <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm">
        <div className="flex items-center space-x-2 text-indigo-600 mb-3">
          <TrendingUp size={20} />
          <span className="text-xs font-mono font-medium tracking-wider uppercase">Executive Insights</span>
        </div>
        <h3 className="text-xl font-bold text-slate-800 mb-3">AI Executive Summary</h3>
        <p className="text-slate-600 leading-relaxed text-sm bg-slate-50 p-4 rounded-xl border border-slate-100/50">
          {overallSummary || "Analyzing dataset trends and compiling executive insights..."}
        </p>
      </div>

      {/* Strengths & Weaknesses Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Strengths */}
        <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center space-x-2 text-emerald-600 mb-3">
              <CheckCircle2 size={20} />
              <span className="text-xs font-mono font-medium tracking-wider uppercase">Key Successes</span>
            </div>
            <h3 className="text-lg font-bold text-slate-800 mb-4">Customer Strengths</h3>
            
            <ul className="space-y-3">
              {keyStrengths?.map((strength, idx) => (
                <li key={idx} className="flex items-start space-x-3 text-sm text-slate-600">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-2 shrink-0" />
                  <span className="leading-normal">{strength}</span>
                </li>
              ))}
              {(!keyStrengths || keyStrengths.length === 0) && (
                <p className="text-sm text-slate-400 italic">No specific strengths extracted yet.</p>
              )}
            </ul>
          </div>
        </div>

        {/* Weaknesses / Pain Points */}
        <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center space-x-2 text-rose-600 mb-3">
              <AlertOctagon size={20} />
              <span className="text-xs font-mono font-medium tracking-wider uppercase">Key Critiques</span>
            </div>
            <h3 className="text-lg font-bold text-slate-800 mb-4">Customer Pain Points</h3>
            
            <ul className="space-y-3">
              {keyWeaknesses?.map((weakness, idx) => (
                <li key={idx} className="flex items-start space-x-3 text-sm text-slate-600">
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-500 mt-2 shrink-0" />
                  <span className="leading-normal">{weakness}</span>
                </li>
              ))}
              {(!keyWeaknesses || keyWeaknesses.length === 0) && (
                <p className="text-sm text-slate-400 italic">No specific pain points extracted yet.</p>
              )}
            </ul>
          </div>
        </div>
      </div>

      {/* Actionable Insights */}
      <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm">
        <div className="flex items-center space-x-2 text-amber-500 mb-3">
          <Lightbulb size={20} />
          <span className="text-xs font-mono font-medium tracking-wider uppercase">Strategy Planner</span>
        </div>
        <h3 className="text-xl font-bold text-slate-800 mb-4">Actionable Business Recommendations</h3>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {actionableInsights?.map((insight, idx) => (
            <div 
              key={idx} 
              className="p-4 bg-amber-50/40 border border-amber-100/50 rounded-xl relative overflow-hidden group hover:shadow-md transition-all duration-300"
            >
              <div className="absolute top-0 right-0 w-16 h-16 bg-amber-100/20 rounded-full -mr-6 -mt-6 transition-transform group-hover:scale-125" />
              <span className="text-xs font-mono font-bold text-amber-600 mb-1 block">Recommendation #{idx + 1}</span>
              <p className="text-sm text-slate-700 font-medium leading-relaxed mt-1 relative z-10">
                {insight}
              </p>
            </div>
          ))}
          {(!actionableInsights || actionableInsights.length === 0) && (
            <p className="text-sm text-slate-400 italic col-span-full">No strategic items compiled yet.</p>
          )}
        </div>
      </div>
    </div>
  );
}
