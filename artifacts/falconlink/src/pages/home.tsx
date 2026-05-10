import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { Search, ArrowRight, Shield, Clock, Star, MapPin, ChevronRight, Zap, Home as HomeIcon, CheckCircle, TrendingUp, Users, Award } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useGetPopularServices, useGetRecentActivity, useListAgents, useGetDashboardStats } from "@workspace/api-client-react";
import AgentCard from "@/components/agent-card";
import ServiceCard from "@/components/service-card";

const EXAMPLE_QUERIES = [
  "Mera PAN card banana hai",
  "Aadhaar me mobile number update",
  "Birth certificate urgently chahiye",
  "Driving license apply karna hai",
  "Passport ke liye help chahiye",
];

const HOW_IT_WORKS = [
  { icon: Search, title: "Search Your Service", desc: "Type in Hindi, English or Hinglish. Our AI understands your need instantly.", color: "bg-blue-50 text-blue-600 dark:bg-blue-950 dark:text-blue-400" },
  { icon: Users, title: "Browse Nearby Agents", desc: "See verified local agents with ratings, reviews and completion rates.", color: "bg-purple-50 text-purple-600 dark:bg-purple-950 dark:text-purple-400" },
  { icon: CheckCircle, title: "Book Instantly", desc: "Pick your time slot, choose home visit if needed, and confirm your booking.", color: "bg-green-50 text-green-600 dark:bg-green-950 dark:text-green-400" },
  { icon: Award, title: "Done & Delivered", desc: "Agent handles everything. Track progress, chat, and rate when complete.", color: "bg-orange-50 text-orange-600 dark:bg-orange-950 dark:text-orange-400" },
];

const REVIEWS = [
  { name: "Rahul Sharma", city: "Delhi", rating: 5, text: "PAN card banvana tha aur kuch din mein ho gaya! Agent ne sab documents collect kiye. Bahut acha service tha.", service: "PAN Card", avatar: "RS" },
  { name: "Priya Mehta", city: "Mumbai", rating: 5, text: "Aadhaar update ke liye 3 government offices ke chakkar laga chuki thi. FalconLink agent ne 2 din mein karwa diya!", service: "Aadhaar Update", avatar: "PM" },
  { name: "Amit Kumar", city: "Bangalore", rating: 5, text: "GST registration ke liye bahut helpfully explained kiya. Professional agent, reasonable price. Highly recommend!", service: "GST Registration", avatar: "AK" },
];

