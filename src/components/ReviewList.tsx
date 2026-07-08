import { useState } from "react";
import { ReviewAnalysis } from "../types";
import { 
  ChevronDown, 
  ChevronUp, 
  Tag, 
  MessageSquare, 
  Clock, 
  HelpCircle,
  TrendingUp,
  AlertCircle,
  CheckCircle2,
  ListFilter
} from "lucide-react";

interface ReviewListProps {
  reviews: ReviewAnalysis[];
}

export default function ReviewList({ reviews }: ReviewListProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [selectedSentiment, setSelectedSentiment] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [expandedId, setExpandedId] = useState<number | null>(null);

  if (!reviews || reviews.length === 0) return null;

  // Extract unique categories
  const categories = ["All", ...Array.from(new Set(reviews.map((r) => r.category || "General")))];
  const sentiments = ["All", "positive", "neutral", "negative"];

  // Filter reviews
  const filteredReviews = reviews.filter((r) => {
    const matchesCategory = selectedCategory === "All" || (r.category || "General") === selectedCategory;
    const matchesSentiment = selectedSentiment === "All" || r.sentiment === selectedSentiment;
    const matchesSearch = r.text.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          r.summary.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          r.actionItem.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSentiment && matchesSearch;
  });

  const getSentimentBadge = (sentiment: string) => {
    switch (sentiment) {
      case "positive":
        return (
          <span className="px-2.5 py-1 bg-emerald-50 text-emerald-700 text-xs font-semibold rounded-full border border-emerald-100 uppercase tracking-wider inline-flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
            Positive
          </span>
        );
      case "negative":
        return (
          <span className="px-2.5 py-1 bg-rose-50 text-rose-700 text-xs font-semibold rounded-full border border-rose-100 uppercase tracking-wider inline-flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse"></span>
            Negative
          </span>
        );
      default:
        return (
          <span className="px-2.5 py-1 bg-slate-50 text-slate-600 text-xs font-semibold rounded-full border border-slate-200 uppercase tracking-wider inline-flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-slate-400"></span>
            Neutral
          </span>
        );
    }
  };

  return (
    <div id="review-list-section" className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden w-full">
      {/* Header and Controls */}
      <div className="p-6 border-b border-slate-100 bg-slate-50/50">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              <MessageSquare size={18} className="text-blue-600" />
              Analyzed Customer Feedback Stream
            </h3>
            <p className="text-slate-500 text-xs mt-1">
              Browse, filter, and drill down into each processed review, emotional scores, and automated action suggestions.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Search Input */}
            <input
              type="text"
              placeholder="Search feedback..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-sm text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 w-full sm:w-48"
            />

            {/* Category Filter */}
            <div className="flex items-center space-x-1.5 bg-white border border-slate-200 rounded-lg px-2.5 py-1.5">
              <Tag size={14} className="text-slate-400" />
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="text-xs font-medium text-slate-700 bg-transparent border-none focus:outline-none cursor-pointer"
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            {/* Sentiment Filter */}
            <div className="flex items-center space-x-1.5 bg-white border border-slate-200 rounded-lg px-2.5 py-1.5">
              <ListFilter size={14} className="text-slate-400" />
              <select
                value={selectedSentiment}
                onChange={(e) => setSelectedSentiment(e.target.value)}
                className="text-xs font-medium text-slate-700 bg-transparent border-none focus:outline-none cursor-pointer"
              >
                {sentiments.map((s) => (
                  <option key={s} value={s}>
                    {s === "All" ? "All Sentiments" : s.toUpperCase()}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Review List Table */}
      <div className="overflow-x-auto w-full">
        <table className="w-full text-left border-collapse">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="px-6 py-3.5 text-[10px] font-bold text-slate-500 uppercase tracking-widest w-1/12">Sentiment</th>
              <th className="px-6 py-3.5 text-[10px] font-bold text-slate-500 uppercase tracking-widest w-2/12">Topic Group</th>
              <th className="px-6 py-3.5 text-[10px] font-bold text-slate-500 uppercase tracking-widest w-6/12">Feedback Snippet</th>
              <th className="px-6 py-3.5 text-[10px] font-bold text-slate-500 uppercase tracking-widest w-2/12">Intensity Score</th>
              <th className="px-6 py-3.5 text-[10px] font-bold text-slate-500 uppercase tracking-widest w-1/12 text-center">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredReviews.map((review, index) => {
              const isExpanded = expandedId === index;
              return (
                <div key={index} className="table-row-group">
                  <tr 
                    id={`review-row-${index}`}
                    onClick={() => setExpandedId(isExpanded ? null : index)}
                    className="hover:bg-slate-50/70 transition-colors cursor-pointer group"
                  >
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getSentimentBadge(review.sentiment)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="px-2 py-1 bg-blue-50 text-blue-700 text-xs font-semibold rounded-md border border-blue-100">
                        {review.category || "General"}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-700 max-w-md">
                      <div className="flex flex-col">
                        <span className="font-semibold text-slate-800 line-clamp-1">{review.summary}</span>
                        <span className="text-xs text-slate-400 mt-0.5 line-clamp-1 italic">
                          "{review.text}"
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <div className="w-16 bg-slate-100 h-1.5 rounded-full overflow-hidden">
                          <div 
                            className={`h-full rounded-full ${
                              review.sentiment === "positive" 
                                ? "bg-emerald-500" 
                                : review.sentiment === "negative" 
                                ? "bg-rose-500" 
                                : "bg-amber-400"
                            }`}
                            style={{ width: `${review.score * 100}%` }}
                          />
                        </div>
                        <span className="text-xs font-mono font-bold text-slate-600">
                          {review.score.toFixed(2)}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-center whitespace-nowrap">
                      <button className="p-1 rounded hover:bg-slate-200 text-slate-500 transition-colors">
                        {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                      </button>
                    </td>
                  </tr>

                  {/* Expanded block showing full sentiment analytics */}
                  {isExpanded && (
                    <tr className="bg-slate-50/50">
                      <td colSpan={5} className="px-6 py-5 border-t border-slate-100">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm">
                          {/* Left Column: Full Text */}
                          <div className="md:col-span-1 bg-white p-4 rounded-xl border border-slate-100 shadow-sm flex flex-col justify-between">
                            <div>
                              <span className="text-[10px] font-mono uppercase tracking-widest text-slate-400 font-semibold">
                                Complete Feedback Text
                              </span>
                              <p className="text-slate-700 font-medium leading-relaxed mt-2 italic text-xs">
                                "{review.text}"
                              </p>
                            </div>
                            {review.keyPhrases && review.keyPhrases.length > 0 && (
                              <div className="mt-4 pt-3 border-t border-slate-100">
                                <span className="text-[10px] font-mono uppercase tracking-widest text-slate-400 font-semibold">
                                  Extracted Key Phrases
                                </span>
                                <div className="flex flex-wrap gap-1.5 mt-2">
                                  {review.keyPhrases.map((phrase, pIdx) => (
                                    <span key={pIdx} className="text-[10px] px-2 py-0.5 bg-slate-100 text-slate-600 rounded font-medium">
                                      {phrase}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>

                          {/* Middle Column: Detailed Emotional Breakdown */}
                          <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm">
                            <span className="text-[10px] font-mono uppercase tracking-widest text-slate-400 font-semibold mb-3 block">
                              Secondary Emotion Vectors
                            </span>
                            <div className="space-y-2 mt-2">
                              {Object.entries(review.emotions).map(([emotion, val]) => {
                                const progressVal = Math.round((val as number) * 100);
                                return (
                                  <div key={emotion} className="flex flex-col space-y-0.5">
                                    <div className="flex justify-between items-center text-xs text-slate-500">
                                      <span className="capitalize font-medium">{emotion}</span>
                                      <span className="font-mono">{progressVal}%</span>
                                    </div>
                                    <div className="h-1.5 w-full bg-slate-50 rounded-full overflow-hidden">
                                      <div 
                                        className="h-full bg-blue-500 rounded-full" 
                                        style={{ width: `${progressVal}%` }}
                                      />
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>

                          {/* Right Column: Strategic Recommendation */}
                          <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm flex flex-col justify-between">
                            <div>
                              <div className="flex items-center space-x-1.5 text-amber-600">
                                <AlertCircle size={14} />
                                <span className="text-[10px] font-mono uppercase tracking-widest font-semibold">
                                  Action Recommendation
                                </span>
                              </div>
                              <p className="text-slate-700 font-medium leading-relaxed mt-2 text-xs">
                                {review.actionItem}
                              </p>
                            </div>
                            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
                              <span className="flex items-center gap-1">
                                <Clock size={12} /> Real-time trigger
                              </span>
                              <span className="bg-emerald-50 text-emerald-600 px-1.5 py-0.5 rounded font-mono font-bold">
                                SLA Acknowledged
                              </span>
                            </div>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </div>
              );
            })}

            {filteredReviews.length === 0 && (
              <tr>
                <td colSpan={5} className="px-6 py-12 text-center text-slate-400 text-sm font-medium">
                  No feedback matching current search or filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
