import React, { useState, useEffect } from "react";
import { 
  BarChart3, 
  Layers, 
  History, 
  Settings, 
  PlusCircle, 
  Trash2, 
  FileText, 
  Sparkles, 
  RefreshCw, 
  ArrowRight, 
  MessageSquarePlus, 
  AlertTriangle,
  ExternalLink,
  ChevronRight,
  Info
} from "lucide-react";
import { SentimentReport, ReportSummary } from "./types";
import { initialReport } from "./initialData";
import SentimentGauge from "./components/SentimentGauge";
import EmotionalMetrics from "./components/EmotionalMetrics";
import ReportInsights from "./components/ReportInsights";
import ReviewList from "./components/ReviewList";

export default function App() {
  const [activeTab, setActiveTab] = useState<"overview" | "analyze" | "history">("overview");
  const [reports, setReports] = useState<ReportSummary[]>([]);
  const [currentReport, setCurrentReport] = useState<SentimentReport>(initialReport);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Analysis form inputs
  const [reportName, setReportName] = useState<string>("");
  const [rawText, setRawText] = useState<string>("");
  
  // Custom reviews list being built
  const [feedbackList, setFeedbackList] = useState<string[]>([
    "The camera is amazing, photos are super crisp and night mode works wonders! Best purchase this year.",
    "Battery drains in less than 5 hours of moderate use. I expected way better longevity from a premium phone.",
    "The screen is beautiful but the touch sensitivity is a bit sluggish near the curved edges.",
    "Extremely delayed delivery, the box arrived damaged. Customer service told me there's nothing they can do about transit issues.",
    "Very responsive performance and the software interface is extremely clean with zero bloatware."
  ]);
  const [newFeedbackItem, setNewFeedbackItem] = useState<string>("");

  // AI Generator inputs
  const [generatorCategory, setGeneratorCategory] = useState<string>("Smartwatch");
  const [generatorBrand, setGeneratorBrand] = useState<string>("SentiCore");
  const [generatingSamples, setGeneratingSamples] = useState<boolean>(false);

  // Load history list on startup
  useEffect(() => {
    fetchHistoryList();
  }, []);

  const fetchHistoryList = async () => {
    try {
      const res = await fetch("/api/history");
      if (res.ok) {
        const data = await res.json();
        setReports(data);
        
        // If there's an analyzed report in the history besides our seeded one, load the latest one!
        if (data.length > 0) {
          loadReport(data[0].id);
        }
      }
    } catch (err) {
      console.error("Failed to load report history:", err);
    }
  };

  const loadReport = async (id: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/history/${id}`);
      if (res.ok) {
        const data = await res.json();
        setCurrentReport(data);
        setActiveTab("overview");
      } else {
        const errData = await res.json();
        setError(errData.error || "Failed to load the selected report.");
      }
    } catch (err) {
      setError("Network error: Could not reach the sentiment analyzer backend.");
    } finally {
      setLoading(false);
    }
  };

  const deleteReport = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!window.confirm("Are you sure you want to delete this sentiment report?")) return;
    
    try {
      const res = await fetch(`/api/history/${id}`, { method: "DELETE" });
      if (res.ok) {
        // Refresh list
        fetchHistoryList();
        // If we deleted the active report, switch back to starter template
        if (currentReport?.id === id) {
          setCurrentReport(initialReport);
        }
      }
    } catch (err) {
      alert("Failed to delete report.");
    }
  };

  // Add individual text to current analysis feed builder
  const addFeedbackItem = () => {
    if (!newFeedbackItem.trim()) return;
    setFeedbackList([newFeedbackItem.trim(), ...feedbackList]);
    setNewFeedbackItem("");
  };

  // Remove individual text from analysis feed builder
  const removeFeedbackItem = (idx: number) => {
    setFeedbackList(feedbackList.filter((_, i) => i !== idx));
  };

  // Trigger Gemini AI generation of 10 reviews
  const generateAISamples = async () => {
    if (!generatorCategory.trim()) return;
    setGeneratingSamples(true);
    setError(null);
    try {
      const res = await fetch("/api/generate-samples", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ category: generatorCategory, brand: generatorBrand })
      });
      if (res.ok) {
        const data = await res.json();
        if (data.reviews && Array.isArray(data.reviews)) {
          setFeedbackList([...data.reviews, ...feedbackList]);
        }
      } else {
        const errVal = await res.json();
        setError(errVal.error || "Failed to generate AI feedback samples.");
      }
    } catch (err) {
      setError("Could not connect to the API to generate AI samples.");
    } finally {
      setGeneratingSamples(false);
    }
  };

  // Run full NLP sentiment analysis
  const runSentimentAnalysis = async () => {
    if (feedbackList.length === 0) {
      setError("Please add at least one feedback text to analyze.");
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          texts: feedbackList,
          name: reportName.trim() || `Analysis: ${generatorCategory || "Custom Feed"}`
        })
      });

      if (res.ok) {
        const newReport = await res.json();
        setCurrentReport(newReport);
        fetchHistoryList();
        setActiveTab("overview");
        
        // Reset analysis inputs
        setReportName("");
      } else {
        const errData = await res.json();
        setError(errData.error || "Analysis failed. Please check your text feed.");
      }
    } catch (err) {
      setError("Failed to run analysis. Please make sure server is running and GEMINI_API_KEY is configured.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-screen w-full bg-slate-50 flex overflow-hidden font-sans text-slate-900">
      
      {/* Sidebar Navigation */}
      <aside className="w-64 bg-slate-900 flex flex-col border-r border-slate-800 shrink-0 select-none">
        {/* Brand Header */}
        <div className="p-6">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-8 h-8 bg-blue-600 rounded flex items-center justify-center shadow-lg shadow-blue-500/20">
              <div className="w-4 h-4 border-2 border-white rounded-sm rotate-45 flex items-center justify-center">
                <div className="w-1.5 h-1.5 bg-white rounded-full"></div>
              </div>
            </div>
            <div>
              <span className="text-white font-bold text-lg tracking-tight block leading-none">SentiMind AI</span>
              <span className="text-slate-400 text-[10px] font-mono mt-1 block">Sentiment Analyzer</span>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1.5">
            <button
              onClick={() => setActiveTab("overview")}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors font-semibold text-left ${
                activeTab === "overview"
                  ? "bg-slate-800 text-white"
                  : "text-slate-400 hover:text-white hover:bg-slate-800/60"
              }`}
            >
              <BarChart3 size={16} />
              Overview Dashboard
            </button>
            <button
              onClick={() => setActiveTab("analyze")}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors font-semibold text-left ${
                activeTab === "analyze"
                  ? "bg-slate-800 text-white"
                  : "text-slate-400 hover:text-white hover:bg-slate-800/60"
              }`}
            >
              <PlusCircle size={16} />
              Analyze New Feed
            </button>
            <button
              onClick={() => setActiveTab("history")}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors font-semibold text-left ${
                activeTab === "history"
                  ? "bg-slate-800 text-white"
                  : "text-slate-400 hover:text-white hover:bg-slate-800/60"
              }`}
            >
              <History size={16} />
              History Log ({reports.length})
            </button>
          </nav>
        </div>

        {/* System Status Panel */}
        <div className="mt-auto p-6">
          <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-4">
            <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold mb-2">Model Pipeline</p>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
              <span className="text-xs text-slate-300 font-semibold font-mono">GEMINI_3.5_FLASH</span>
            </div>
            <div className="mt-3 pt-2.5 border-t border-slate-700/50 flex items-center justify-between text-[10px] text-slate-400 font-mono">
              <span>Status: Operational</span>
              <span>v1.2.0</span>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Viewport */}
      <main className="flex-1 flex flex-col overflow-hidden">
        
        {/* Top Header Bar */}
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8 shrink-0">
          <div className="flex items-center gap-3">
            <span className="text-slate-400 font-semibold text-xs uppercase tracking-wider">Analysis Dashboard</span>
            <span className="text-slate-300">/</span>
            <span className="text-slate-900 font-bold text-sm bg-slate-100 px-2.5 py-1 rounded-md max-w-xs truncate">
              {currentReport ? currentReport.name : "Select or Run an Analysis"}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setActiveTab("analyze")}
              className="px-4 py-2 bg-blue-600 text-white text-xs font-bold rounded-lg shadow-sm hover:bg-blue-700 transition-colors flex items-center gap-2"
            >
              <MessageSquarePlus size={14} />
              Analyze New Feed
            </button>
            <div className="w-8 h-8 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-xs font-extrabold text-blue-600 font-mono shadow-inner">
              AI
            </div>
          </div>
        </header>

        {/* Inner Content Area */}
        <div className="flex-1 overflow-y-auto p-8 space-y-8">
          
          {/* Error Banner */}
          {error && (
            <div className="bg-rose-50 border border-rose-200 text-rose-800 p-4 rounded-xl flex items-start gap-3">
              <AlertTriangle className="text-rose-500 shrink-0 mt-0.5" size={18} />
              <div className="flex-1">
                <h4 className="text-sm font-bold">API Warning</h4>
                <p className="text-xs text-rose-700/90 mt-1 leading-relaxed">{error}</p>
                <div className="mt-2.5 flex gap-2">
                  <a 
                    href="#api-config" 
                    onClick={() => setActiveTab("analyze")}
                    className="text-xs font-bold text-rose-800 underline hover:text-rose-950"
                  >
                    Configure Gemini API Key &rarr;
                  </a>
                </div>
              </div>
            </div>
          )}

          {/* TAB 1: OVERVIEW DASHBOARD */}
          {activeTab === "overview" && (
            <div className="space-y-8 animate-fade-in">
              {/* Highlight Stats Bar */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                
                {/* Aggregate Sentiment Score Card */}
                <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm relative overflow-hidden">
                  <div className="flex justify-between items-start mb-4">
                    <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">Average Sentiment Score</p>
                    <span className={`px-2.5 py-1 text-[10px] font-extrabold rounded-full uppercase tracking-wider ${
                      currentReport.averageSentimentScore > 0.15 
                        ? "bg-emerald-50 text-emerald-700 border border-emerald-100" 
                        : currentReport.averageSentimentScore < -0.15 
                        ? "bg-rose-50 text-rose-700 border border-rose-100" 
                        : "bg-amber-50 text-amber-700 border border-amber-100"
                    }`}>
                      {currentReport.overallSentiment.toUpperCase()}
                    </span>
                  </div>
                  <div className="flex items-end gap-3 mt-2">
                    <h3 className="text-4xl font-extrabold tracking-tight text-slate-900">
                      {currentReport.averageSentimentScore.toFixed(2)}
                    </h3>
                    <span className="text-slate-400 text-xs font-mono font-medium pb-1">
                      (scale of -1 to +1)
                    </span>
                  </div>
                  <div className="mt-4 pt-3 border-t border-slate-100 text-xs text-slate-400">
                    Calculated from overall reviews distribution
                  </div>
                </div>

                {/* Total Feed Volume Processed Card */}
                <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm relative overflow-hidden">
                  <div className="flex justify-between items-start mb-4">
                    <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">Feedback Volume</p>
                    <span className="px-2.5 py-1 bg-blue-50 text-blue-700 text-[10px] font-extrabold rounded-full uppercase tracking-wider border border-blue-100">
                      STABLE
                    </span>
                  </div>
                  <div className="flex items-end gap-3 mt-2">
                    <h3 className="text-4xl font-extrabold tracking-tight text-slate-900">
                      {currentReport.reviews?.length || 0}
                    </h3>
                    <span className="text-slate-400 text-xs font-mono font-medium pb-1">
                      Raw Submissions
                    </span>
                  </div>
                  <div className="mt-4 pt-3 border-t border-slate-100 text-xs text-slate-400">
                    Processed via NLP entity & category models
                  </div>
                </div>

                {/* Analysis Generated Date Card */}
                <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm relative overflow-hidden">
                  <div className="flex justify-between items-start mb-4">
                    <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">Analysis Timestamp</p>
                    <span className="px-2.5 py-1 bg-purple-50 text-purple-700 text-[10px] font-extrabold rounded-full uppercase tracking-wider border border-purple-100">
                      ARCHIVED
                    </span>
                  </div>
                  <div className="flex items-end gap-3 mt-2">
                    <h3 className="text-lg font-bold tracking-tight text-slate-800 truncate w-full">
                      {new Date(currentReport.createdAt).toLocaleDateString()}
                    </h3>
                  </div>
                  <p className="text-xs text-slate-400 mt-1 font-mono">
                    {new Date(currentReport.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                  <div className="mt-4 pt-3 border-t border-slate-100 text-xs text-slate-400">
                    ID: {currentReport.id}
                  </div>
                </div>

              </div>

              {/* Main Analysis Visualizations & Gauges */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* Aggregate Speedometer Sentiment Gauge */}
                <div className="lg:col-span-1">
                  <SentimentGauge 
                    score={currentReport.averageSentimentScore} 
                    distribution={currentReport.sentimentDistribution} 
                  />
                </div>

                {/* Key AI Insights & Recommendations */}
                <div className="lg:col-span-2">
                  <ReportInsights 
                    overallSummary={currentReport.overallSummary}
                    keyStrengths={currentReport.keyStrengths}
                    keyWeaknesses={currentReport.keyWeaknesses}
                    actionableInsights={currentReport.actionableInsights}
                  />
                </div>

              </div>

              {/* Emotional Breakdown & Subject Topics Classification */}
              <div className="w-full">
                <EmotionalMetrics reviews={currentReport.reviews} />
              </div>

              {/* Individual Feedback Item Logs & Drilldown Stream */}
              <div className="w-full">
                <ReviewList reviews={currentReport.reviews} />
              </div>

            </div>
          )}

          {/* TAB 2: ANALYZE NEW FEED */}
          {activeTab === "analyze" && (
            <div className="max-w-4xl mx-auto space-y-8 animate-fade-in">
              <div className="bg-white border border-slate-200 rounded-xl p-8 shadow-sm space-y-6">
                <div>
                  <h3 className="text-2xl font-bold text-slate-800">Analyze Social Media / Product Feedback Feed</h3>
                  <p className="text-slate-500 text-sm mt-1">
                    Combine your feedback, tweets, reviews or logs to perform instant sentiment extraction, topic detection, and emotional intensity analysis.
                  </p>
                </div>

                {/* Title Input */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-600 uppercase tracking-wider">Report Project Name</label>
                  <input
                    type="text"
                    value={reportName}
                    onChange={(e) => setReportName(e.target.value)}
                    placeholder="e.g. Echo-Commerce_Q4 Review Feed"
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all font-medium text-sm"
                  />
                </div>

                {/* Dual Input Section */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  
                  {/* Left Column: Direct manual feedback item builder */}
                  <div className="space-y-4 border-r border-slate-100 pr-0 md:pr-6">
                    <div>
                      <h4 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                        <MessageSquarePlus size={16} className="text-blue-500" />
                        Build Feedback Feed manually
                      </h4>
                      <p className="text-xs text-slate-400 mt-0.5">
                        Type in specific customer reviews or paste individual social updates below.
                      </p>
                    </div>

                    <div className="flex gap-2">
                      <textarea
                        value={newFeedbackItem}
                        onChange={(e) => setNewFeedbackItem(e.target.value)}
                        placeholder="Type a review (e.g., 'The device feels amazing, but the charging cable was broken...')"
                        rows={3}
                        className="flex-1 px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all resize-none"
                      />
                    </div>
                    <div className="flex justify-end">
                      <button
                        onClick={addFeedbackItem}
                        type="button"
                        className="px-3 py-1.5 bg-slate-800 hover:bg-slate-900 text-white rounded-lg text-xs font-semibold transition-colors"
                      >
                        Add to list
                      </button>
                    </div>

                    {/* Feed Item counter and clear */}
                    <div className="flex justify-between items-center pt-2 border-t border-slate-100 text-xs">
                      <span className="font-semibold text-slate-600">
                        Pending Feed List: {feedbackList.length} items
                      </span>
                      {feedbackList.length > 0 && (
                        <button 
                          onClick={() => setFeedbackList([])}
                          className="text-slate-400 hover:text-rose-600 font-medium"
                        >
                          Clear Feed
                        </button>
                      )}
                    </div>

                    {/* Feedback Items list */}
                    <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                      {feedbackList.map((item, index) => (
                        <div key={index} className="p-2.5 bg-slate-50 border border-slate-150 rounded-lg text-xs text-slate-700 flex justify-between items-start gap-2 group">
                          <p className="line-clamp-2 leading-relaxed">"{item}"</p>
                          <button
                            onClick={() => removeFeedbackItem(index)}
                            className="text-slate-400 hover:text-rose-600 p-0.5 rounded transition-colors shrink-0"
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>
                      ))}

                      {feedbackList.length === 0 && (
                        <div className="text-center py-8 bg-slate-50 rounded-lg border border-dashed border-slate-200 text-slate-400 text-xs">
                          Your feed list is currently empty. Add items or generate AI samples below!
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Right Column: AI Sample reviews generator */}
                  <div className="space-y-4">
                    <div className="p-4 bg-blue-50/50 border border-blue-100 rounded-xl">
                      <h4 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                        <Sparkles size={16} className="text-blue-600" />
                        AI Feedback Feed Generator
                      </h4>
                      <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                        Don't have feedback on hand? Type in any product Category and Brand, and the Gemini AI model will synthesize 10 extremely realistic customer reviews with mixed sentiments.
                      </p>

                      <div className="space-y-3 mt-4">
                        <div className="grid grid-cols-2 gap-3">
                          <div className="space-y-1">
                            <label className="text-[10px] font-bold text-slate-500 uppercase">Product Category</label>
                            <input
                              type="text"
                              value={generatorCategory}
                              onChange={(e) => setGeneratorCategory(e.target.value)}
                              placeholder="e.g. Smartwatch"
                              className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="text-[10px] font-bold text-slate-500 uppercase">Brand Name</label>
                            <input
                              type="text"
                              value={generatorBrand}
                              onChange={(e) => setGeneratorBrand(e.target.value)}
                              placeholder="e.g. SentiCore"
                              className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs"
                            />
                          </div>
                        </div>

                        <button
                          onClick={generateAISamples}
                          disabled={generatingSamples || !generatorCategory.trim()}
                          className="w-full py-2 bg-blue-600 text-white rounded-lg text-xs font-bold shadow-sm hover:bg-blue-700 disabled:opacity-50 transition-all flex items-center justify-center gap-2"
                        >
                          {generatingSamples ? (
                            <>
                              <RefreshCw size={12} className="animate-spin" />
                              Synthesizing Feed...
                            </>
                          ) : (
                            <>
                              <Sparkles size={12} />
                              Generate 10 Synthetic Reviews
                            </>
                          )}
                        </button>
                      </div>
                    </div>

                    <div className="p-4 bg-slate-50 rounded-xl border border-slate-150">
                      <h4 className="text-xs font-bold text-slate-700 flex items-center gap-1.5 uppercase tracking-wider">
                        Quick Preset Templates
                      </h4>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        Instantly load high-quality, pre-defined feedback sets.
                      </p>
                      
                      <div className="flex flex-wrap gap-2 mt-3">
                        <button
                          onClick={() => {
                            setGeneratorCategory("E-Commerce Webapp");
                            setReportName("Webapp UI Critiques");
                            setFeedbackList([
                              "Perfect checkout experience, checked out in 15 seconds flat using Apple Pay! Extremely streamlined.",
                              "The product filters page is completely unresponsive on Safari. I literally could not select sizes.",
                              "The tracking link sent over email gives a 404 error. This is very confusing and worrisome.",
                              "I love the minimalism of the landing page, clean typography and fast image loads."
                            ]);
                          }}
                          className="px-2.5 py-1 bg-white border border-slate-200 text-slate-600 rounded text-[11px] font-medium hover:bg-slate-50 hover:text-slate-800 transition-colors"
                        >
                          E-Commerce Platform
                        </button>
                        <button
                          onClick={() => {
                            setGeneratorCategory("Smart Coffee Maker");
                            setReportName("Smart Brewer Q2 Reviews");
                            setFeedbackList([
                              "The coffee is brewed perfectly to temperature and taste. App scheduler is solid.",
                              "Why does a coffee maker need access to my fine GPS location? I denied permissions and now the app refuses to pair.",
                              "The glass carafe is super thin. Mine cracked on the second day just from resting it on the counter.",
                              "Looks gorgeous on my counter and the thermal jug keeps coffee piping hot for 4 hours."
                            ]);
                          }}
                          className="px-2.5 py-1 bg-white border border-slate-200 text-slate-600 rounded text-[11px] font-medium hover:bg-slate-50 hover:text-slate-800 transition-colors"
                        >
                          Smart Appliance
                        </button>
                      </div>
                    </div>
                  </div>

                </div>

                {/* API Info Notice */}
                <div id="api-config" className="p-4 bg-amber-50 border border-amber-200 rounded-xl flex items-start gap-2.5">
                  <Info size={16} className="text-amber-600 shrink-0 mt-0.5" />
                  <p className="text-[11px] text-amber-800 leading-relaxed">
                    <strong>API Configuration Note:</strong> The Sentiment Analyzer uses advanced Gemini Models to perform the structured emotion extraction. This runs on server-side nodes securely. Ensure you have your <strong>GEMINI_API_KEY</strong> defined in your workspace secrets.
                  </p>
                </div>

                {/* Action Trigger Analysis Button */}
                <div className="pt-4 border-t border-slate-100 flex justify-end">
                  <button
                    onClick={runSentimentAnalysis}
                    disabled={loading || feedbackList.length === 0}
                    className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-bold shadow-md hover:shadow-lg disabled:opacity-50 disabled:shadow-none transition-all flex items-center gap-2"
                  >
                    {loading ? (
                      <>
                        <RefreshCw size={14} className="animate-spin" />
                        NLP Engine Executing...
                      </>
                    ) : (
                      <>
                        Execute Sentiment Analysis
                        <ArrowRight size={14} />
                      </>
                    )}
                  </button>
                </div>

              </div>
            </div>
          )}

          {/* TAB 3: HISTORY LOG */}
          {activeTab === "history" && (
            <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
              <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
                <div className="flex justify-between items-center mb-6">
                  <div>
                    <h3 className="text-xl font-bold text-slate-800">Historical Analysis Reports</h3>
                    <p className="text-slate-500 text-xs mt-1">
                      Browse all previously calculated sentiment reports, compare aggregate metrics, and view insights.
                    </p>
                  </div>
                  <button 
                    onClick={fetchHistoryList}
                    className="p-2 hover:bg-slate-100 rounded-lg text-slate-500 transition-colors"
                  >
                    <RefreshCw size={16} />
                  </button>
                </div>

                {/* List of Reports */}
                <div className="space-y-4">
                  {/* Seeded Starter Template is always accessible */}
                  <div 
                    onClick={() => {
                      setCurrentReport(initialReport);
                      setActiveTab("overview");
                    }}
                    className={`p-4 border rounded-xl flex items-center justify-between cursor-pointer transition-all ${
                      currentReport?.id === "report_initial"
                        ? "border-blue-500 bg-blue-50/20 shadow-sm"
                        : "border-slate-200 bg-white hover:bg-slate-50"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="p-3 bg-blue-50 text-blue-600 rounded-lg">
                        <FileText size={20} />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="text-sm font-bold text-slate-800">Wireless ANC Headphones Q4 Feedback</h4>
                          <span className="text-[10px] font-mono bg-blue-100 text-blue-800 px-2 py-0.5 rounded-full font-bold">
                            SEEDED DEMO
                          </span>
                        </div>
                        <p className="text-xs text-slate-400 mt-1">
                          5 Reviews • Overall Positive • Pre-calculated default report
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-blue-600 flex items-center gap-0.5">
                        View Report <ChevronRight size={14} />
                      </span>
                    </div>
                  </div>

                  {reports.map((report) => (
                    <div 
                      key={report.id}
                      onClick={() => loadReport(report.id)}
                      className={`p-4 border rounded-xl flex items-center justify-between cursor-pointer transition-all ${
                        currentReport?.id === report.id
                          ? "border-blue-500 bg-blue-50/20 shadow-sm"
                          : "border-slate-200 bg-white hover:bg-slate-50"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="p-3 bg-slate-100 text-slate-600 rounded-lg">
                          <FileText size={20} />
                        </div>
                        <div>
                          <h4 className="text-sm font-bold text-slate-800">{report.name}</h4>
                          <p className="text-xs text-slate-400 mt-1">
                            {report.reviewCount} Reviews • Sentiment: <span className="capitalize font-semibold text-slate-500">{report.overallSentiment}</span> • Analyzed {new Date(report.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <button
                          onClick={(e) => deleteReport(report.id, e)}
                          className="p-1.5 hover:bg-rose-50 text-slate-400 hover:text-rose-600 rounded-lg transition-colors"
                        >
                          <Trash2 size={16} />
                        </button>
                        <span className="text-xs font-semibold text-blue-600 flex items-center gap-0.5">
                          Load <ChevronRight size={14} />
                        </span>
                      </div>
                    </div>
                  ))}

                  {reports.length === 0 && (
                    <div className="text-center py-10 bg-slate-50 rounded-xl border border-dashed border-slate-200 text-slate-400 text-sm">
                      No custom analysis reports stored in your session. Create a new one on the "Analyze New Feed" page!
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

        </div>
      </main>
    </div>
  );
}
