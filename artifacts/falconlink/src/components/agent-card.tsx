import { motion } from "framer-motion";
import { Link } from "wouter";
import { Star, MapPin, Shield, Home, Clock, CheckCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface AgentCardProps {
  agent: {
    id: number;
    name: string;
    picture?: string | null;
    city: string;
    services: string[];
    rating: number;
    totalReviews: number;
    completedJobs: number;
    isVerified: boolean;
    offerHomeVisit: boolean;
    homeVisitPrice?: number | null;
    responseTimeMinutes: number;
    verificationBadges: string[];
  };
  distanceKm?: number;
  index?: number;
}

export default function AgentCard({ agent, distanceKm, index = 0 }: AgentCardProps) {
  const initials = agent.name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.4 }}
      className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-5 hover:shadow-lg hover:shadow-blue-500/5 transition-all duration-300 hover:-translate-y-0.5"
    >
      <div className="flex items-start gap-4">
        {/* Avatar */}
        <div className="relative flex-shrink-0">
          {agent.picture ? (
            <img
              src={agent.picture}
              alt={agent.name}
              className="w-14 h-14 rounded-xl object-cover"
            />
          ) : (
            <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center text-white font-bold text-lg">
              {initials}
            </div>
          )}
          {agent.isVerified && (
            <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-green-500 rounded-full flex items-center justify-center border-2 border-white dark:border-gray-900">
              <CheckCircle className="w-3 h-3 text-white fill-white" />
            </div>
          )}
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="font-semibold text-gray-900 dark:text-white text-sm">{agent.name}</h3>
              <div className="flex items-center gap-1 mt-0.5">
                <MapPin className="w-3 h-3 text-gray-400" />
                <span className="text-xs text-gray-500">{agent.city}</span>
                {distanceKm !== undefined && (
                  <span className="text-xs text-blue-500 font-medium ml-1">{distanceKm} km away</span>
                )}
              </div>
            </div>
            <div className="flex items-center gap-1 flex-shrink-0">
              <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
              <span className="text-sm font-semibold text-gray-900 dark:text-white">{agent.rating.toFixed(1)}</span>
              <span className="text-xs text-gray-400">({agent.totalReviews})</span>
            </div>
          </div>

          {/* Badges */}
          <div className="flex flex-wrap gap-1.5 mt-2">
            {agent.isVerified && (
              <span className="inline-flex items-center gap-1 text-xs bg-green-50 dark:bg-green-950 text-green-700 dark:text-green-400 px-2 py-0.5 rounded-full font-medium">
                <Shield className="w-2.5 h-2.5" />
                Verified
              </span>
            )}
            {agent.offerHomeVisit && (
              <span className="inline-flex items-center gap-1 text-xs bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-400 px-2 py-0.5 rounded-full font-medium">
                <Home className="w-2.5 h-2.5" />
                Home Visit
              </span>
            )}
            <span className="inline-flex items-center gap-1 text-xs bg-gray-50 dark:bg-gray-800 text-gray-600 dark:text-gray-400 px-2 py-0.5 rounded-full">
              <Clock className="w-2.5 h-2.5" />
              {agent.responseTimeMinutes}min response
            </span>
          </div>

          {/* Services */}
          {agent.services.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-1">
              {agent.services.slice(0, 3).map((s, i) => (
                <span key={i} className="text-xs text-gray-500 dark:text-gray-400 bg-gray-50 dark:bg-gray-800 px-2 py-0.5 rounded-md">
                  {s}
                </span>
              ))}
              {agent.services.length > 3 && (
                <span className="text-xs text-gray-400 px-2 py-0.5">+{agent.services.length - 3} more</span>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Stats + CTA */}
      <div className="mt-4 pt-4 border-t border-gray-50 dark:border-gray-800 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="text-center">
            <div className="text-sm font-bold text-gray-900 dark:text-white">{agent.completedJobs}</div>
            <div className="text-xs text-gray-400">Jobs done</div>
          </div>
          {agent.offerHomeVisit && agent.homeVisitPrice && (
            <div className="text-center">
              <div className="text-sm font-bold text-gray-900 dark:text-white">+₹{agent.homeVisitPrice}</div>
              <div className="text-xs text-gray-400">Home visit</div>
            </div>
          )}
        </div>
        <Link href={`/agents/${agent.id}`}>
          <Button size="sm" className="bg-primary hover:bg-primary/90 text-white rounded-lg text-xs px-4">
            View Profile
          </Button>
        </Link>
      </div>
    </motion.div>
  );
}
