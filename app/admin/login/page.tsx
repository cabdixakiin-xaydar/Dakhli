"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import { ShieldCheck, ArrowRight, Lock, Loader2 } from "lucide-react"
import { useAppState } from "@/lib/store"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { cn } from "@/lib/utils"

export default function AdminLogin() {
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [isLoading, setIsLoading] = useState(false)
    const { login } = useAppState()
    const router = useRouter()

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault()
        setIsLoading(true)

        try {
            const { loginWithEmail } = await import("@/lib/firebase/auth")
            const user = await loginWithEmail(email, password)

            // The user profile listener in AppProvider will pick up the role
            // We just need to trigger the login state in the local app state
            login(user.uid)

            toast.success("Identity Verified", {
                description: "Welcome back, Administrator.",
                className: "!bg-[#0A0A0A] !border-[#333] !text-white"
            })
            router.push("/admin")
        } catch (error: any) {
            toast.error("Access Denied", {
                description: error.message || "Invalid credentials or insufficient permissions.",
                className: "!bg-[#2a0a0a] !border-red-900/50 !text-red-200"
            })
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <div className="min-h-screen bg-[#050505] flex items-center justify-center p-4 relative overflow-hidden">
            {/* Ambient Background */}
            <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-purple-900/10 rounded-full blur-[120px]" />
            <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-blue-900/10 rounded-full blur-[120px]" />

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full max-w-md bg-[#0A0A0A]/80 backdrop-blur-xl border border-white/5 rounded-3xl p-8 shadow-2xl relative z-10"
            >
                <div className="flex flex-col items-center mb-8">
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-neutral-800 to-neutral-900 flex items-center justify-center border border-white/10 mb-6 shadow-lg">
                        <ShieldCheck className="w-8 h-8 text-white/90" />
                    </div>
                    <h1 className="text-2xl font-bold text-white tracking-tight mb-2">Dakhli Admin</h1>
                    <p className="text-neutral-500 text-sm">Secure System Access</p>
                </div>

                <form onSubmit={handleLogin} className="space-y-4">
                    <div className="space-y-2">
                        <label className="text-xs font-medium text-neutral-400 ml-1">ADMIN ID</label>
                        <div className="relative group">
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="w-full bg-[#111] border border-[#222] rounded-xl px-4 py-3.5 text-white placeholder:text-neutral-600 focus:outline-none focus:border-white/20 focus:bg-[#161616] transition-all"
                                placeholder="admin@dakhli.com"
                                required
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-xs font-medium text-neutral-400 ml-1">SECURE KEY</label>
                        <div className="relative group">
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full bg-[#111] border border-[#222] rounded-xl px-4 py-3.5 text-white placeholder:text-neutral-600 focus:outline-none focus:border-white/20 focus:bg-[#161616] transition-all"
                                placeholder="••••••••••••"
                                required
                            />
                            <Lock className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-600 group-focus-within:text-neutral-400 transition-colors" />
                        </div>
                    </div>

                    <div className="pt-4">
                        <motion.button
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            disabled={isLoading}
                            type="submit"
                            className={cn(
                                "w-full bg-white text-black font-semibold rounded-xl py-4 flex items-center justify-center gap-2 hover:bg-neutral-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed",
                            )}
                        >
                            {isLoading ? (
                                <>
                                    <Loader2 className="w-5 h-5 animate-spin" />
                                    <span>Verifying...</span>
                                </>
                            ) : (
                                <>
                                    <span>Authenticate</span>
                                    <ArrowRight className="w-5 h-5" />
                                </>
                            )}
                        </motion.button>
                    </div>
                </form>

                <div className="mt-8 text-center">
                    <p className="text-[10px] text-neutral-600 uppercase tracking-widest font-medium">
                        Restricted Access • Audit Logging Enabled
                    </p>
                </div>
            </motion.div>
        </div>
    )
}
