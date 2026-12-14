import Link from 'next/link';
import { ArrowLeft, Lock } from 'lucide-react';

export const metadata = {
  title: 'Privacy Policy — Mindcraft Hypnotherapy',
};

export default function PrivacyPolicyPage() {
  return (
    <main className="min-h-screen bg-[#060814] text-slate-200 py-14 px-5">
      <div className="max-w-3xl mx-auto space-y-8">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs font-semibold text-cyan-300 hover:underline"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Mindcraft
        </Link>

        <div className="border-b border-white/10 pb-6">
          <span className="text-xs font-bold uppercase tracking-widest text-cyan-300 flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5" /> Client Confidentiality
          </span>
          <h1 className="text-3xl md:text-4xl font-extrabold text-white mt-2">
            Privacy Policy
          </h1>
          <p className="text-xs text-slate-400 mt-2">Last Updated: December 2026</p>
        </div>

        <section className="space-y-6 text-sm leading-relaxed text-slate-300">
          <div>
            <h2 className="text-lg font-bold text-white mb-2">
              1. Information We Collect
            </h2>
            <p>
              When you enroll in a batch, book a 1-on-1 session, or use our private
              consultation chat, we collect only the details needed to deliver your
              session: your full name, WhatsApp phone number, email address, and any
              voluntary message you send to the practitioner.
            </p>
          </div>

          <div>
            <h2 className="text-lg font-bold text-white mb-2">
              2. How Your Information Is Used
            </h2>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>
                To unlock your batch WhatsApp group invite and live Zoom/Google Meet
                joining links.
              </li>
              <li>
                To coordinate private 1-on-1 session timings and send pre-session
                preparation instructions.
              </li>
              <li>
                To allow you to retrieve your enrolled sessions via the &ldquo;My
                Sessions&rdquo; portal.
              </li>
            </ul>
          </div>

          <div>
            <h2 className="text-lg font-bold text-white mb-2">
              3. Confidentiality & Data Protection
            </h2>
            <p>
              All personal concerns shared during 1-on-1 chats or private hypnotherapy
              consultations are treated with strict practitioner confidentiality. We do
              not sell, rent, or trade your phone number, email, or personal details to
              third-party marketers.
            </p>
          </div>

          <div>
            <h2 className="text-lg font-bold text-white mb-2">
              4. Payment Security
            </h2>
            <p>
              Online payments are processed through encrypted third-party payment
              gateways (such as Razorpay). Mindcraft does not store your credit/debit
              card numbers, CVV, or UPI PINs on our servers.
            </p>
          </div>

          <div>
            <h2 className="text-lg font-bold text-white mb-2">
              5. Data Removal Requests
            </h2>
            <p>
              You may request deletion of your chat history or enrollment contact record
              at any time by messaging us through the website consultation desk or
              registered WhatsApp support.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}