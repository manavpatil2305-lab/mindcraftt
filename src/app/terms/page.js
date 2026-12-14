import Link from 'next/link';
import { ArrowLeft, ShieldAlert } from 'lucide-react';

export const metadata = {
  title: 'Terms & Conditions — Mindcraft Hypnotherapy',
};

export default function TermsPage() {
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
          <span className="text-xs font-bold uppercase tracking-widest text-amber-300">
            Legal & Compliance
          </span>
          <h1 className="text-3xl md:text-4xl font-extrabold text-white mt-2">
            Terms & Conditions
          </h1>
          <p className="text-xs text-slate-400 mt-2">Last Updated: December 2026</p>
        </div>

        {/* Important Wellness & Clinical Disclaimer Box */}
        <div className="p-5 rounded-2xl bg-amber-500/10 border border-amber-400/30 space-y-2">
          <h2 className="text-sm font-bold text-amber-300 flex items-center gap-2">
            <ShieldAlert className="w-4 h-4" /> Important Hypnotherapy & Wellness Disclaimer
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Mindcraft provides guided clinical hypnotherapy, relaxation training, and
            subconscious mindset coaching for personal growth, stress reduction, sleep
            support, and habit improvement. Our sessions are educational and
            complementary wellness services and do not replace licensed medical,
            psychiatric, or psychological diagnosis or emergency care. If you have a
            diagnosed psychiatric condition (such as psychosis, severe depression, or
            epilepsy), consult your physician before enrolling.
          </p>
        </div>

        <section className="space-y-6 text-sm leading-relaxed text-slate-300">
          <div>
            <h2 className="text-lg font-bold text-white mb-2">1. Acceptance of Terms</h2>
            <p>
              By accessing the Mindcraft website, registering for a live group batch, or
              booking a private 1-on-1 hypnotherapy session, you agree to comply with
              these Terms & Conditions.
            </p>
          </div>

          <div>
            <h2 className="text-lg font-bold text-white mb-2">
              2. Session Participation & Safety Guidelines
            </h2>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>
                Participants must be at least 18 years of age (or have explicit parent/guardian
                consent).
              </li>
              <li>
                Never listen to live hypnotherapy sessions or relaxation recordings while
                driving, operating machinery, or performing tasks requiring full physical
                alertness.
              </li>
              <li>
                Results vary from person to person depending on individual receptivity,
                consistency, and practice.
              </li>
            </ul>
          </div>

          <div>
            <h2 className="text-lg font-bold text-white mb-2">
              3. Access Links & Intellectual Property
            </h2>
            <p>
              Private WhatsApp group invite links, Zoom/Google Meet links, and session
              techniques shared during Mindcraft batches are strictly for registered
              participants. Sharing private session links or recording live sessions
              without written permission is prohibited.
            </p>
          </div>

          <div>
            <h2 className="text-lg font-bold text-white mb-2">
              4. Payments & Enrollment Confirmation
            </h2>
            <p>
              All batch fees and 1-on-1 consultation charges are displayed in Indian
              Rupees (INR). Seat reservation is confirmed upon successful online payment.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}