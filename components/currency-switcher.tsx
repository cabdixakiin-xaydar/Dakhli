"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Check, Globe, ChevronDown } from "lucide-react"
import { useAppState } from "@/lib/store"
import { cn } from "@/lib/utils"
import { feedback, showError } from "@/lib/feedback"

const currencies = [
    { id: "USD", name: "US Dollar", symbol: "$", region: "Global" },
    { id: "KES", name: "Kenyan Shilling", symbol: "KSh", region: "East Africa" },
    { id: "TZS", name: "Tanzanian Shilling", symbol: "TSh", region: "East Africa" },
    { id: "UGX", name: "Ugandan Shilling", symbol: "USh", region: "East Africa" },
    { id: "RWF", name: "Rwandan Franc", symbol: "FRw", region: "East Africa" },
    { id: "SOS", name: "Somali Shilling", symbol: "Sh.So.", region: "East Africa" },
    { id: "ETB", name: "Ethiopian Birr", symbol: "Br", region: "East Africa" },
]

export function CurrencySwitcher() {
    const { profile, updateProfile } = useAppState()
    const [isOpen, setIsOpen] = useState(false)

    const currentCurrency = currencies.find(c => c.id === profile.currency) || currencies[0]

    const handleCurrencyChange = async (currencyId: any) => {
        try {
            await updateProfile({ currency: currencyId })
            feedback.settingsUpdated()
            setIsOpen(false)
        } catch (error) {
            showError("Failed to update currency")
        }
    }

    const eastAfricanCurrencies = currencies.filter(c => c.region === "East Africa")
    const globalCurrencies = currencies.filter(c => c.region === "Global")

    return (
        <div className="relative">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="w-full flex items-center justify-between p-4 bg-muted/50 rounded-xl border border-border hover:bg-muted transition-colors"
            >
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-lg">
                        {currentCurrency.symbol}
                    </div>
                    <div className="text-left">
                        <p className="font-semibold text-foreground">{currentCurrency.name}</p>
                        <p className="text-xs text-muted-foreground">{currentCurrency.id} — {currentCurrency.region}</p>
                    </div>
                </div>
                <ChevronDown className={cn("w-5 h-5 text-muted-foreground transition-transform", isOpen && "rotate-180")} />
            </button>

            <AnimatePresence>
                {isOpen && (
                    <>
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setIsOpen(false)}
                            className="fixed inset-0 z-40"
                        />
                        <motion.div
                            initial={{ opacity: 0, y: 10, scale: 0.95 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 10, scale: 0.95 }}
                            className="absolute top-full left-0 right-0 mt-2 bg-card border border-border rounded-2xl shadow-xl z-50 overflow-hidden"
                        >
                            <div className="max-h-[300px] overflow-y-auto">
                                <div className="p-2 border-b border-border bg-muted/30">
                                    <span className="text-[10px] uppercase font-bold text-muted-foreground px-3 tracking-widest">Most Used</span>
                                </div>
                                <div className="p-2 space-y-1">
                                    {eastAfricanCurrencies.map(currency => (
                                        <button
                                            key={currency.id}
                                            onClick={() => handleCurrencyChange(currency.id)}
                                            className={cn(
                                                "w-full flex items-center justify-between p-3 rounded-xl transition-colors",
                                                profile.currency === currency.id ? "bg-primary/10 text-primary" : "hover:bg-muted"
                                            )}
                                        >
                                            <div className="flex items-center gap-3">
                                                <span className="w-8 font-bold text-sm">{currency.symbol}</span>
                                                <span className="text-sm font-medium">{currency.name}</span>
                                            </div>
                                            {profile.currency === currency.id && <Check className="w-4 h-4" />}
                                        </button>
                                    ))}
                                </div>

                                <div className="p-2 border-b border-t border-border bg-muted/30">
                                    <span className="text-[10px] uppercase font-bold text-muted-foreground px-3 tracking-widest">Global</span>
                                </div>
                                <div className="p-2 space-y-1">
                                    {globalCurrencies.map(currency => (
                                        <button
                                            key={currency.id}
                                            onClick={() => handleCurrencyChange(currency.id)}
                                            className={cn(
                                                "w-full flex items-center justify-between p-3 rounded-xl transition-colors",
                                                profile.currency === currency.id ? "bg-primary/10 text-primary" : "hover:bg-muted"
                                            )}
                                        >
                                            <div className="flex items-center gap-3">
                                                <span className="w-8 font-bold text-sm">{currency.symbol}</span>
                                                <span className="text-sm font-medium">{currency.name}</span>
                                            </div>
                                            {profile.currency === currency.id && <Check className="w-4 h-4" />}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </div>
    )
}
