import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export const metadata = {
  title: 'Refund & Cancellation Policy — Mindcraft Hypnotherapy',
};

export default function RefundPolicyPage() {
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
          <span className="text-xs font-bold uppercase tracking-widest text-purple-300">
            Booking Policies
          </span>
          <h1 className="text-3xl md:text-4xl font-extrabold text-white mt-2">
            Refund & Cancellation Policy
          </h1>
          <p className="text-xs text-slate-400 mt-2">Last Updated: December 2026</p>
        </div>

        <section className="space-y-6 text-sm leading-relaxed text-slate-300">
          <div>
            <h2 className="text-lg font-bold text-white mb-2">
              1. Group Batch Enrollments
            </h2>
            <p>
              Because each group batch has strictly limited seats and unlocks immediate
              access to private WhatsApp preparation groups, cancellations requested at
              least <strong>48 hours before</strong> the batch start date are eligible for
              either a full transfer to the next upcoming batch or a refund after standard
              payment gateway processing fees. Once a batch begins, fees are
              non-refundable.
            </p>
          </div>

          <div>
            <h2 className="text-lg font-bold text-white mb-2">
              2. Private 1-on-1 Sessions
            </h2>
            <p>
              You may reschedule a private 1-on-1 hypnotherapy session at no extra cost by
              notifying us on WhatsApp at least <strong>24 hours prior</strong> to your
              scheduled slot.
            </p>
          </div>

          <div>
            <h2 className="text-lg font-bold text-white mb-2">
              3. Practitioner Cancellation
            </h2>
            <p>
              If Mindcraft reschedules or cancels a batch due to unforeseen circumstances,
              participants will receive a full refund within 5–7 business days or priority
              entry into the rescheduled cohort.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}