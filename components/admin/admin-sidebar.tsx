"use client"

import { motion } from "framer-motion"
import {
    LayoutDashboard,
    Users,
    CreditCard,
    BarChart3,
    Settings,
    LogOut,
    ShieldCheck,
    X as CloseIcon,
    MessageSquare
} from "lucide-react"
import { cn } from "@/lib/utils"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useAppState } from "@/lib/store"

const navItems = [
    { id: "overview", label: "Overview", icon: LayoutDashboard, href: "/admin" },
    { id: "users", label: "Users", icon: Users, href: "/admin/users" },
    { id: "subscriptions", label: "Subscriptions", icon: CreditCard, href: "/admin/subscriptions" },
    { id: "feedback", label: "Feedback", icon: MessageSquare, href: "/admin/feedback" },
    { id: "analytics", label: "Analytics", icon: BarChart3, href: "/admin/analytics" },
    { id: "settings", label: "Settings", icon: Settings, href: "/admin/settings" },
]

interface AdminSidebarProps {
    isOpen?: boolean
    onClose?: () => void
}

export function AdminSidebar({ isOpen, onClose }: AdminSidebarProps) {
    const pathname = usePathname()
    const router = useRouter()
    const { logout, profile } = useAppState()

    const handleLogout = () => {
        logout()
        router.push("/admin/login")
    }

    return (
        <>
            {/* Mobile Overlay */}
            {isOpen && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
                    onClick={onClose}
                />
            )}

            <aside
                className={cn(
                    "fixed inset-y-0 left-0 z-50 w-[260px] bg-[#060D08] border-r border-border flex flex-col",
                    "transition-transform duration-300 ease-in-out lg:translate-x-0",
                    isOpen ? "translate-x-0" : "-translate-x-full"
                )}
            >
                {/* Mobile Close */}
                <button
                    onClick={onClose}
                    className="lg:hidden absolute top-5 right-3 p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
                >
                    <CloseIcon className="w-5 h-5" />
                </button>

                {/* Logo */}
                <div className="p-5 border-b border-border">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center">
                            <ShieldCheck className="w-5 h-5 text-primary" />
                        </div>
                        <div>
                            <h1 className="text-base font-bold text-foreground tracking-tight">Dakhli Admin</h1>
                            <div className="flex items-center gap-1.5">
                                <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium">
                                    Control Panel
                                </p>
                                {profile.role === "super_admin" && (
                                    <span className="text-[8px] bg-primary/20 text-primary px-1.5 py-0.5 rounded-full font-black border border-primary/20">
                                        SUPER
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Navigation */}
                <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
                    {navItems.map((item) => {
                        const isActive =
                            item.href === "/admin"
                                ? pathname === "/admin"
                                : pathname.startsWith(item.href)
                        const Icon = item.icon

                        return (
                            <Link
                                key={item.id}
                                href={item.href}
                                onClick={onClose}
                                className="block"
                            >
                                <div
                                    className={cn(
                                        "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group relative",
                                        isActive
                                            ? "bg-primary/10 text-primary"
                                            : "text-muted-foreground hover:text-foreground hover:bg-secondary"
                                    )}
                                >
                                    {isActive && (
                                        <motion.div
                                            layoutId="admin-nav-active"
                                            className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-5 bg-primary rounded-r-full"
                                            transition={{ type: "spring", stiffness: 380, damping: 30 }}
                                        />
                                    )}
                                    <Icon
                                        className={cn(
                                            "w-[18px] h-[18px] transition-colors",
                                            isActive ? "text-primary" : "text-muted-foreground group-hover:text-foreground"
                                        )}
                                    />
                                    {item.label}
                                </div>
                            </Link>
                        )
                    })}
                </nav>

                {/* Admin Info + Logout */}
                <div className="p-3 border-t border-border space-y-2">
                    <div className="px-3 py-2">
                        <p className="text-xs font-medium text-foreground truncate">{profile.name || "Admin"}</p>
                        <p className="text-[11px] text-muted-foreground truncate">{profile.email || ""}</p>
                    </div>
                    <button
                        onClick={handleLogout}
                        className="flex items-center gap-3 px-3 py-2.5 w-full rounded-xl text-sm font-medium text-red-400 hover:bg-red-500/10 transition-colors"
                    >
                        <LogOut className="w-[18px] h-[18px]" />
                        Logout
                    </button>
                </div>
            </aside>
        </>
    )
}
