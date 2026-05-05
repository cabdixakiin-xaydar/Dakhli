import { toast } from "sonner"

/**
 * Dakhli Centralized Feedback Utility
 * Ensures consistent, beautiful success and error notifications across the app.
 */

export const showSuccess = (message: string, description?: string) => {
    toast.success(message, {
        description,
        duration: 4000,
        className: "group !bg-[#0f172a] !border-[#1e293b] !rounded-2xl !p-4 !shadow-2xl",
        descriptionClassName: "!text-muted-foreground/80 !text-sm",
        // We can add custom icons or styles here that match the "Premium" Dakhli aesthetic
    })
}

export const showError = (message: string = "Something went wrong. Please try again.", description?: string) => {
    toast.error(message, {
        description,
        duration: 5000,
        className: "group !bg-[#1c0a0a] !border-red-500/20 !rounded-2xl !p-4 !shadow-2xl",
        descriptionClassName: "!text-red-400/80 !text-sm",
    })
}

export const showInfo = (message: string, description?: string) => {
    toast.info(message, {
        description,
        duration: 4000,
        className: "group !bg-[#0f172a] !border-[#1e293b] !rounded-2xl !p-4 !shadow-2xl",
        descriptionClassName: "!text-muted-foreground/80 !text-sm",
    })
}

export const feedback = {
    incomeAdded: () => showSuccess("Income added successfully 🎉", "Your balance has been updated."),
    expenseRecorded: () => showSuccess("Expense recorded", "Budget progress tracked."),
    debtSaved: () => showSuccess("Debt saved", "Record added to Dues & Debts."),
    dueAdded: () => showSuccess("Due added", "Payment tracking initiated."),
    paymentAdded: () => showSuccess("Payment added", "Debt record updated successfully."),
    savingsGoalCreated: () => showSuccess("Savings goal created! 🎯", "Start saving towards your dream."),
    fundsAdded: (amount: string, currency: string) => showSuccess(`Added ${currency} ${amount} to savings!`, "You're one step closer."),
    profileUpdated: () => showSuccess("Changes saved", "Your profile has been updated."),
    settingsUpdated: () => showSuccess("Settings updated", "Your preferences have been saved."),
    reminderSent: (client: string) => showSuccess(`Reminder sent to ${client}!`),
    copiedToClipboard: () => showSuccess("Copied to clipboard!", "Share your progress with others."),
    auth: {
        otpSent: () => showSuccess("OTP sent to your email", "Check your inbox (and spam)."),
        loginSuccessful: () => showSuccess("Welcome back!", "Redirecting to your dashboard."),
        registerSuccessful: () => showSuccess("Account created!", "Welcome to the Dakhli family."),
    }
}
