import { Emotions, ReviewAnalysis } from "../types";
import { Smile, Flame, ShieldAlert, Zap, Compass, ShieldCheck, Hourglass, Tag } from "lucide-react";

interface EmotionalMetricsProps {
  reviews: ReviewAnalysis[];
}

export default function EmotionalMetrics({ reviews }: EmotionalMetricsProps) {
  if (reviews.length === 0) return null;

  // Calculate average emotions across all reviews
  const totalReviews = reviews.length;
  const avgEmotions: Emotions = {
    joy: 0,
    anger: 0,
    sadness: 0,
    fear: 0,
    surprise: 0,
    trust: 0,
    anticipation: 0,
  };

  reviews.forEach((r) => {
    avgEmotions.joy += r.emotions.joy;
    avgEmotions.anger += r.emotions.anger;
    avgEmotions.sadness += r.emotions.sadness;
    avgEmotions.fear += r.emotions.fear;
    avgEmotions.surprise += r.emotions.surprise;
    avgEmotions.trust += r.emotions.trust;
    avgEmotions.anticipation += r.emotions.anticipation;
  });

  // Calculate averages (rounded values)
  const emotionsList = [
    { name: "Joy", value: avgEmotions.joy / totalReviews, icon: Smile, color: "bg-emerald-500", text: "text-emerald-500", light: "bg-emerald-50" },
    { name: "Trust", value: avgEmotions.trust / totalReviews, icon: ShieldCheck, color: "bg-blue-500", text: "text-blue-500", light: "bg-blue-50" },
    { name: "Anticipation", value: avgEmotions.anticipation / totalReviews, icon: Hourglass, color: "bg-indigo-500", text: "text-indigo-500", light: "bg-indigo-50" },
    { name: "Surprise", value: avgEmotions.surprise / totalReviews, icon: Compass, color: "bg-purple-500", text: "text-purple-500", light: "bg-purple-50" },
    { name: "Sadness", value: avgEmotions.sadness / totalReviews, icon: ShieldAlert, color: "bg-sky-500", text: "text-sky-500", light: "bg-sky-50" },
    { name: "Fear", value: avgEmotions.fear / totalReviews, icon: Zap, color: "bg-amber-500", text: "text-amber-500", light: "bg-amber-50" },
    { name: "Anger", value: avgEmotions.anger / totalReviews, icon: Flame, color: "bg-rose-500", text: "text-rose-500", light: "bg-rose-50" },
  ].sort((a, b) => b.value - a.value); // Sort by highest intensity

  // Category Distribution & Average Sentiment
  const categories: Record<string, { count: number; scoreSum: number }> = {};
  reviews.forEach((r) => {
    const cat = r.category || "General";
    if (!categories[cat]) {
      categories[cat] = { count: 0, scoreSum: 0 };
    }
    categories[cat].count++;
    // Map positive/negative/neutral to numerical values to get category sentiment
    const val = r.sentiment === "positive" ? r.score : r.sentiment === "negative" ? -r.score : 0;
    categories[cat].scoreSum += val;
  });

  const categoryList = Object.entries(categories).map(([name, data]) => {
    const avgScore = data.scoreSum / data.count;
    let label = "Neutral";
    let textClass = "text-slate-500";
    let bgClass = "bg-slate-100";

    if (avgScore > 0.15) {
      label = "Positive";
      textClass = "text-emerald-700";
      bgClass = "bg-emerald-50 border border-emerald-100";
    } else if (avgScore < -0.15) {
      label = "Negative";
      textClass = "text-rose-700";
      bgClass = "bg-rose-50 border border-rose-100";
    }

    return {
      name,
      count: data.count,
      percentage: Math.round((data.count / totalReviews) * 100),
      avgScore,
      labelText: label,
      textClass,
      bgClass,
    };
  }).sort((a, b) => b.count - a.count);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full">
      {/* Emotional Spectrum Card */}
      <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm flex flex-col justify-between">
        <div>
          <span className="text-xs font-mono font-medium tracking-wider text-slate-400 uppercase">
            Tone breakdown
          </span>
          <h3 className="text-xl font-semibold text-slate-800 mt-1">Emotional Spectrum</h3>
          <p className="text-slate-500 text-sm mt-1">
            Core user emotions extracted from text reviews and weighted by occurrence intensity.
          </p>
        </div>

        <div className="mt-6 space-y-4">
          {emotionsList.map((emotion) => {
            const percentage = Math.round(emotion.value * 100);
            const Icon = emotion.icon;
            return (
              <div key={emotion.name} className="flex flex-col space-y-1">
                <div className="flex justify-between items-center text-sm">
                  <div className="flex items-center space-x-2 text-slate-700 font-medium">
                    <span className={`p-1 rounded-lg ${emotion.light} ${emotion.text}`}>
                      <Icon size={16} />
                    </span>
                    <span>{emotion.name}</span>
                  </div>
                  <span className="text-xs font-mono font-semibold text-slate-500">
                    {percentage}% intensity
                  </span>
                </div>
                
                <div className="h-2 w-full bg-slate-50 rounded-full overflow-hidden">
                  <div
                    className={`h-full ${emotion.color} rounded-full transition-all duration-500`}
                    style={{ width: `${percentage}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Categories Card */}
      <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm flex flex-col justify-between">
        <div>
          <span className="text-xs font-mono font-medium tracking-wider text-slate-400 uppercase">
            Topic classification
          </span>
          <h3 className="text-xl font-semibold text-slate-800 mt-1">Feedback Categories</h3>
          <p className="text-slate-500 text-sm mt-1">
            Automated content classification and the aggregate sentiment trend for each topic.
          </p>
        </div>

        <div className="mt-6 space-y-4 overflow-y-auto max-h-[350px] pr-1">
          {categoryList.map((cat) => (
            <div
              key={cat.name}
              className="flex items-center justify-between p-3 rounded-xl border border-slate-100 bg-slate-50/50 hover:bg-slate-50 transition-colors"
            >
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-white rounded-lg text-slate-500 border border-slate-100">
                  <Tag size={16} />
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-slate-800">{cat.name}</h4>
                  <p className="text-xs text-slate-400">
                    {cat.count} {cat.count === 1 ? "review" : "reviews"} • {cat.percentage}% of total
                  </p>
                </div>
              </div>

              <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${cat.bgClass} ${cat.textClass}`}>
                {cat.labelText}
              </span>
            </div>
          ))}

          {categoryList.length === 0 && (
            <div className="text-center py-8 text-slate-400 text-sm">
              No categories mapped.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
