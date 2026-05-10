import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { Calendar, Clock, MapPin, ChevronRight, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useListBookings, getListBookingsQueryKey } from "@workspace/api-client-react";

const STATUS_CONFIG: Record<string, { label: string; color: string; bg: string }> = {
  pending: { label: "Pending", color: "text-amber-700 dark:text-amber-400", bg: "bg-amber-50 dark:bg-amber-950/50" },
  confirmed: { label: "Confirmed", color: "text-blue-700 dark:text-blue-400", bg: "bg-blue-50 dark:bg-blue-950/50" },
  in_progress: { label: "In Progress", color: "text-purple-700 dark:text-purple-400", bg: "bg-purple-50 dark:bg-purple-950/50" },
  completed: { label: "Completed", color: "text-green-700 dark:text-green-400", bg: "bg-green-50 dark:bg-green-950/50" },
  cancelled: { label: "Cancelled", color: "text-gray-500", bg: "bg-gray-100 dark:bg-gray-800" },
};

export default function BookingsPage() {
  const [, navigate] = useLocation();
  const { data: bookings, isLoading } = useListBookings();

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 pt-24 pb-16 px-4">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">My Bookings</h1>
            <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">Track all your service bookings</p>
          </div>
          <Button onClick={() => navigate("/services")} className="bg-primary text-white rounded-xl">
            <Plus className="w-4 h-4 mr-2" />
            New Booking
          </Button>
        </div>

        {isLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-28 bg-gray-100 dark:bg-gray-800 rounded-2xl animate-pulse" />
            ))}
          </div>
        ) : (bookings ?? []).length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-20 bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800"
          >
            <div className="w-16 h-16 bg-gray-50 dark:bg-gray-800 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Calendar className="w-8 h-8 text-gray-300 dark:text-gray-600" />
            </div>
            <h3 className="text-gray-900 dark:text-white font-semibold mb-2">No bookings yet</h3>
            <p className="text-gray-400 text-sm mb-6">Book your first government service agent today</p>
            <Button onClick={() => navigate("/services")} className="bg-primary text-white rounded-xl">
              Browse Services
            </Button>
          </motion.div>
        ) : (
          <div className="space-y-3">
            {(bookings ?? []).map((booking, i) => {
              const cfg = STATUS_CONFIG[booking.status] ?? STATUS_CONFIG.pending;
              return (
                <motion.div
                  key={booking.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  onClick={() => navigate(`/bookings/${booking.id}`)}
                  className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-5 cursor-pointer hover:shadow-md hover:shadow-blue-500/5 transition-all hover:-translate-y-0.5"
                  data-testid={`card-booking-${booking.id}`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <div className="text-3xl">{booking.service?.icon ?? "📄"}</div>
                      <div>
                        <div className="font-semibold text-gray-900 dark:text-white text-sm">
                          {booking.service?.name ?? "Service"}
                        </div>
                        <div className="text-xs text-gray-400 mt-0.5">
                          with {booking.agent?.name ?? "Agent"}
                        </div>
                        <div className="flex items-center gap-3 mt-2">
                          <div className="flex items-center gap-1 text-xs text-gray-500">
                            <Calendar className="w-3 h-3" />
                            {booking.scheduledDate}
                          </div>
                          <div className="flex items-center gap-1 text-xs text-gray-500">
                            <Clock className="w-3 h-3" />
                            {booking.scheduledTime}
                          </div>
                          {booking.isHomeVisit && (
                            <div className="flex items-center gap-1 text-xs text-blue-500">
                              <MapPin className="w-3 h-3" />
                              Home Visit
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-2 flex-shrink-0">
                      <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${cfg.bg} ${cfg.color}`}>
                        {cfg.label}
                      </span>
                      <div className="text-sm font-bold text-gray-900 dark:text-white">₹{booking.totalPrice}</div>
                      <ChevronRight className="w-4 h-4 text-gray-300" />
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
