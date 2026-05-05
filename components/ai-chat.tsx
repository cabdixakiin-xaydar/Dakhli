"use client"

import { useState, useRef, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Send, X, Bot, User, Loader2, Sparkles, TrendingUp, Target } from "lucide-react"
import { useAppState } from "@/lib/store"
import { getFinancialAdvice } from "@/lib/ai/gemini"
import { Button } from "@/components/ui/button"

export function AIChat({ onClose }: { onClose: () => void }) {
    const { profile, transactions, dues, savingsGoals } = useAppState()
    const [messages, setMessages] = useState<{ role: "user" | "ai"; content: string }[]>([
        { role: "ai", content: `Habari ${profile.name}! I'm your Dakhli AI coach. How can I help you with your finances today?` }
    ])
    const [input, setInput] = useState("")
    const [isLoading, setIsLoading] = useState(false)
    const messagesEndRef = useRef<HTMLDivElement>(null)

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
    }

    useEffect(scrollToBottom, [messages])

    const handleSend = async () => {
        if (!input.trim() || isLoading) return

        const userMessage = input
        setInput("")
        setMessages(prev => [...prev, { role: "user", content: userMessage }])
        setIsLoading(true)

        const userData = { profile, transactions, dues, savingsGoals }
        const aiResponse = await getFinancialAdvice(userData, userMessage)

        setMessages(prev => [...prev, { role: "ai", content: aiResponse }])
        setIsLoading(false)
    }

    return (
        <motion.div
            initial={{ opacity: 0, y: 100 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 100 }}
            className="fixed inset-0 md:inset-auto md:bottom-24 md:right-6 md:w-[450px] md:h-[600px] bg-card border border-border md:rounded-3xl shadow-2xl flex flex-col z-50 overflow-hidden"
        >
            {/* Header */}
            <div className="p-4 border-b border-border bg-primary/10 flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center">
                        <Bot className="w-6 h-6 text-primary-foreground" />
                    </div>
                    <div>
                        <h3 className="font-bold text-foreground">Dakhli AI Coach</h3>
                        <p className="text-xs text-muted-foreground flex items-center gap-1">
                            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                            Analyze your data
                        </p>
                    </div>
                </div>
                <button onClick={onClose} className="p-2 hover:bg-muted rounded-xl transition-colors">
                    <X className="w-5 h-5 text-muted-foreground" />
                </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-grid-white/[0.02]">
                {messages.map((m, i) => (
                    <motion.div
                        key={i}
                        initial={{ opacity: 0, x: m.role === "user" ? 20 : -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
                    >
                        <div className={`max-w-[85%] p-4 rounded-2xl ${m.role === "user"
                                ? "bg-primary text-primary-foreground rounded-tr-none"
                                : "bg-muted text-foreground rounded-tl-none"
                            }`}>
                            <p className="text-sm whitespace-pre-wrap">{m.content}</p>
                        </div>
                    </motion.div>
                ))}
                {isLoading && (
                    <div className="flex justify-start">
                        <div className="bg-muted p-4 rounded-2xl rounded-tl-none flex items-center gap-2 text-muted-foreground">
                            <Loader2 className="w-4 h-4 animate-spin" />
                            <span className="text-sm">Thinking...</span>
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>

            {/* Suggested Actions */}
            {messages.length === 1 && (
                <div className="px-4 pb-2 flex gap-2 overflow-x-auto no-scrollbar">
                    {[
                        { icon: Sparkles, text: "Spending advice" },
                        { icon: Target, text: "Savings tips" },
                        { icon: TrendingUp, text: "Monthly report" },
                    ].map((action, i) => (
                        <button
                            key={i}
                            onClick={() => {
                                setInput(action.text)
                                // Optional: trigger handleSend immediately
                            }}
                            className="flex-shrink-0 flex items-center gap-2 px-3 py-1.5 rounded-full bg-muted border border-border text-xs text-muted-foreground hover:bg-primary/10 hover:border-primary/30 hover:text-primary transition-all"
                        >
                            <action.icon className="w-3 h-3" />
                            {action.text}
                        </button>
                    ))}
                </div>
            )}

            {/* Input */}
            <div className="p-4 border-t border-border">
                <form
                    onSubmit={(e) => {
                        e.preventDefault()
                        handleSend()
                    }}
                    className="flex gap-2"
                >
                    <input
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="Ask your coach anything..."
                        className="flex-1 bg-muted border border-border rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
                    />
                    <Button type="submit" disabled={!input.trim() || isLoading} className="rounded-xl px-4">
                        <Send className="w-5 h-5" />
                    </Button>
                </form>
            </div>
        </motion.div>
    )
}