export default function Home() {
  const [, navigate] = useLocation();
  const [query, setQuery] = useState("");
  const [queryIndex, setQueryIndex] = useState(0);
  const [displayText, setDisplayText] = useState("");
  const [isTyping, setIsTyping] = useState(true);

  const { data: stats } = useGetDashboardStats();
  const { data: popularServices, isLoading: servicesLoading } = useGetPopularServices();
  const { data: agents, isLoading: agentsLoading } = useListAgents({ verified: true });
  const { data: activity } = useGetRecentActivity();

  // Typewriter effect
  useEffect(() => {
    const target = EXAMPLE_QUERIES[queryIndex];
    let i = 0;
    setDisplayText("");
    setIsTyping(true);

    const typeInterval = setInterval(() => {
      if (i < target.length) {
        setDisplayText(target.slice(0, i + 1));
        i++;
      } else {
        clearInterval(typeInterval);
        setIsTyping(false);
        setTimeout(() => {
          setQueryIndex(qi => (qi + 1) % EXAMPLE_QUERIES.length);
        }, 2200);
      }
    }, 65);

    return () => clearInterval(typeInterval);
  }, [queryIndex]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      navigate(`/search?q=${encodeURIComponent(query)}`);
    }
  };

  const statsData = [
    { value: `${(stats?.totalAgents ?? 500).toLocaleString()}+`, label: "Verified Agents" },
    { value: `${(stats?.citiesCovered ?? 50).toLocaleString()}+`, label: "Cities Covered" },
    { value: `${(stats?.completedBookings ?? 10000).toLocaleString()}+`, label: "Jobs Completed" },
    { value: `${(stats?.averageRating ?? 4.8).toFixed(1)}★`, label: "Avg Rating" },
  ];

  return (
    <div className="overflow-x-hidden">
      {/* ── HERO ── */}
      <section className="relative min-h-screen flex flex-col items-center justify-center px-4 pt-20 pb-16 bg-gradient-to-b from-blue-50/80 via-white to-white dark:from-gray-950 dark:via-gray-950 dark:to-gray-950 overflow-hidden">
        {/* Background decoration */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute top-20 left-1/4 w-96 h-96 bg-blue-400/10 rounded-full blur-3xl" />
          <div className="absolute bottom-20 right-1/4 w-80 h-80 bg-blue-600/8 rounded-full blur-3xl" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-px bg-gradient-to-r from-transparent via-blue-100 dark:via-blue-900/30 to-transparent" />
        </div>

        <div className="relative z-10 max-w-4xl mx-auto text-center">
          {/* Chip */}
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 bg-blue-50 dark:bg-blue-950/50 border border-blue-100 dark:border-blue-900 text-blue-700 dark:text-blue-300 text-xs font-medium px-3 py-1.5 rounded-full mb-6"
          >
            <Zap className="w-3 h-3 fill-current" />
            AI-Powered Government Services Marketplace
          </motion.div>

          {/* Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.6 }}
            className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold text-gray-900 dark:text-white leading-tight tracking-tight"
          >
            Government work{" "}
            <span className="text-primary relative">
              without the hassle.
              <svg className="absolute -bottom-2 left-0 w-full" viewBox="0 0 400 12" fill="none">
                <path d="M2 10 Q200 2 398 10" stroke="currentColor" strokeWidth="3" strokeLinecap="round" opacity="0.3"/>
              </svg>
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.6 }}
            className="mt-6 text-lg sm:text-xl text-gray-500 dark:text-gray-400 max-w-2xl mx-auto"
          >
            Connect with verified local agents instantly using AI. PAN card, Aadhaar, driving license — done right, done fast.
          </motion.p>

          {/* Search box */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.6 }}
            className="mt-10 max-w-2xl mx-auto"
          >
            <form onSubmit={handleSearch} className="relative">
              <div className="relative flex items-center bg-white dark:bg-gray-900 rounded-2xl shadow-xl shadow-blue-500/10 border border-gray-200 dark:border-gray-700 overflow-hidden">
                <Search className="absolute left-5 w-5 h-5 text-gray-400 pointer-events-none" />
                <input
                  type="text"
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                  placeholder={displayText || "Search any government service..."}
                  className="flex-1 pl-14 pr-4 py-5 bg-transparent text-gray-900 dark:text-white placeholder-gray-400 text-base focus:outline-none"
                  data-testid="input-hero-search"
                />
                <div className="pr-2">
                  <Button
                    type="submit"
                    className="bg-primary hover:bg-primary/90 text-white rounded-xl px-6 py-3 font-semibold shadow-md shadow-blue-500/20"
                    data-testid="button-hero-search"
                  >
                    Search
                    <ArrowRight className="ml-2 w-4 h-4" />
                  </Button>
                </div>
              </div>
            </form>

            {/* Quick suggestions */}
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
              <span className="text-xs text-gray-400">Try:</span>
              {EXAMPLE_QUERIES.slice(0, 3).map((q, i) => (
                <button
                  key={i}
                  onClick={() => { setQuery(q); navigate(`/search?q=${encodeURIComponent(q)}`); }}
                  className="text-xs bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 px-3 py-1 rounded-full hover:border-primary hover:text-primary transition-colors"
                >
                  {q}
                </button>
              ))}
            </div>
          </motion.div>

          {/* CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.6 }}
            className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <Button
              onClick={() => navigate("/search")}
              size="lg"
              className="bg-primary hover:bg-primary/90 text-white rounded-xl px-8 shadow-lg shadow-blue-500/25 font-semibold"
              data-testid="button-get-started"
            >
              Get Started Free
            </Button>
            <Button
              onClick={() => navigate("/agents")}
              size="lg"
              variant="outline"
              className="rounded-xl px-8 font-semibold border-gray-200 dark:border-gray-700"
              data-testid="button-find-agents"
            >
              <MapPin className="w-4 h-4 mr-2" />
              Find Nearby Agents
            </Button>
          </motion.div>

          {/* Trust indicators */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6, duration: 0.6 }}
            className="mt-12 flex flex-wrap items-center justify-center gap-6 text-sm text-gray-400"
          >
            <div className="flex items-center gap-2"><Shield className="w-4 h-4 text-green-500" /> Aadhaar Verified Agents</div>
            <div className="flex items-center gap-2"><Clock className="w-4 h-4 text-blue-500" /> Avg 30 min response</div>
            <div className="flex items-center gap-2"><Star className="w-4 h-4 text-amber-400 fill-amber-400" /> 4.8 average rating</div>
          </motion.div>
        </div>

        {/* Stats banner */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7, duration: 0.6 }}
          className="relative z-10 mt-16 w-full max-w-3xl mx-auto bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-xl shadow-blue-500/5 p-6"
        >
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {statsData.map((stat, i) => (
              <div key={i} className="text-center">
                <div className="text-2xl font-extrabold text-gray-900 dark:text-white">{stat.value}</div>
                <div className="text-xs text-gray-400 mt-1">{stat.label}</div>
              </div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* ── POPULAR SERVICES ── */}
      <section className="py-20 px-4 bg-gray-50/50 dark:bg-gray-950">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white">Popular Services</h2>
            <p className="mt-3 text-gray-500 dark:text-gray-400 max-w-xl mx-auto">The most-booked government services on FalconLink. Find what you need in seconds.</p>
          </motion.div>

          {servicesLoading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="h-40 bg-gray-100 dark:bg-gray-800 rounded-2xl animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {(popularServices ?? []).slice(0, 8).map((s, i) => (
                <ServiceCard
                  key={s.serviceId}
                  service={{
                    id: s.serviceId,
                    name: s.name,
                    description: "Professional assistance with documentation",
                    icon: s.icon,
                    estimatedDays: 7,
                    minPrice: 299,
                    maxPrice: 799,
                    isPopular: true,
                    totalBookings: s.bookings,
                  }}
                  index={i}
                />
              ))}
            </div>
          )}

          <div className="text-center mt-8">
            <Button variant="outline" onClick={() => navigate("/services")} className="rounded-xl">
              View All Services <ChevronRight className="ml-1 w-4 h-4" />
            </Button>
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section className="py-20 px-4 bg-white dark:bg-gray-950">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-14"
          >
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white">How It Works</h2>
            <p className="mt-3 text-gray-500 dark:text-gray-400">From search to completion in 4 simple steps</p>
          </motion.div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {HOW_IT_WORKS.map((step, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="relative text-center"
              >
                <div className={`w-14 h-14 ${step.color} rounded-2xl flex items-center justify-center mx-auto mb-4`}>
                  <step.icon className="w-7 h-7" />
                </div>
                <div className="absolute top-7 left-[calc(50%+28px)] right-0 h-px bg-gray-100 dark:bg-gray-800 hidden lg:block last:hidden" />
                <div className="w-6 h-6 bg-gray-100 dark:bg-gray-800 rounded-full text-xs font-bold text-gray-500 flex items-center justify-center mx-auto mb-3">
                  {i + 1}
                </div>
                <h3 className="font-semibold text-gray-900 dark:text-white mb-2">{step.title}</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed">{step.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── AI ASSISTANT DEMO ── */}
      <section className="py-20 px-4 bg-gradient-to-br from-blue-600 to-blue-800 dark:from-blue-900 dark:to-gray-950">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <div className="inline-flex items-center gap-2 bg-white/10 text-white/90 text-xs px-3 py-1.5 rounded-full mb-4">
                <Zap className="w-3 h-3" />
                Powered by Gemini AI
              </div>
              <h2 className="text-3xl md:text-4xl font-bold text-white">AI that speaks your language</h2>
              <p className="mt-4 text-blue-100 text-lg">Just type what you need in Hindi, English, or Hinglish. Our AI instantly understands, explains the process, and connects you with the right agent.</p>
              <Button
                onClick={() => navigate("/search")}
                className="mt-8 bg-white text-blue-700 hover:bg-blue-50 rounded-xl px-8 font-semibold shadow-lg"
              >
                Try AI Search <ArrowRight className="ml-2 w-4 h-4" />
              </Button>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl overflow-hidden"
            >
              {/* Chat header */}
              <div className="bg-gray-50 dark:bg-gray-800 px-5 py-3 border-b border-gray-100 dark:border-gray-700 flex items-center gap-3">
                <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                  <Zap className="w-4 h-4 text-white fill-white" />
                </div>
                <div>
                  <div className="text-sm font-semibold text-gray-900 dark:text-white">FalconLink AI</div>
                  <div className="text-xs text-green-500 flex items-center gap-1"><span className="w-1.5 h-1.5 bg-green-500 rounded-full inline-block"></span>Online</div>
                </div>
              </div>
              {/* Chat body */}
              <div className="p-5 space-y-4">
                <div className="flex justify-end">
                  <div className="bg-primary text-white text-sm px-4 py-2.5 rounded-2xl rounded-tr-sm max-w-xs">
                    Mera PAN card banana hai, kya document chahiye?
                  </div>
                </div>
                <div className="flex gap-3">
                  <div className="w-8 h-8 bg-blue-50 dark:bg-blue-950 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Zap className="w-4 h-4 text-primary" />
                  </div>
                  <div className="bg-gray-50 dark:bg-gray-800 text-gray-700 dark:text-gray-300 text-sm px-4 py-3 rounded-2xl rounded-tl-sm max-w-xs">
                    <p className="font-medium text-gray-900 dark:text-white mb-2">PAN Card ke liye ye documents chahiye:</p>
                    <ul className="space-y-1 text-xs">
                      {["Aadhaar Card", "Passport size photo", "Date of birth proof", "Address proof"].map((doc, i) => (
                        <li key={i} className="flex items-center gap-2">
                          <CheckCircle className="w-3 h-3 text-green-500 flex-shrink-0" />
                          {doc}
                        </li>
                      ))}
                    </ul>
                    <p className="mt-2 text-xs text-blue-600 dark:text-blue-400 font-medium">Est. cost: ₹299 | Time: 3-5 days</p>
                  </div>
                </div>
              </div>
              <div className="px-5 pb-5">
                <div className="bg-gray-50 dark:bg-gray-800 rounded-xl px-4 py-3 flex items-center gap-3">
                  <input readOnly placeholder="Type your query here..." className="flex-1 bg-transparent text-sm text-gray-400 outline-none" />
                  <Button size="sm" className="bg-primary text-white rounded-lg" onClick={() => navigate("/search")}>
                    Ask AI
                  </Button>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── TRUSTED AGENTS ── */}
      <section className="py-20 px-4 bg-white dark:bg-gray-950">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white">Trusted, Verified Agents</h2>
            <p className="mt-3 text-gray-500 dark:text-gray-400">Every agent is Aadhaar-verified, background-checked, and rated by real customers.</p>
          </motion.div>

          {agentsLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {Array.from({ length: 3 }).map((_, i) => <div key={i} className="h-52 bg-gray-100 dark:bg-gray-800 rounded-2xl animate-pulse" />)}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {(agents ?? []).slice(0, 6).map((agent, i) => (
                <AgentCard key={agent.id} agent={agent} index={i} />
              ))}
            </div>
          )}

          <div className="text-center mt-8">
            <Button onClick={() => navigate("/agents")} className="bg-primary text-white rounded-xl px-8">
              Find Agents Near You <ArrowRight className="ml-2 w-4 h-4" />
            </Button>
          </div>
        </div>
      </section>

      {/* ── REVIEWS ── */}
      <section className="py-20 px-4 bg-gray-50 dark:bg-gray-950">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white">Real People, Real Stories</h2>
            <p className="mt-3 text-gray-500 dark:text-gray-400">Thousands of Indians saved time with FalconLink</p>
          </motion.div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {REVIEWS.map((r, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="bg-white dark:bg-gray-900 rounded-2xl p-6 border border-gray-100 dark:border-gray-800 shadow-sm"
              >
                <div className="flex items-center gap-1 mb-4">
                  {Array.from({ length: r.rating }).map((_, si) => (
                    <Star key={si} className="w-4 h-4 text-amber-400 fill-amber-400" />
                  ))}
                </div>
                <p className="text-gray-700 dark:text-gray-300 text-sm leading-relaxed mb-5">"{r.text}"</p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-700 rounded-xl flex items-center justify-center text-white font-bold text-sm">
                    {r.avatar}
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-gray-900 dark:text-white">{r.name}</div>
                    <div className="text-xs text-gray-400">{r.city} · {r.service}</div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── HOME VISIT FEATURE ── */}
      <section className="py-20 px-4 bg-white dark:bg-gray-950">
        <div className="max-w-6xl mx-auto">
          <div className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-950/50 dark:to-gray-900 rounded-3xl p-8 md:p-12">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
              >
                <div className="inline-flex items-center gap-2 bg-blue-600 text-white text-xs px-3 py-1.5 rounded-full mb-4 font-medium">
                  <HomeIcon className="w-3 h-3" />
                  Home Visit Available
                </div>
                <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white">
                  Agent comes to your doorstep
                </h2>
                <p className="mt-4 text-gray-600 dark:text-gray-400 text-lg">
                  Don't want to step out? Our premium agents offer doorstep service. They visit you at your home or office and handle everything on the spot.
                </p>
                <div className="mt-6 space-y-3">
                  {["Documents collected at your location", "Government portal submission handled", "Real-time tracking until completion", "Secure payment after service done"].map((item, i) => (
                    <div key={i} className="flex items-center gap-3">
                      <CheckCircle className="w-5 h-5 text-blue-600 flex-shrink-0" />
                      <span className="text-gray-700 dark:text-gray-300 text-sm">{item}</span>
                    </div>
                  ))}
                </div>
                <Button onClick={() => navigate("/agents?homeVisit=true")} className="mt-8 bg-blue-600 hover:bg-blue-700 text-white rounded-xl px-8">
                  Find Home Visit Agents <ArrowRight className="ml-2 w-4 h-4" />
                </Button>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                className="grid grid-cols-2 gap-3"
              >
                {[
                  { label: "Doorstep Collection", icon: HomeIcon, color: "bg-blue-600" },
                  { label: "Same Day Service", icon: Clock, color: "bg-green-600" },
                  { label: "Verified Identity", icon: Shield, color: "bg-purple-600" },
                  { label: "5-Star Rated", icon: Star, color: "bg-amber-500" },
                ].map((item, i) => (
                  <div key={i} className="bg-white dark:bg-gray-900 rounded-2xl p-5 text-center shadow-sm border border-gray-100 dark:border-gray-800">
                    <div className={`w-10 h-10 ${item.color} rounded-xl flex items-center justify-center mx-auto mb-3`}>
                      <item.icon className="w-5 h-5 text-white" />
                    </div>
                    <div className="text-xs font-medium text-gray-700 dark:text-gray-300">{item.label}</div>
                  </div>
                ))}
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* ── CTA FOOTER ── */}
      <section className="py-20 px-4 bg-gray-950 text-white">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-3xl md:text-5xl font-extrabold leading-tight">
              Skip the lines.<br />
              <span className="text-primary">Get government work done faster.</span>
            </h2>
            <p className="mt-5 text-gray-400 text-lg max-w-2xl mx-auto">
              FalconLink AI connects you with verified local agents near you. No queues. No confusion. No wasted trips.
            </p>
            <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
              <Button
                size="lg"
                onClick={() => navigate("/agents")}
                className="bg-primary hover:bg-primary/90 text-white rounded-xl px-10 py-4 text-base font-semibold shadow-lg shadow-blue-500/30"
                data-testid="button-cta-find"
              >
                Find Agents Now <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
              <Button
                size="lg"
                onClick={() => navigate("/search")}
                variant="outline"
                className="border-gray-700 text-gray-300 hover:bg-gray-800 rounded-xl px-10 py-4 text-base font-semibold"
              >
                Try AI Search
              </Button>
            </div>
            <p className="mt-6 text-xs text-gray-600">Free to use. No hidden charges. Pay only when service is done.</p>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
