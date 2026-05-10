import { useRoute, useLocation } from "wouter";
import { motion } from "framer-motion";
import { ArrowLeft, Clock, DollarSign, FileText, CheckCircle, Star, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useGetService, useListAgents } from "@workspace/api-client-react";
import AgentCard from "@/components/agent-card";

export default function ServiceDetailPage() {
  const [match, params] = useRoute("/services/:id");
  const [, navigate] = useLocation();
  const id = parseInt(params?.id ?? "0", 10);

  const { data: service, isLoading } = useGetService(id, {
    query: { enabled: !!id, queryKey: ["service", id] },
  });
  const { data: agents } = useListAgents();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950 pt-24 pb-16 px-4">
        <div className="max-w-4xl mx-auto space-y-4">
          <div className="h-10 w-48 bg-gray-100 dark:bg-gray-800 rounded-xl animate-pulse" />
          <div className="h-64 bg-gray-100 dark:bg-gray-800 rounded-2xl animate-pulse" />
        </div>
      </div>
    );
  }

  if (!service) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950 pt-24 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-400">Service not found</p>
          <Button onClick={() => navigate("/services")} className="mt-4">Browse Services</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 pt-24 pb-16 px-4">
      <div className="max-w-4xl mx-auto">
        <button onClick={() => navigate("/services")} className="flex items-center gap-2 text-gray-500 hover:text-gray-900 dark:hover:text-white mb-6 text-sm">
          <ArrowLeft className="w-4 h-4" />
          Back to Services
        </button>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          {/* Header card */}
          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-8">
            <div className="flex items-start gap-6">
              <div className="text-5xl">{service.icon}</div>
              <div className="flex-1">
                <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white">{service.name}</h1>
                {service.nameHindi && <p className="text-gray-400 mt-1">{service.nameHindi}</p>}
                <p className="text-gray-600 dark:text-gray-400 mt-3 leading-relaxed">{service.description}</p>
                <div className="flex flex-wrap gap-4 mt-5">
                  <div className="flex items-center gap-2 bg-gray-50 dark:bg-gray-800 rounded-xl px-4 py-2">
                    <DollarSign className="w-4 h-4 text-green-600" />
                    <span className="text-sm font-semibold text-gray-900 dark:text-white">₹{service.minPrice} – ₹{service.maxPrice}</span>
                  </div>
                  <div className="flex items-center gap-2 bg-gray-50 dark:bg-gray-800 rounded-xl px-4 py-2">
                    <Clock className="w-4 h-4 text-blue-600" />
                    <span className="text-sm font-semibold text-gray-900 dark:text-white">{service.estimatedDays} business days</span>
                  </div>
                  <div className="flex items-center gap-2 bg-gray-50 dark:bg-gray-800 rounded-xl px-4 py-2">
                    <Users className="w-4 h-4 text-purple-600" />
                    <span className="text-sm font-semibold text-gray-900 dark:text-white">{service.totalBookings.toLocaleString()} bookings</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Required Documents */}
          {service.requiredDocuments.length > 0 && (
            <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-6">
              <div className="flex items-center gap-2 mb-4">
                <FileText className="w-5 h-5 text-primary" />
                <h2 className="font-semibold text-gray-900 dark:text-white">Required Documents</h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {service.requiredDocuments.map((doc, i) => (
                  <div key={i} className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                    <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
                    {doc}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Agents for this service */}
          <div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Available Agents</h2>
            {(agents ?? []).length === 0 ? (
              <div className="text-center py-10 bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800">
                <p className="text-gray-400 text-sm">No agents available right now</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {(agents ?? []).slice(0, 4).map((agent, i) => (
                  <AgentCard key={agent.id} agent={agent} index={i} />
                ))}
              </div>
            )}
          </div>

          <Button
            onClick={() => navigate("/agents")}
            className="w-full bg-primary text-white rounded-xl py-4 text-base font-semibold"
            data-testid="button-find-agents"
          >
            Find All Agents for This Service
          </Button>
        </motion.div>
      </div>
    </div>
  );
}
