import { useRoute, useLocation } from "wouter";
import { motion } from "framer-motion";
import { ArrowLeft, Star, MapPin, Shield, Home, Clock, CheckCircle, Award } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useGetAgent, useListAgentReviews, getGetAgentQueryKey, getListAgentReviewsQueryKey } from "@workspace/api-client-react";

export default function AgentDetailPage() {
  const [match, params] = useRoute("/agents/:id");
  const [, navigate] = useLocation();
  const id = parseInt(params?.id ?? "0", 10);

  const { data: agent, isLoading } = useGetAgent(id, {
    query: { enabled: !!id, queryKey: getGetAgentQueryKey(id) },
  });
  const { data: reviews } = useListAgentReviews(id, {
    query: { enabled: !!id, queryKey: getListAgentReviewsQueryKey(id) },
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950 pt-24 pb-16 px-4">
        <div className="max-w-3xl mx-auto space-y-4">
          <div className="h-64 bg-gray-100 dark:bg-gray-800 rounded-2xl animate-pulse" />
        </div>
      </div>
    );
  }

  if (!agent) {
    return (
      <div className="min-h-screen pt-24 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-400">Agent not found</p>
          <Button onClick={() => navigate("/agents")} className="mt-4">Browse Agents</Button>
        </div>
      </div>
    );
  }

  const initials = agent.name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 pt-24 pb-16 px-4">
      <div className="max-w-3xl mx-auto">
        <button onClick={() => navigate("/agents")} className="flex items-center gap-2 text-gray-500 hover:text-gray-900 dark:hover:text-white mb-6 text-sm">
          <ArrowLeft className="w-4 h-4" />
          Back to Agents
        </button>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-5"
        >
          {/* Profile card */}
          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-6">
            <div className="flex items-start gap-5">
              <div className="relative">
                {agent.picture ? (
                  <img src={agent.picture} alt={agent.name} className="w-20 h-20 rounded-2xl object-cover" />
                ) : (
                  <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center text-white font-bold text-2xl">
                    {initials}
                  </div>
                )}
                {agent.isVerified && (
                  <div className="absolute -bottom-1.5 -right-1.5 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center border-2 border-white dark:border-gray-900">
                    <CheckCircle className="w-3.5 h-3.5 text-white fill-white" />
                  </div>
                )}
              </div>
              <div className="flex-1">
                <h1 className="text-xl font-bold text-gray-900 dark:text-white">{agent.name}</h1>
                <div className="flex items-center gap-2 mt-1 text-sm text-gray-500">
                  <MapPin className="w-3.5 h-3.5" />
                  {agent.city}, PIN {agent.pincode}
                </div>
                <div className="flex items-center gap-4 mt-3">
                  <div className="flex items-center gap-1">
                    <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                    <span className="font-bold text-gray-900 dark:text-white">{agent.rating.toFixed(1)}</span>
                    <span className="text-gray-400 text-sm">({agent.totalReviews} reviews)</span>
                  </div>
                  <div className="text-sm text-gray-400">{agent.completedJobs} jobs</div>
                </div>
                <div className="flex flex-wrap gap-2 mt-3">
                  {agent.isVerified && (
                    <span className="inline-flex items-center gap-1 text-xs bg-green-50 dark:bg-green-950 text-green-700 dark:text-green-400 px-2.5 py-1 rounded-full font-medium">
                      <Shield className="w-3 h-3" />
                      Verified
                    </span>
                  )}
                  {agent.offerHomeVisit && (
                    <span className="inline-flex items-center gap-1 text-xs bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-400 px-2.5 py-1 rounded-full font-medium">
                      <Home className="w-3 h-3" />
                      Home Visit Available
                    </span>
                  )}
                  {agent.verificationBadges.map((badge, i) => (
                    <span key={i} className="inline-flex items-center gap-1 text-xs bg-purple-50 dark:bg-purple-950 text-purple-700 dark:text-purple-400 px-2.5 py-1 rounded-full font-medium">
                      <Award className="w-3 h-3" />
                      {badge}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {agent.bio && (
              <p className="mt-5 text-sm text-gray-600 dark:text-gray-400 leading-relaxed border-t border-gray-100 dark:border-gray-800 pt-4">
                {agent.bio}
              </p>
            )}

            <div className="mt-5 grid grid-cols-3 gap-3">
              <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-3 text-center">
                <div className="text-lg font-bold text-gray-900 dark:text-white">{agent.completedJobs}</div>
                <div className="text-xs text-gray-400">Jobs Done</div>
              </div>
              <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-3 text-center">
                <div className="text-lg font-bold text-gray-900 dark:text-white">{agent.responseTimeMinutes}m</div>
                <div className="text-xs text-gray-400">Response Time</div>
              </div>
              <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-3 text-center">
                <div className="text-lg font-bold text-gray-900 dark:text-white">{agent.rating.toFixed(1)}</div>
                <div className="text-xs text-gray-400">Rating</div>
              </div>
            </div>
          </div>

          {/* Services */}
          {agent.services.length > 0 && (
            <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-6">
              <h2 className="font-semibold text-gray-900 dark:text-white mb-3">Services Offered</h2>
              <div className="flex flex-wrap gap-2">
                {agent.services.map((s, i) => (
                  <span key={i} className="text-sm bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 px-3 py-1.5 rounded-lg">
                    {s}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Reviews */}
          {(reviews ?? []).length > 0 && (
            <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-6">
              <h2 className="font-semibold text-gray-900 dark:text-white mb-4">Customer Reviews</h2>
              <div className="space-y-4">
                {(reviews ?? []).slice(0, 5).map((review, i) => (
                  <div key={i} className="border-b border-gray-50 dark:border-gray-800 pb-4 last:border-0 last:pb-0">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-medium text-gray-900 dark:text-white">{review.userName}</span>
                      <div className="flex items-center gap-1">
                        {Array.from({ length: review.rating }).map((_, si) => (
                          <Star key={si} className="w-3 h-3 text-amber-400 fill-amber-400" />
                        ))}
                      </div>
                    </div>
                    <p className="text-xs text-gray-400 mb-1">{review.serviceName}</p>
                    {review.comment && <p className="text-sm text-gray-600 dark:text-gray-400">{review.comment}</p>}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Book CTA */}
          <Button
            onClick={() => navigate(`/book/${agent.id}`)}
            className="w-full bg-primary text-white rounded-xl py-4 text-base font-semibold shadow-lg shadow-blue-500/20"
            data-testid="button-book-agent"
          >
            Book This Agent
          </Button>
        </motion.div>
      </div>
    </div>
  );
}
