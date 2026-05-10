import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { Search, Zap, ChevronRight, CheckCircle, Clock, DollarSign, FileText, Loader2, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAiSearch } from "@workspace/api-client-react";
import AgentCard from "@/components/agent-card";

export default function SearchPage() {
  const [location] = useLocation();
  const [query, setQuery] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get("q") ?? "";
  });
  const [inputValue, setInputValue] = useState(query);
  const [, navigate] = useLocation();

  const aiSearch = useAiSearch();

  useEffect(() => {
    if (query.trim()) {
      aiSearch.mutate({ data: { query } });
    }
  }, [query]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputValue.trim()) {
      setQuery(inputValue.trim());
      window.history.pushState({}, "", `?q=${encodeURIComponent(inputValue.trim())}`);
    }
  };

  const result = aiSearch.data;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 pt-24 pb-16 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Search bar */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 p-4 mb-8"
        >
          <form onSubmit={handleSearch} className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center flex-shrink-0">
              <Zap className="w-5 h-5 text-white fill-white" />
            </div>
            <input
              type="text"
              value={inputValue}
              onChange={e => setInputValue(e.target.value)}
              placeholder="Type in Hindi, English, or Hinglish..."
              className="flex-1 bg-transparent text-gray-900 dark:text-white placeholder-gray-400 text-base focus:outline-none"
              data-testid="input-search"
            />
            <Button type="submit" className="bg-primary text-white rounded-xl px-5" data-testid="button-search-submit">
              <Search className="w-4 h-4 mr-2" />
              Search
            </Button>
          </form>
        </motion.div>

        {/* Loading */}
        {aiSearch.isPending && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center justify-center py-20 gap-4"
          >
            <div className="w-14 h-14 bg-blue-50 dark:bg-blue-950 rounded-2xl flex items-center justify-center">
              <Loader2 className="w-7 h-7 text-primary animate-spin" />
            </div>
            <p className="text-gray-500 dark:text-gray-400 text-sm">Samajh raha hoon aapki baat...</p>
          </motion.div>
        )}

        {/* Empty state */}
        {!query && !aiSearch.isPending && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-20"
          >
            <div className="w-16 h-16 bg-blue-50 dark:bg-blue-950 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Search className="w-8 h-8 text-primary" />
            </div>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">Ask anything</h2>
            <p className="text-gray-500 dark:text-gray-400 text-sm max-w-md mx-auto">
              Type your government service need in any language. Our AI will understand and guide you.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-2">
              {["PAN card banana hai", "Aadhaar update karo", "Driving license chahiye", "Birth certificate urgent"].map((s, i) => (
                <button
                  key={i}
                  onClick={() => { setInputValue(s); setQuery(s); }}
                  className="text-sm bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 px-4 py-2 rounded-xl hover:border-primary hover:text-primary transition-colors"
                >
                  {s}
                </button>
              ))}
            </div>
          </motion.div>
        )}

        {/* Results */}
        {result && !aiSearch.isPending && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            {/* AI Response Card */}
            <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm overflow-hidden">
              {/* Header */}
              <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-4 flex items-center gap-3">
                <div className="w-9 h-9 bg-white/20 rounded-xl flex items-center justify-center">
                  <Zap className="w-5 h-5 text-white fill-white" />
                </div>
                <div>
                  <div className="text-white font-semibold">FalconLink AI</div>
                  {result.detectedService && (
                    <div className="text-blue-100 text-xs">Service detected: {result.detectedService}</div>
                  )}
                </div>
              </div>

              <div className="p-6 space-y-6">
                {/* Explanation */}
                <div>
                  <p className="text-gray-700 dark:text-gray-300 leading-relaxed">{result.explanation}</p>
                  <div className="mt-3 bg-blue-50 dark:bg-blue-950/50 rounded-xl px-4 py-3 text-sm text-blue-700 dark:text-blue-300 border border-blue-100 dark:border-blue-900">
                    {result.hinglishTip}
                  </div>
                </div>

                {/* Key info grid */}
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4">
                    <div className="flex items-center gap-2 mb-1">
                      <DollarSign className="w-4 h-4 text-green-600" />
                      <span className="text-xs text-gray-500 font-medium">Estimated Cost</span>
                    </div>
                    <div className="font-bold text-gray-900 dark:text-white text-sm">{result.estimatedCost}</div>
                  </div>
                  <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4">
                    <div className="flex items-center gap-2 mb-1">
                      <Clock className="w-4 h-4 text-blue-600" />
                      <span className="text-xs text-gray-500 font-medium">Time Required</span>
                    </div>
                    <div className="font-bold text-gray-900 dark:text-white text-sm">{result.estimatedTime}</div>
                  </div>
                  {result.detectedService && (
                    <div className="bg-blue-50 dark:bg-blue-950/50 rounded-xl p-4 border border-blue-100 dark:border-blue-900">
                      <div className="flex items-center gap-2 mb-1">
                        <CheckCircle className="w-4 h-4 text-blue-600" />
                        <span className="text-xs text-gray-500 font-medium">Service Match</span>
                      </div>
                      <div className="font-bold text-blue-700 dark:text-blue-300 text-sm">{result.detectedService}</div>
                    </div>
                  )}
                </div>

                {/* Required Documents */}
                {result.requiredDocuments.length > 0 && (
                  <div>
                    <div className="flex items-center gap-2 mb-3">
                      <FileText className="w-4 h-4 text-gray-500" />
                      <span className="text-sm font-semibold text-gray-900 dark:text-white">Required Documents</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {result.requiredDocuments.map((doc, i) => (
                        <span key={i} className="inline-flex items-center gap-1.5 text-sm bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 px-3 py-1.5 rounded-lg">
                          <CheckCircle className="w-3.5 h-3.5 text-green-500" />
                          {doc}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Steps */}
                {result.steps.length > 0 && (
                  <div>
                    <div className="text-sm font-semibold text-gray-900 dark:text-white mb-3">Step-by-step Process</div>
                    <div className="space-y-2">
                      {result.steps.map((step, i) => (
                        <div key={i} className="flex items-start gap-3">
                          <div className="w-6 h-6 bg-primary/10 text-primary rounded-lg text-xs font-bold flex items-center justify-center flex-shrink-0 mt-0.5">
                            {i + 1}
                          </div>
                          <span className="text-sm text-gray-600 dark:text-gray-400">{step}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* CTA */}
                {result.serviceId && (
                  <Button
                    onClick={() => navigate(`/services/${result.serviceId}`)}
                    className="w-full bg-primary text-white rounded-xl py-3"
                    data-testid="button-view-service"
                  >
                    View Service Details <ChevronRight className="ml-2 w-4 h-4" />
                  </Button>
                )}
              </div>
            </div>

            {/* Suggested Agents */}
            {result.suggestedAgents.length > 0 && (
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                    <MapPin className="w-4 h-4 inline mr-2 text-primary" />
                    Recommended Agents
                  </h3>
                  <Button variant="outline" size="sm" onClick={() => navigate("/agents")} className="rounded-lg text-xs">
                    See All
                  </Button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {result.suggestedAgents.slice(0, 4).map((agent, i) => (
                    <AgentCard key={agent.id} agent={agent} index={i} />
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        )}
      </div>
    </div>
  );
}
