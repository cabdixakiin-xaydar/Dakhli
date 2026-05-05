"use client"

import { motion } from "framer-motion"
import {
  Sparkles,
  TrendingUp,
  Target,
  Shield,
  Zap,
  ArrowRight,
  Check,
  X,
  MessageCircle,
  Phone,
  Mail,
  MapPin,
  AlertCircle,
  Loader2,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import {
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
} from 'recharts'
import { useAppState } from "@/lib/store"
import { useRouter } from "next/navigation"
import { useEffect } from "react"

const savingsComparison = [
  { day: 'Day 1', without: 100, with: 100 },
  { day: 'Day 5', without: 85, with: 95 },
  { day: 'Day 10', without: 60, with: 90 },
  { day: 'Day 15', without: 45, with: 85 },
  { day: 'Day 20', without: 20, with: 80 },
  { day: 'Day 25', without: 10, with: 78 },
  { day: 'Day 30', without: 2, with: 75 },
]

export default function Home() {
  const { isLoggedIn, isLoading, profile } = useAppState()
  const router = useRouter()

  useEffect(() => {
    if (!isLoading && isLoggedIn) {
      const isAdmin = profile.role === 'admin' || profile.role === 'super_admin'
      router.push(isAdmin ? "/admin" : "/dashboard")
    }
  }, [isLoggedIn, isLoading, router, profile.role])

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#050505] flex items-center justify-center">
        <Loader2 className="w-16 h-16 text-primary animate-spin" />
      </div>
    )
  }

  if (isLoggedIn) {
    return (
      <div className="min-h-screen bg-[#050505] flex items-center justify-center">
        <Loader2 className="w-16 h-16 text-primary animate-spin" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#050505] text-white selection:bg-primary/30">
      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 border-b border-white/5 bg-black/50 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <Zap className="w-5 h-5 text-black" />
            </div>
            <span className="text-xl font-bold tracking-tight">Dakhli</span>
          </div>
          <div className="hidden md:flex items-center gap-8 text-sm font-medium text-neutral-400">
            <a href="#features" className="hover:text-white transition-colors">Features</a>
            <a href="#savings" className="hover:text-white transition-colors">Why us?</a>
            <a href="#pricing" className="hover:text-white transition-colors">Pricing</a>
            <a href="#help" className="hover:text-white transition-colors font-bold text-primary">Help</a>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/auth/login">
              <Button variant="ghost" className="hidden sm:inline-flex rounded-xl font-bold">Log in</Button>
            </Link>
            <Link href="/auth/register">
              <Button className="rounded-xl font-bold px-6 shadow-lg shadow-primary/20">Get Started</Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 md:pt-48 md:pb-32 overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[600px] bg-primary/20 blur-[120px] rounded-full opacity-30 pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-4xl mx-auto text-center"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 mb-8"
            >
              <Sparkles className="w-3.5 h-3.5 text-primary" />
              <span className="text-xs font-semibold tracking-wide uppercase text-neutral-300">Sustainable Wealth Starts Here</span>
            </motion.div>

            <h1 className="text-3xl md:text-5xl font-extrabold text-white mb-6 leading-tight tracking-tight">
              Your Money is <br />
              <span className="text-primary italic">Disappearing.</span>
            </h1>

            <p className="text-lg md:text-xl text-neutral-400 mb-10 leading-relaxed max-w-2xl mx-auto">
              The subscriptions you forgot, the small spends that add up, the "where did it go" feeling.
              <span className="text-white"> Dakhli is the $2.50 remedy to a $1,000 problem.</span>
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Link href="/auth/register">
                <Button size="lg" className="h-14 px-8 text-base rounded-2xl font-black group shadow-2xl shadow-primary/40">
                  Stop the Bleeding Now
                  <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Button>
              </Link>
              <div className="flex items-center gap-3 text-neutral-500 text-sm italic">
                <span>No card needed</span>
                <div className="w-1 h-1 rounded-full bg-neutral-700" />
                <span>7-day free trial</span>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Savings Graph Section */}
      <section id="savings" className="py-24 bg-[#080808] border-y border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <h2 className="text-2xl md:text-4xl font-extrabold mb-6 tracking-tight">
                The Price of <br />
                <span className="text-primary">Not Tracking.</span>
              </h2>
              <p className="text-lg text-neutral-400 mb-8 leading-relaxed">
                Most people lose up to 15% of their monthly income to "leakage"—expenses that provide no value and go unnoticed.
                <span className="text-white font-bold italic"> Dakhli plugs those leaks from day one.</span>
              </p>

              <div className="space-y-6">
                {[
                  { icon: X, text: "Unused subscriptions draining funds", color: "text-red-500" },
                  { icon: X, text: "No visibility into daily habits", color: "text-red-500" },
                  { icon: Check, text: "Instant clarity on every cent spent", color: "text-primary" },
                  { icon: Check, text: "AI-coaching to optimize your budget", color: "text-primary" },
                ].map((item, i) => (
                  <div key={i} className="flex items-center gap-4">
                    <div className={`w-6 h-6 rounded-full bg-white/5 flex items-center justify-center ${item.color}`}>
                      <item.icon className="w-3.5 h-3.5" />
                    </div>
                    <span className="text-neutral-300 font-medium">{item.text}</span>
                  </div>
                ))}
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              className="bg-[#0c0c0c] border border-white/10 rounded-[2rem] p-8 shadow-3xl"
            >
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h4 className="font-bold text-white">Projected Cash Balance</h4>
                  <p className="text-xs text-neutral-500">30-day impact comparison</p>
                </div>
                <div className="flex gap-4 text-[10px] uppercase font-bold tracking-widest text-neutral-500">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-primary" />
                    <span>With Dakhli</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-red-500" />
                    <span>Blind Spending</span>
                  </div>
                </div>
              </div>
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={savingsComparison}>
                    <defs>
                      <linearGradient id="colorWith" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.2} />
                        <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#222" vertical={false} />
                    <XAxis dataKey="day" stroke="#444" fontSize={10} axisLine={false} tickLine={false} />
                    <YAxis hide />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#000', border: '1px solid #333', borderRadius: '12px' }}
                    />
                    <Area type="monotone" dataKey="with" stroke="hsl(var(--primary))" strokeWidth={3} fillOpacity={1} fill="url(#colorWith)" />
                    <Area type="monotone" dataKey="without" stroke="#ef4444" strokeWidth={2} strokeDasharray="5 5" fillOpacity={0} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-8 pt-8 border-t border-white/5 flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                  <AlertCircle className="w-6 h-6 text-primary" />
                </div>
                <p className="text-sm text-neutral-400">
                  Users save an average of <span className="text-white font-bold">$127</span> in their first month with Dakhli.
                </p>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Practical Solution Section */}
      <section id="features" className="py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-extrabold mb-4 tracking-tight">Practical. Human. <span className="text-primary italic">Powerful.</span></h2>
            <p className="text-neutral-400 text-lg">Built for real people who work hard and want to keep what they earn.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: Zap,
                title: "Instant split (60/20/20)",
                description: "Don't guess how much to save. Every project payment or salary is automatically split into needs, savings, and lifestyle.",
              },
              {
                icon: Target,
                title: "Visual Savings Goals",
                description: "See your progress towards a new car, a house, or an emergency fund with 3D visualizations that keep you motivated.",
              },
              {
                icon: MessageCircle,
                title: "AI-Financial Coach",
                description: "Ask 'Can I afford this dinner?' and get a response based on your actual budget and upcoming dues.",
              },
            ].map((card, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="p-8 rounded-3xl bg-white/5 border border-white/10 hover:bg-white/[0.07] transition-colors group"
              >
                <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                  <card.icon className="w-7 h-7 text-primary" />
                </div>
                <h3 className="text-2xl font-bold text-white mb-4 leading-tight">{card.title}</h3>
                <p className="text-neutral-400 leading-relaxed">{card.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Card Section */}
      <section id="pricing" className="py-24 bg-[#050505] relative">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/10 blur-[100px] rounded-full opacity-50 pointer-events-none" />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-5xl font-black mb-4">One Simple <span className="text-primary">Plan.</span></h2>
            <p className="text-neutral-400 text-base italic">We succeed when you save. That's why we keep it affordable.</p>
          </div>

          <motion.div
            whileHover={{ y: -10 }}
            className="bg-black border-2 border-primary rounded-[2.5rem] overflow-hidden shadow-2xl shadow-primary/20"
          >
            <div className="p-8 md:p-12 text-center">
              <div className="flex items-baseline justify-center gap-1 mb-6">
                <span className="text-2xl font-bold text-primary">$</span>
                <span className="text-6xl md:text-7xl font-black text-white tracking-tighter">2.50</span>
                <span className="text-lg text-neutral-500 font-bold uppercase tracking-widest">/mo</span>
              </div>

              <div className="grid sm:grid-cols-2 gap-4 text-left max-w-lg mx-auto mb-10">
                {[
                  "Unlimited Transaction Tracking",
                  "AI-Personal Growth Coach",
                  "Visual Savings Visualizer",
                  "Custom Reports & Dues",
                  "Cancel any second",
                  "Zero Ads, 100% Privacy"
                ].map((feature, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <Check className="w-5 h-5 text-primary" />
                    <span className="text-neutral-300 font-medium text-sm">{feature}</span>
                  </div>
                ))}
              </div>

              <Link href="/auth/register">
                <Button size="lg" className="h-16 w-full text-xl px-8 rounded-2xl font-black shadow-xl shadow-primary/40 group">
                  Start My 7-Day Trial
                  <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-2 transition-transform" />
                </Button>
              </Link>
              <p className="text-sm text-neutral-500 mt-6 font-medium">Billed monthly after trial. No hidden fees.</p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Help & Contact Section */}
      <section id="help" className="py-24 bg-card/30 border-t border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-16">
            <div>
              <h2 className="text-3xl md:text-5xl font-black mb-6">Need a <span className="text-primary">Hand?</span></h2>
              <p className="text-lg text-neutral-400 mb-12">
                Dakhli is built for people, by people. We're here to help you set up, understand your spending, or solve any issues in minutes.
              </p>

              <div className="space-y-8">
                <div className="flex items-center gap-6">
                  <div className="w-14 h-14 rounded-2xl bg-green-500/10 flex items-center justify-center">
                    <MessageCircle className="w-7 h-7 text-green-500" />
                  </div>
                  <div>
                    <p className="text-sm text-neutral-500 uppercase font-bold tracking-widest">WhatsApp Support</p>
                    <a href="https://wa.me/252633338525" target="_blank" className="text-xl font-bold text-white hover:text-primary transition-colors">+252 633 338 525</a>
                  </div>
                </div>

                <div className="flex items-center gap-6">
                  <div className="w-14 h-14 rounded-2xl bg-blue-500/10 flex items-center justify-center">
                    <Phone className="w-7 h-7 text-blue-500" />
                  </div>
                  <div>
                    <p className="text-sm text-neutral-500 uppercase font-bold tracking-widest">Community Channel</p>
                    <a href="https://t.me/dakhli" target="_blank" className="text-xl font-bold text-white hover:text-primary transition-colors">t.me/dakhli</a>
                  </div>
                </div>

                <div className="flex items-center gap-6">
                  <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center">
                    <Mail className="w-7 h-7 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm text-neutral-500 uppercase font-black tracking-widest">Email Us</p>
                    <a href="mailto:info@dakhli.cloud" className="text-xl font-bold text-white block hover:text-primary">info@dakhli.cloud</a>
                    <a href="mailto:support@dakhli.cloud" className="text-sm text-neutral-400 hover:text-primary">support@dakhli.cloud</a>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white/5 border border-white/10 rounded-[2.5rem] p-10 flex flex-col justify-center gap-8">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0 mt-1">
                  <MapPin className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <h4 className="text-xl font-bold text-white mb-2">Our Physical Presence</h4>
                  <p className="text-neutral-400">📍 Hargeisa – Somaliland</p>
                  <p className="text-sm text-neutral-500 mt-2">Open Sun-Thu, 8am - 5pm</p>
                </div>
              </div>

              <div className="p-6 bg-primary/5 rounded-2xl border border-primary/20 italic text-neutral-300">
                "Our mission is to make financial dignity accessible to everyone in East Africa. We aren't just an app; we're your partner in growth."
              </div>

              <div className="flex items-center gap-3">
                <div className="flex -space-x-3">
                  {[1, 2, 3].map(i => (
                    <div key={i} className="w-10 h-10 rounded-full border-2 border-black bg-neutral-800" />
                  ))}
                </div>
                <span className="text-xs text-neutral-500">Joined by 12,000+ users this month</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-24 bg-primary relative overflow-hidden">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-black/10 blur-[100px] rounded-full" />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <h2 className="text-3xl md:text-5xl font-black text-black mb-8 leading-tight tracking-tighter">
            Your Future Self Will <br />
            <span className="italic underline underline-offset-8">Thank You.</span>
          </h2>
          <Link href="/auth/register">
            <Button size="lg" variant="secondary" className="h-16 px-10 text-xl rounded-2xl font-black bg-black text-white hover:bg-neutral-800 transition-all shadow-2xl">
              Start My Free 7-Day Journey
              <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t border-white/5 bg-[#050505]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-8">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded bg-primary flex items-center justify-center">
                <Zap className="w-4 h-4 text-black" />
              </div>
              <span className="font-bold text-white">Dakhli</span>
            </div>
            <p className="text-neutral-500 text-sm">© 2026 Dakhli. All rights reserved.</p>
            <div className="flex gap-6 text-[10px] md:text-xs text-neutral-500 font-bold uppercase tracking-widest">
              <a href="https://tiktok.com/@dakhli" target="_blank" className="hover:text-white transition-colors">TikTok</a>
              <a href="https://facebook.com/dakhli" target="_blank" className="hover:text-white transition-colors">Facebook</a>
              <a href="https://youtube.com/@dakhli" target="_blank" className="hover:text-white transition-colors">YouTube</a>
              <Link href="/privacy" className="hover:text-white transition-colors">Privacy</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
