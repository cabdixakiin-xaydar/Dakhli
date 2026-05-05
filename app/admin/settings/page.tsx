"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import { cn } from "@/lib/utils"
import { toast } from "sonner"
import { resetAllTrials } from "@/lib/admin/data-service"
import { Loader2, RefreshCw, Shield } from "lucide-react"

function Toggle({ label, description, checked, onChange }: {
    label: string; description: string; checked: boolean; onChange: (v: boolean) => void
}) {
    return (
        <div className="flex items-center justify-between p-4 md:p-5 hover:bg-secondary/30 transition-colors rounded-xl">
            <div className="pr-4">
                <p className="text-sm font-medium text-foreground mb-0.5">{label}</p>
                <p className="text-xs text-muted-foreground">{description}</p>
            </div>
            <div
                onClick={() => onChange(!checked)}
                className={cn(
                    "w-11 h-6 rounded-full relative cursor-pointer transition-colors duration-200 flex-shrink-0",
                    checked ? "bg-primary" : "bg-secondary"
                )}
            >
                <div
                    className={cn(
                        "absolute top-1 w-4 h-4 rounded-full bg-white transition-all duration-200 shadow-md",
                        checked ? "left-6" : "left-1"
                    )}
                />
            </div>
        </div>
    )
}

export default function SettingsPage() {
    const [settings, setSettings] = useState({
        maintenance: false,
        registrations: true,
        emailAlerts: true,
        betaFeatures: false,
    })
    const [resetting, setResetting] = useState(false)

    const handleResetTrials = async () => {
        if (!confirm("This will reset all non-paid users to a fresh 14-day trial. Continue?")) return
        setResetting(true)
        try {
            const result = await resetAllTrials()
            toast.success("Trials Reset", { description: `${result.count} users updated.` })
        } catch {
            toast.error("Failed to reset trials")
        } finally {
            setResetting(false)
        }
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-xl md:text-2xl font-bold text-foreground mb-1">Settings</h1>
                <p className="text-sm text-muted-foreground">System configuration and feature controls</p>
            </div>

            {/* Feature Toggles */}
            <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-card border border-border rounded-2xl overflow-hidden"
            >
                <div className="px-5 py-3 border-b border-border">
                    <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
                        <Shield className="w-4 h-4 text-primary" />
                        System Controls
                    </h3>
                </div>
                <div className="p-1">
                    <Toggle
                        label="Maintenance Mode"
                        description="Disable user access for system upgrades. Admin access remains active."
                        checked={settings.maintenance}
                        onChange={(v) => setSettings((p) => ({ ...p, maintenance: v }))}
                    />
                    <Toggle
                        label="Allow New Registrations"
                        description="Pause new user signups temporarily."
                        checked={settings.registrations}
                        onChange={(v) => setSettings((p) => ({ ...p, registrations: v }))}
                    />
                    <Toggle
                        label="System Email Alerts"
                        description="Send email notifications for critical system events."
                        checked={settings.emailAlerts}
                        onChange={(v) => setSettings((p) => ({ ...p, emailAlerts: v }))}
                    />
                    <Toggle
                        label="Enable Beta Features"
                        description="Unlock experimental features for all Pro users."
                        checked={settings.betaFeatures}
                        onChange={(v) => setSettings((p) => ({ ...p, betaFeatures: v }))}
                    />
                </div>
            </motion.div>

            {/* Actions */}
            <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="bg-card border border-border rounded-2xl p-5"
            >
                <h3 className="text-sm font-semibold text-foreground mb-1">Trial Management</h3>
                <p className="text-xs text-muted-foreground mb-4">
                    Reset all non-paid users to a fresh 14-day trial period.
                </p>
                <button
                    onClick={handleResetTrials}
                    disabled={resetting}
                    className="flex items-center gap-2 px-4 py-2.5 bg-yellow-500/10 border border-yellow-500/20 text-yellow-500 text-xs font-semibold rounded-xl hover:bg-yellow-500/20 transition-colors disabled:opacity-50"
                >
                    {resetting ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                        <RefreshCw className="w-3.5 h-3.5" />
                    )}
                    Reset All User Trials
                </button>
            </motion.div>
        </div>
    )
}
