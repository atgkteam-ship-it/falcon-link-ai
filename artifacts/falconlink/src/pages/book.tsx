import { useState } from "react";
import { useRoute, useLocation } from "wouter";
import { motion } from "framer-motion";
import { ArrowLeft, Calendar, Clock, Home, MapPin, CheckCircle, DollarSign } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useGetAgent, useListServices, useCreateBooking, getListBookingsQueryKey, getGetAgentQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

const TIME_SLOTS = ["09:00 AM", "10:00 AM", "11:00 AM", "12:00 PM", "02:00 PM", "03:00 PM", "04:00 PM", "05:00 PM"];

export default function BookPage() {
  const [match, params] = useRoute("/book/:agentId");
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const agentId = parseInt(params?.agentId ?? "0", 10);

  const [serviceId, setServiceId] = useState<number | null>(null);
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [isHomeVisit, setIsHomeVisit] = useState(false);
  const [address, setAddress] = useState("");
  const [notes, setNotes] = useState("");

  const { data: agent } = useGetAgent(agentId, {
    query: { enabled: !!agentId, queryKey: getGetAgentQueryKey(agentId) },
  });
  const { data: services } = useListServices();
  const createBooking = useCreateBooking();

  const selectedService = services?.find(s => s.id === serviceId);
  const totalPrice = selectedService
    ? selectedService.minPrice + (isHomeVisit && agent?.homeVisitPrice ? agent.homeVisitPrice : 0)
    : 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!serviceId || !date || !time) {
      toast({ title: "Please fill all required fields", variant: "destructive" });
      return;
    }

    createBooking.mutate(
      {
        data: {
          agentId,
          serviceId,
          scheduledDate: date,
          scheduledTime: time,
          isHomeVisit,
          address: isHomeVisit ? address : null,
          notes: notes || null,
        },
      },
      {
        onSuccess: (booking) => {
          queryClient.invalidateQueries({ queryKey: getListBookingsQueryKey() });
          toast({ title: "Booking confirmed!", description: "Your agent will contact you shortly." });
          navigate(`/bookings/${booking.id}`);
        },
        onError: () => {
          toast({ title: "Booking failed", description: "Please try again.", variant: "destructive" });
        },
      }
    );
  };

  // Get minimum date (today)
  const today = new Date().toISOString().split("T")[0];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 pt-24 pb-16 px-4">
      <div className="max-w-xl mx-auto">
        <button onClick={() => navigate(`/agents/${agentId}`)} className="flex items-center gap-2 text-gray-500 hover:text-gray-900 dark:hover:text-white mb-6 text-sm">
          <ArrowLeft className="w-4 h-4" />
          Back to Agent
        </button>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Book Service</h1>
          {agent && (
            <p className="text-gray-500 dark:text-gray-400 text-sm mb-6">
              Booking with <span className="font-medium text-gray-900 dark:text-white">{agent.name}</span> · {agent.city}
            </p>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Service selection */}
            <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-5">
              <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-3">Select Service</label>
              <div className="grid grid-cols-1 gap-2 max-h-64 overflow-y-auto">
                {(services ?? []).map(s => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setServiceId(s.id)}
                    className={`flex items-center justify-between p-3 rounded-xl border text-left transition-colors ${
                      serviceId === s.id
                        ? "border-primary bg-blue-50 dark:bg-blue-950/50"
                        : "border-gray-100 dark:border-gray-800 hover:border-gray-200 dark:hover:border-gray-700"
                    }`}
                    data-testid={`button-service-${s.id}`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-xl">{s.icon}</span>
                      <span className="text-sm font-medium text-gray-900 dark:text-white">{s.name}</span>
                    </div>
                    <span className="text-xs text-primary font-semibold">₹{s.minPrice}+</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Date & Time */}
            <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-5">
              <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-3">
                <Calendar className="w-4 h-4 inline mr-2 text-primary" />
                Pick Date & Time
              </label>
              <input
                type="date"
                value={date}
                min={today}
                onChange={e => setDate(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white text-sm mb-3 focus:outline-none focus:border-primary"
                required
                data-testid="input-date"
              />
              <div className="grid grid-cols-4 gap-2">
                {TIME_SLOTS.map(slot => (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => setTime(slot)}
                    className={`py-2 rounded-lg text-xs font-medium transition-colors ${
                      time === slot
                        ? "bg-primary text-white"
                        : "bg-gray-50 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700"
                    }`}
                    data-testid={`button-time-${slot.replace(/\s+/g, "")}`}
                  >
                    {slot}
                  </button>
                ))}
              </div>
            </div>

            {/* Home visit toggle */}
            {agent?.offerHomeVisit && (
              <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <Home className="w-4 h-4 text-blue-600" />
                      <span className="text-sm font-semibold text-gray-900 dark:text-white">Home Visit</span>
                      {agent.homeVisitPrice && (
                        <span className="text-xs bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-400 px-2 py-0.5 rounded-full">+₹{agent.homeVisitPrice}</span>
                      )}
                    </div>
                    <p className="text-xs text-gray-400 mt-1">Agent visits your home or office</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsHomeVisit(h => !h)}
                    className={`w-12 h-6 rounded-full transition-colors ${isHomeVisit ? "bg-primary" : "bg-gray-200 dark:bg-gray-700"}`}
                    data-testid="button-toggle-home-visit"
                  >
                    <div className={`w-4 h-4 bg-white rounded-full transition-transform mx-1 ${isHomeVisit ? "translate-x-6" : "translate-x-0"}`} />
                  </button>
                </div>
                {isHomeVisit && (
                  <div className="mt-4">
                    <div className="flex items-center gap-2 mb-2">
                      <MapPin className="w-4 h-4 text-gray-400" />
                      <span className="text-sm text-gray-600 dark:text-gray-400">Your address</span>
                    </div>
                    <input
                      type="text"
                      value={address}
                      onChange={e => setAddress(e.target.value)}
                      placeholder="Enter full address..."
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white text-sm focus:outline-none focus:border-primary"
                      data-testid="input-address"
                    />
                  </div>
                )}
              </div>
            )}

            {/* Notes */}
            <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-5">
              <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">Additional Notes (optional)</label>
              <textarea
                value={notes}
                onChange={e => setNotes(e.target.value)}
                placeholder="Any specific requirements or questions..."
                rows={3}
                className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white text-sm resize-none focus:outline-none focus:border-primary"
                data-testid="input-notes"
              />
            </div>

            {/* Price summary */}
            {selectedService && (
              <div className="bg-blue-50 dark:bg-blue-950/30 rounded-2xl border border-blue-100 dark:border-blue-900 p-5">
                <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                  <DollarSign className="w-4 h-4 text-primary" />
                  Price Summary
                </h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between text-gray-600 dark:text-gray-400">
                    <span>{selectedService.name}</span>
                    <span>₹{selectedService.minPrice}</span>
                  </div>
                  {isHomeVisit && agent?.homeVisitPrice && (
                    <div className="flex justify-between text-gray-600 dark:text-gray-400">
                      <span>Home Visit Charge</span>
                      <span>₹{agent.homeVisitPrice}</span>
                    </div>
                  )}
                  <div className="flex justify-between font-bold text-gray-900 dark:text-white border-t border-blue-100 dark:border-blue-900 pt-2">
                    <span>Total</span>
                    <span>₹{totalPrice}</span>
                  </div>
                </div>
              </div>
            )}

            <Button
              type="submit"
              disabled={createBooking.isPending || !serviceId || !date || !time}
              className="w-full bg-primary text-white rounded-xl py-4 text-base font-semibold shadow-lg shadow-blue-500/20 disabled:opacity-50"
              data-testid="button-confirm-booking"
            >
              {createBooking.isPending ? "Confirming..." : "Confirm Booking"}
            </Button>
          </form>
        </motion.div>
      </div>
    </div>
  );
}
