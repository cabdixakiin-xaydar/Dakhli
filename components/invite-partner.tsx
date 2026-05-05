"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import { Share2, User, ChevronDown } from "lucide-react"
import { useAppState } from "@/lib/store"
import { toast } from "sonner"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"

const countryCodes = [
  { code: "+254", country: "KE", flag: "🇰🇪" },
  { code: "+255", country: "TZ", flag: "🇹🇿" },
  { code: "+252", country: "SO", flag: "🇸🇴" },
  { code: "+256", country: "UG", flag: "🇺🇬" },
  { code: "+1", country: "US", flag: "🇺🇸" },
]

export function InvitePartner() {
  const { partners, addPartner, updatePartnerStatus } = useAppState()
  const [countryCode, setCountryCode] = useState(countryCodes[0])
  const [phoneNumber, setPhoneNumber] = useState("")
  const [showCountryPicker, setShowCountryPicker] = useState(false)
  const [isInviting, setIsInviting] = useState(false)

  const handleSendInvite = async () => {
    if (!phoneNumber) {
      toast.error("Please enter a phone number")
      return
    }

    setIsInviting(true)
    await new Promise((resolve) => setTimeout(resolve, 1000))
    addPartner(`${countryCode.code} ${phoneNumber}`, "")
    toast.success("Invitation sent!")
    setPhoneNumber("")
    setIsInviting(false)
  }

  const handleShareLink = () => {
    navigator.clipboard.writeText("https://dakhli.app/invite/abc123")
    toast.success("Invitation link copied to clipboard!")
  }

  const handleResend = async (id: number) => {
    toast.success("Invitation resent!")
  }

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-lg mx-auto">
      {/* Header */}
      <h1 className="text-2xl font-bold text-foreground text-center mb-6">Invite Partner</h1>

      {/* Hero Image */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.1 }}
        className="relative rounded-2xl overflow-hidden mb-6 aspect-video"
      >
        <img src="/two-business-partners-high-five-celebration-teamwo.jpg" alt="Partners high five" className="w-full h-full object-cover" />
      </motion.div>

      {/* Title */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="text-center mb-8"
      >
        <h2 className="text-2xl font-bold text-foreground mb-2">Grow Together</h2>
        <p className="text-muted-foreground">
          Track your joint hustle together. Invite a partner to sync expenses and income automatically.
        </p>
      </motion.div>

      {/* Phone Input */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="mb-4"
      >
        <label className="text-sm font-medium text-foreground mb-2 block">Enter mobile number</label>
        <div className="flex gap-2">
          {/* Country Code Selector */}
          <div className="relative">
            <motion.button
              whileTap={{ scale: 0.98 }}
              onClick={() => setShowCountryPicker(!showCountryPicker)}
              className="flex items-center gap-2 px-4 py-3 bg-muted rounded-xl border border-border"
            >
              <span className="text-lg">{countryCode.flag}</span>
              <span className="text-foreground">{countryCode.code}</span>
              <ChevronDown className="w-4 h-4 text-muted-foreground" />
            </motion.button>

            {showCountryPicker && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="absolute top-full left-0 mt-2 bg-card border border-border rounded-xl overflow-hidden z-10 shadow-lg"
              >
                {countryCodes.map((cc) => (
                  <button
                    key={cc.code}
                    onClick={() => {
                      setCountryCode(cc)
                      setShowCountryPicker(false)
                    }}
                    className="flex items-center gap-2 w-full px-4 py-2 hover:bg-muted transition-colors"
                  >
                    <span>{cc.flag}</span>
                    <span className="text-foreground">{cc.code}</span>
                  </button>
                ))}
              </motion.div>
            )}
          </div>

          {/* Phone Number Input */}
          <Input
            type="tel"
            placeholder="712 345 678"
            value={phoneNumber}
            onChange={(e) => setPhoneNumber(e.target.value)}
            className="flex-1 bg-muted border-border text-lg"
          />
        </div>
      </motion.div>

      {/* Send Invite Button */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
        <Button
          onClick={handleSendInvite}
          disabled={isInviting}
          className="w-full py-6 bg-primary text-primary-foreground text-lg font-medium rounded-2xl"
        >
          {isInviting ? "Sending..." : "Send Invite"}
        </Button>
      </motion.div>

      {/* Divider */}
      <div className="flex items-center gap-4 my-6">
        <div className="flex-1 h-px bg-border" />
        <span className="text-muted-foreground text-sm">OR</span>
        <div className="flex-1 h-px bg-border" />
      </div>

      {/* Share Link Button */}
      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        onClick={handleShareLink}
        className="w-full flex items-center justify-center gap-2 py-4 border border-border rounded-2xl text-foreground font-medium hover:bg-muted transition-colors"
      >
        <Share2 className="w-5 h-5 text-primary" />
        Share Invitation Link
      </motion.button>

      {/* Pending Invitations */}
      {partners.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="mt-8"
        >
          <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-4">
            Pending Invitations
          </h3>
          <div className="space-y-3">
            {partners.map((partner, index) => (
              <motion.div
                key={partner.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.5 + index * 0.1 }}
                className="flex items-center justify-between p-4 bg-card rounded-xl border border-border"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
                    <User className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium text-foreground">{partner.phone}</p>
                    <p className="text-sm text-muted-foreground">Sent {partner.invitedAt}</p>
                  </div>
                </div>
                {partner.status === "pending" &&
                partner.invitedAt !== "Just now" &&
                partner.invitedAt !== "2 hours ago" ? (
                  <button
                    onClick={() => handleResend(partner.id)}
                    className="text-sm text-muted-foreground hover:text-foreground underline"
                  >
                    Resend
                  </button>
                ) : (
                  <span className="text-sm px-3 py-1 bg-yellow-500/20 text-yellow-500 rounded-full">Waiting</span>
                )}
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}
    </motion.div>
  )
}
