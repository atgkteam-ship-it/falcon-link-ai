import { useState } from "react";
import { useRoute, useLocation } from "wouter";
import { motion } from "framer-motion";
import { ArrowLeft, Calendar, Clock, MapPin, Star, CheckCircle, Phone, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  useGetBooking,
  useUpdateBooking,
  useCreateReview,
  getGetBookingQueryKey,
  getListBookingsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

const TIMELINE = [
  { status: "pending", label: "Booking Received", desc: "Your request is pending agent confirmation" },
  { status: "confirmed", label: "Confirmed", desc: "Agent confirmed your booking" },
  { status: "in_progress", label: "In Progress", desc: "Agent is working on your service" },
  { status: "completed", label: "Completed", desc: "Service completed successfully" },
];

const STATUS_ORDER = ["pending", "confirmed", "in_progress", "completed"];

export default function BookingDetailPage() {
  const [match, params] = useRoute("/bookings/:id");
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const id = parseInt(params?.id ?? "0", 10);

  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [showReview, setShowReview] = useState(false);

  const { data: booking, isLoading } = useGetBooking(id, {
    query: { enabled: !!id, queryKey: getGetBookingQueryKey(id) },
  });
  const cancelBooking = useUpdateBooking();
  const createReview = useCreateReview();

  const currentStatusIndex = STATUS_ORDER.indexOf(booking?.status ?? "pending");

  const handleCancel = () => {
    cancelBooking.mutate(
      { id, data: { status: "cancelled" } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetBookingQueryKey(id) });
          queryClient.invalidateQueries({ queryKey: getListBookingsQueryKey() });
          toast({ title: "Booking cancelled" });
        },
      }
    );
  };

  const handleReview = () => {
    if (!rating || !booking) return;
    createReview.mutate(
      { data: { agentId: booking.agentId, bookingId: id, rating, comment: comment || null } },
      {
        onSuccess: () => {
          toast({ title: "Review submitted! Thank you." });
          setShowReview(false);
        },
      }
    );
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950 pt-24 px-4">
        <div className="max-w-2xl mx-auto">
          <div className="h-64 bg-gray-100 dark:bg-gray-800 rounded-2xl animate-pulse" />
        </div>
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="min-h-screen pt-24 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-400">Booking not found</p>
          <Button onClick={() => navigate("/bookings")} className="mt-4">My Bookings</Button>
        </div>
      </div>
    );
  }

  const statusCfg: Record<string, { color: string; bg: string }> = {
    pending: { color: "text-amber-700 dark:text-amber-400", bg: "bg-amber-50 dark:bg-amber-950/50" },
    confirmed: { color: "text-blue-700 dark:text-blue-400", bg: "bg-blue-50 dark:bg-blue-950/50" },
    in_progress: { color: "text-purple-700 dark:text-purple-400", bg: "bg-purple-50 dark:bg-purple-950/50" },
    completed: { color: "text-green-700 dark:text-green-400", bg: "bg-green-50 dark:bg-green-950/50" },
    cancelled: { color: "text-gray-500", bg: "bg-gray-100 dark:bg-gray-800" },
  };
  const cfg = statusCfg[booking.status] ?? statusCfg.pending;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 pt-24 pb-16 px-4">
      <div className="max-w-2xl mx-auto">
        <button onClick={() => navigate("/bookings")} className="flex items-center gap-2 text-gray-500 hover:text-gray-900 dark:hover:text-white mb-6 text-sm">
          <ArrowLeft className="w-4 h-4" />
          Back to Bookings
        </button>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-5"
        >
          {/* Status header */}
          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-6">
            <div className="flex items-center justify-between mb-4">
              <h1 className="text-xl font-bold text-gray-900 dark:text-white">Booking #{booking.id}</h1>
              <span className={`text-sm font-medium px-3 py-1.5 rounded-xl capitalize ${cfg.bg} ${cfg.color}`}>
                {booking.status.replace("_", " ")}
              </span>
            </div>

            <div className="flex items-center gap-4 text-sm text-gray-600 dark:text-gray-400">
              <div className="flex items-center gap-1.5">
                <Calendar className="w-4 h-4" />
                {booking.scheduledDate}
              </div>
              <div className="flex items-center gap-1.5">
                <Clock className="w-4 h-4" />
                {booking.scheduledTime}
              </div>
              {booking.isHomeVisit && (
                <div className="flex items-center gap-1.5 text-blue-500">
                  <MapPin className="w-4 h-4" />
                  Home Visit
                </div>
              )}
            </div>

            {booking.address && (
              <div className="mt-3 text-sm text-gray-500 dark:text-gray-400 bg-gray-50 dark:bg-gray-800 rounded-xl p-3">
                <MapPin className="w-3.5 h-3.5 inline mr-1.5 text-gray-400" />
                {booking.address}
              </div>
            )}
          </div>

          {/* Service + Agent */}
          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-6">
            <div className="flex gap-4 items-center">
              <div className="text-4xl">{booking.service?.icon ?? "📄"}</div>
              <div className="flex-1">
                <div className="font-semibold text-gray-900 dark:text-white">{booking.service?.name}</div>
                <div className="text-sm text-gray-500 mt-0.5">with {booking.agent?.name} · {booking.agent?.city}</div>
              </div>
              <div className="text-xl font-bold text-gray-900 dark:text-white">₹{booking.totalPrice}</div>
            </div>
            {booking.notes && (
              <p className="mt-4 text-sm text-gray-500 dark:text-gray-400 bg-gray-50 dark:bg-gray-800 rounded-xl p-3">
                {booking.notes}
              </p>
            )}
          </div>

          {/* Status Timeline */}
          {booking.status !== "cancelled" && (
            <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-6">
              <h2 className="font-semibold text-gray-900 dark:text-white mb-5">Progress</h2>
              <div className="space-y-4">
                {TIMELINE.map((step, i) => {
                  const isDone = i <= currentStatusIndex;
                  const isCurrent = i === currentStatusIndex;
                  return (
                    <div key={step.status} className="flex items-start gap-4">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 transition-all ${
                        isDone ? "bg-primary" : "bg-gray-100 dark:bg-gray-800"
                      }`}>
                        {isDone ? (
                          <CheckCircle className="w-4 h-4 text-white fill-white" />
                        ) : (
                          <div className="w-2 h-2 bg-gray-300 dark:bg-gray-600 rounded-full" />
                        )}
                      </div>
                      <div className="flex-1 pt-1">
                        <div className={`text-sm font-medium ${isDone ? "text-gray-900 dark:text-white" : "text-gray-400"}`}>
                          {step.label}
                          {isCurrent && <span className="ml-2 text-xs text-primary font-normal">(Current)</span>}
                        </div>
                        <div className="text-xs text-gray-400 mt-0.5">{step.desc}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-3">
            {booking.status === "completed" && !showReview && (
              <Button
                onClick={() => setShowReview(true)}
                className="flex-1 bg-primary text-white rounded-xl"
                data-testid="button-leave-review"
              >
                <Star className="w-4 h-4 mr-2" />
                Leave Review
              </Button>
            )}
            {(booking.status === "pending" || booking.status === "confirmed") && (
              <Button
                onClick={handleCancel}
                variant="outline"
                className="flex-1 border-red-200 text-red-600 hover:bg-red-50 rounded-xl"
                disabled={cancelBooking.isPending}
                data-testid="button-cancel-booking"
              >
                Cancel Booking
              </Button>
            )}
          </div>

          {/* Review form */}
          {showReview && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-6"
            >
              <h2 className="font-semibold text-gray-900 dark:text-white mb-4">Rate Your Experience</h2>
              <div className="flex gap-2 mb-4">
                {[1, 2, 3, 4, 5].map(r => (
                  <button key={r} onClick={() => setRating(r)} data-testid={`button-star-${r}`}>
                    <Star className={`w-7 h-7 transition-colors ${r <= rating ? "text-amber-400 fill-amber-400" : "text-gray-200 dark:text-gray-700"}`} />
                  </button>
                ))}
              </div>
              <textarea
                value={comment}
                onChange={e => setComment(e.target.value)}
                placeholder="Share your experience (optional)..."
                rows={3}
                className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white text-sm resize-none focus:outline-none focus:border-primary mb-4"
                data-testid="input-review-comment"
              />
              <div className="flex gap-3">
                <Button
                  onClick={handleReview}
                  disabled={!rating || createReview.isPending}
                  className="flex-1 bg-primary text-white rounded-xl"
                  data-testid="button-submit-review"
                >
                  {createReview.isPending ? "Submitting..." : "Submit Review"}
                </Button>
                <Button
                  onClick={() => setShowReview(false)}
                  variant="outline"
                  className="rounded-xl"
                >
                  Cancel
                </Button>
              </div>
            </motion.div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
