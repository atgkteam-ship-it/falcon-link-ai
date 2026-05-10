import { motion } from "framer-motion";
import { Link } from "wouter";
import { Clock, TrendingUp } from "lucide-react";

interface ServiceCardProps {
  service: {
    id: number;
    name: string;
    nameHindi?: string | null;
    description: string;
    icon: string;
    estimatedDays: number;
    minPrice: number;
    maxPrice: number;
    isPopular: boolean;
    totalBookings: number;
  };
  index?: number;
}

export default function ServiceCard({ service, index = 0 }: ServiceCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: index * 0.06, duration: 0.35 }}
    >
      <Link href={`/services/${service.id}`}>
        <div className="group bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-5 hover:shadow-lg hover:shadow-blue-500/5 hover:border-blue-200 dark:hover:border-blue-800 transition-all duration-300 cursor-pointer hover:-translate-y-0.5">
          {/* Icon + popular badge */}
          <div className="flex items-start justify-between mb-3">
            <div className="text-3xl">{service.icon}</div>
            {service.isPopular && (
              <div className="flex items-center gap-1 text-xs bg-orange-50 dark:bg-orange-950 text-orange-600 dark:text-orange-400 px-2 py-0.5 rounded-full font-medium">
                <TrendingUp className="w-3 h-3" />
                Popular
              </div>
            )}
          </div>

          {/* Name */}
          <h3 className="font-semibold text-gray-900 dark:text-white text-sm group-hover:text-primary transition-colors">
            {service.name}
          </h3>
          {service.nameHindi && (
            <p className="text-xs text-gray-400 mt-0.5">{service.nameHindi}</p>
          )}

          {/* Description */}
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-2 line-clamp-2">
            {service.description}
          </p>

          {/* Meta */}
          <div className="mt-4 flex items-center justify-between">
            <div className="flex items-center gap-1 text-xs text-gray-400">
              <Clock className="w-3 h-3" />
              {service.estimatedDays} days
            </div>
            <div className="text-xs font-semibold text-primary">
              ₹{service.minPrice} – ₹{service.maxPrice}
            </div>
          </div>

          <div className="mt-2 text-xs text-gray-400">
            {service.totalBookings.toLocaleString()} bookings
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
