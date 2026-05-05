import Link from "next/link"
import { ArrowLeft } from "lucide-react"

export default function PrivacyPolicy() {
    return (
        <div className="min-h-screen bg-background p-6 md:p-12">
            <div className="max-w-3xl mx-auto">
                <Link href="/" className="inline-flex items-center gap-2 text-primary hover:underline mb-8">
                    <ArrowLeft className="w-4 h-4" /> Back to Home
                </Link>

                <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-6">Privacy Policy</h1>
                <p className="text-muted-foreground mb-8">Last updated: January 29, 2026</p>

                <div className="space-y-6 text-foreground">
                    <section>
                        <h2 className="text-2xl font-semibold mb-3">1. Information We Collect</h2>
                        <p className="leading-relaxed">
                            We collect information you provide directly to us, such as your name, email address, and financial data related to your income, expenses, and savings.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-semibold mb-3">2. How We Use Your Information</h2>
                        <p className="leading-relaxed">
                            We use the collected information to provide, maintain, and improve our services, including detailed financial tracking, analytics, and AI-powered insights.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-semibold mb-3">3. Data Security</h2>
                        <p className="leading-relaxed">
                            We presume the security of your data is paramount. We implement appropriate technical measures to protect your personal information against unauthorized access or disclosure.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-semibold mb-3">4. Contact Us</h2>
                        <p className="leading-relaxed">
                            If you have any questions about this Privacy Policy, please contact us at support@dakhli.com.
                        </p>
                    </section>
                </div>
            </div>
        </div>
    )
}
