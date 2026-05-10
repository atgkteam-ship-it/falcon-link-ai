import { useState } from "react";
import { motion } from "framer-motion";
import { Search, MapPin, Home, Shield } from "lucide-react";
import { useListAgents, useListServices } from "@workspace/api-client-react";
import AgentCard from "@/components/agent-card";

export default function AgentsPage() {
  const [search, setSearch] = useState("");
  const [homeVisit, setHomeVisit] = useState<boolean | undefined>(
    typeof window !== "undefined" && new URLSearchParams(window.location.search).get("homeVisit") === "true" ? true : undefined
  );
  const [city, setCity] = useState("");

  const { data: agents, isLoading } = useListAgents({
    homeVisit,
    city: city || undefined,
    verified: true,
  });

  const filtered = (agents ?? []).filter(a =>
    search ? a.name.toLowerCase().includes(search.toLowerCase()) || a.city.toLowerCase().includes(search.toLowerCase()) : true
  );

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 pt-24 pb-16 px-4">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-10"
        >
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white">Verified Agents</h1>
          <p className="mt-2 text-gray-500 dark:text-gray-400">All agents are Aadhaar-verified and background-checked</p>
        </motion.div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search by name or city..."
              className="w-full pl-11 pr-4 py-3 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-sm text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:border-primary"
              data-testid="input-agent-search"
            />
          </div>
          <div className="relative">
            <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              value={city}
              onChange={e => setCity(e.target.value)}
              placeholder="City..."
              className="w-full pl-11 pr-4 py-3 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-sm text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:border-primary sm:w-40"
              data-testid="input-city-filter"
            />
          </div>
          <button
            onClick={() => setHomeVisit(prev => prev === true ? undefined : true)}
            className={`flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-medium transition-colors border ${
              homeVisit ? "bg-primary text-white border-primary" : "bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:border-primary"
            }`}
            data-testid="button-filter-home-visit"
          >
            <Home className="w-4 h-4" />
            Home Visit
          </button>
        </div>

        {/* Results count */}
        <div className="flex items-center gap-2 mb-5">
          <Shield className="w-4 h-4 text-green-500" />
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {filtered.length} verified agents found
          </p>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-52 bg-gray-100 dark:bg-gray-800 rounded-2xl animate-pulse" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20 bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800">
            <p className="text-gray-400 text-sm">No agents found matching your criteria</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((agent, i) => (
              <AgentCard key={agent.id} agent={agent} index={i} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
