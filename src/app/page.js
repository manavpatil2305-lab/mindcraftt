'use client';

import { useState } from 'react';
import HypnoOrb from './components/HypnoOrb';
import {
  Sparkles,
  Calendar,
  Clock,
  Users,
  CheckCircle2,
  ArrowRight,
  UserCheck,
  ShieldCheck,
  X,
} from 'lucide-react';

const BATCHES = [
  {
    id: 'batch-1',
    title: 'Deep Stress & Overthinking Reset',
    tag: 'Most Popular',
    date: 'Starts 20 Dec 2026',
    time: '8:00 PM – 9:15 PM IST',
    duration: '5 Days Live Batch',
    seatsLeft: 7,
    price: 999,
    description:
      'Guided subconscious relaxation techniques to quiet racing thoughts, release stored tension, and restore mental clarity.',
  },
  {
    id: 'batch-2',
    title: 'Restorative Sleep & Subconscious Calm',
    tag: 'Evening Batch',
    date: 'Starts 27 Dec 2026',
    time: '9:30 PM – 10:30 PM IST',
    duration: '4 Days Live Batch',
    seatsLeft: 11,
    price: 799,
    description:
      'Reprogram nighttime anxiety and fall into deep, uninterrupted sleep using clinical self-hypnosis anchors.',
  },
  {
    id: 'batch-3',
    title: 'Confidence, Focus & Habit Mastery',
    tag: 'New Year Special',
    date: 'Starts 3 Jan 2027',
    time: '7:00 PM – 8:30 PM IST',
    duration: '7 Days Live Batch',
    seatsLeft: 5,
    price: 1499,
    description:
      'Break subconscious mental blocks, eliminate procrastination, and build unshakeable focus for career and personal goals.',
  },
];

export default function HomePage() {
  const [selectedSession, setSelectedSession] = useState(null);
  const [formData, setFormData] = useState({ name: '', whatsapp: '', email: '' });
  const [booked, setBooked] = useState(false);

  const handleOpenBooking = (item) => {
    setSelectedSession(item);
    setBooked(false);
  };

  const handleConfirmBooking = (e) => {
    e.preventDefault();
    setBooked(true);
  };

  return (
    <main className="min-h-screen bg-[#060913] text-slate-100 selection:bg-cyan-500/30">
      {/* Navbar */}
      <nav className="sticky top-0 z-40 backdrop-blur-md bg-[#060913]/80 border-b border-white/10">
        <div className="max-w-6xl mx-auto px-5 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-cyan-400 to-indigo-500 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-slate-950" />
            </div>
            <span className="text-xl font-bold tracking-wide bg-gradient-to-r from-white to-cyan-300 bg-clip-text text-transparent">
              Mindcraft
            </span>
          </div>

          <div className="hidden md:flex items-center gap-8 text-sm text-slate-300">
            <a href="#batches" className="hover:text-cyan-400 transition">
              Group Batches
            </a>
            <a href="#private" className="hover:text-cyan-400 transition">
              1-on-1 Sessions
            </a>
            <a href="#how-it-works" className="hover:text-cyan-400 transition">
              How It Works
            </a>
          </div>

          <a
            href="#batches"
            className="px-4 py-2 rounded-full text-sm font-medium bg-cyan-500 hover:bg-cyan-400 text-slate-950 transition"
          >
            Join a Batch
          </a>
        </div>
      </nav>

      {/* 3D Hero Section */}
      <section className="relative overflow-hidden min-h-[85vh] flex items-center">
        <div className="absolute inset-0 z-0 opacity-90">
          <HypnoOrb />
        </div>

        <div className="absolute inset-0 bg-gradient-to-b from-[#060913]/30 via-[#060913]/60 to-[#060913] z-10 pointer-events-none" />

        <div className="relative z-20 max-w-6xl mx-auto px-5 py-20 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/5 border border-cyan-400/30 text-cyan-300 text-xs font-medium mb-6">
            <Sparkles className="w-3.5 h-3.5" />
            Guided Clinical Hypnotherapy & Subconscious Coaching
          </div>

          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight leading-tight max-w-3xl mx-auto">
            Rewire Your Subconscious.{' '}
            <span className="bg-gradient-to-r from-cyan-400 via-sky-300 to-indigo-400 bg-clip-text text-transparent">
              Master Your Mind.
            </span>
          </h1>

          <p className="mt-6 text-base md:text-lg text-slate-300 max-w-2xl mx-auto leading-relaxed">
            Join live guided hypnotherapy batches or book confidential 1-on-1 sessions
            to overcome stress, improve sleep, and unlock calm mental focus.
          </p>

          <div className="mt-9 flex flex-col sm:flex-row items-center justify-center gap-4">
            <a
              href="#batches"
              className="w-full sm:w-auto px-7 py-3.5 rounded-full font-semibold bg-gradient-to-r from-cyan-400 to-indigo-500 text-slate-950 hover:opacity-95 transition flex items-center justify-center gap-2 shadow-lg shadow-cyan-500/20"
            >
              Explore Live Batches <ArrowRight className="w-4 h-4" />
            </a>
            <a
              href="#private"
              className="w-full sm:w-auto px-7 py-3.5 rounded-full font-semibold bg-white/5 hover:bg-white/10 border border-white/15 text-white transition"
            >
              Book Private 1-on-1 Session
            </a>
          </div>
        </div>
      </section>

      {/* Upcoming Group Batches Section */}
      <section id="batches" className="max-w-6xl mx-auto px-5 py-20">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12">
          <div>
            <span className="text-cyan-400 text-sm font-semibold uppercase tracking-wider">
              Live Guided Cohorts
            </span>
            <h2 className="text-3xl md:text-4xl font-bold mt-1">
              Upcoming Session Batches
            </h2>
          </div>
          <p className="text-slate-400 text-sm mt-2 md:mt-0 max-w-md">
            Enroll in a batch to get instant access to the private batch WhatsApp group
            and live session link.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {BATCHES.map((batch) => (
            <div
              key={batch.id}
              className="rounded-2xl bg-white/[0.03] border border-white/10 hover:border-cyan-400/40 p-6 flex flex-col justify-between transition duration-300"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-4">
                  <span className="px-3 py-1 rounded-full text-xs font-medium bg-cyan-500/15 text-cyan-300 border border-cyan-400/20">
                    {batch.tag}
                  </span>
                  <span className="text-xs text-amber-300 flex items-center gap-1">
                    <Users className="w-3.5 h-3.5" /> {batch.seatsLeft} seats left
                  </span>
                </div>

                <h3 className="text-xl font-bold text-white mb-2">{batch.title}</h3>
                <p className="text-sm text-slate-400 leading-relaxed mb-6">
                  {batch.description}
                </p>

                <div className="space-y-2.5 text-sm text-slate-300 border-t border-white/10 pt-4">
                  <div className="flex items-center gap-2.5">
                    <Calendar className="w-4 h-4 text-cyan-400" />
                    <span>{batch.date}</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Clock className="w-4 h-4 text-cyan-400" />
                    <span>
                      {batch.time} ({batch.duration})
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-white/10 flex items-center justify-between">
                <div>
                  <span className="text-xs text-slate-400 block">Batch Fee</span>
                  <span className="text-2xl font-bold text-white">₹{batch.price}</span>
                </div>
                <button
                  onClick={() => handleOpenBooking(batch)}
                  className="px-5 py-2.5 rounded-xl font-semibold text-sm bg-cyan-500 hover:bg-cyan-400 text-slate-950 transition cursor-pointer"
                >
                  Enroll Now
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Private 1-on-1 Session Section */}
      <section id="private" className="max-w-6xl mx-auto px-5 pb-24">
        <div className="rounded-3xl bg-gradient-to-br from-indigo-950/60 via-[#0d1428] to-cyan-950/40 border border-cyan-400/20 p-8 md:p-12 flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="max-w-xl">
            <div className="inline-flex items-center gap-2 text-cyan-300 text-xs font-semibold uppercase tracking-wider mb-3">
              <UserCheck className="w-4 h-4" /> Personalized & Confidential
            </div>
            <h2 className="text-3xl font-bold text-white">
              Need Personal 1-on-1 Hypnotherapy?
            </h2>
            <p className="text-slate-300 mt-3 leading-relaxed text-sm md:text-base">
              Work directly with our certified hypnotherapist in a private session
              tailored specifically to your personal challenges, phobias, or emotional
              healing goals.
            </p>
            <div className="mt-5 flex flex-wrap gap-4 text-xs text-slate-300">
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-cyan-400" /> Confidential
              </span>
              <span className="flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-cyan-400" /> 60-Minute Private Call
              </span>
            </div>
          </div>

          <div className="w-full md:w-auto bg-[#060913]/80 border border-white/10 rounded-2xl p-6 text-center min-w-[260px]">
            <span className="text-xs text-slate-400">Private Consultation</span>
            <div className="text-3xl font-bold text-white mt-1">₹2,499</div>
            <span className="text-xs text-cyan-400 block mt-1">
              Flexible Evening & Weekend Slots
            </span>
            <button
              onClick={() =>
                handleOpenBooking({
                  title: 'Private 1-on-1 Hypnotherapy Session',
                  price: 2499,
                  date: 'Custom Slot After Booking',
                })
              }
              className="mt-5 w-full py-3 px-6 rounded-xl font-semibold text-sm bg-gradient-to-r from-cyan-400 to-indigo-500 text-slate-950 hover:opacity-95 transition cursor-pointer"
            >
              Book 1-on-1 Session
            </button>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="border-t border-white/10 bg-white/[0.01] py-16">
        <div className="max-w-6xl mx-auto px-5 text-center">
          <h2 className="text-2xl md:text-3xl font-bold mb-10">
            How Mindcraft Sessions Work
          </h2>
          <div className="grid md:grid-cols-3 gap-8 text-left">
            <div className="p-6 rounded-2xl bg-white/[0.02] border border-white/5">
              <span className="text-cyan-400 font-bold text-lg">01. Choose & Pay</span>
              <p className="text-sm text-slate-400 mt-2">
                Select an upcoming batch or private 1-on-1 session and complete your
                secure online fee payment.
              </p>
            </div>
            <div className="p-6 rounded-2xl bg-white/[0.02] border border-white/5">
              <span className="text-cyan-400 font-bold text-lg">
                02. Instant Batch Access
              </span>
              <p className="text-sm text-slate-400 mt-2">
                Immediately unlock your private batch WhatsApp group link and session
                preparation guide.
              </p>
            </div>
            <div className="p-6 rounded-2xl bg-white/[0.02] border border-white/5">
              <span className="text-cyan-400 font-bold text-lg">
                03. Join Live Session
              </span>
              <p className="text-sm text-slate-400 mt-2">
                When the session begins, click your live join button from your
                dashboard or WhatsApp group.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Booking Modal */}
      {selectedSession && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0d1324] border border-white/15 rounded-2xl max-w-md w-full p-6 relative">
            <button
              onClick={() => setSelectedSession(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {!booked ? (
              <>
                <span className="text-xs text-cyan-400 font-semibold uppercase">
                  Session Enrollment
                </span>
                <h3 className="text-xl font-bold mt-1">{selectedSession.title}</h3>
                <p className="text-sm text-slate-400 mt-1">
                  Fee: <strong className="text-white">₹{selectedSession.price}</strong>
                </p>

                <form onSubmit={handleConfirmBooking} className="mt-5 space-y-4">
                  <div>
                    <label className="block text-xs text-slate-300 mb-1">
                      Full Name
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Enter your name"
                      value={formData.name}
                      onChange={(e) =>
                        setFormData({ ...formData, name: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-sm focus:outline-none focus:border-cyan-400"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-slate-300 mb-1">
                      WhatsApp Number (For Batch Group Link)
                    </label>
                    <input
                      type="tel"
                      required
                      placeholder="+91 98765 43210"
                      value={formData.whatsapp}
                      onChange={(e) =>
                        setFormData({ ...formData, whatsapp: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-sm focus:outline-none focus:border-cyan-400"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-slate-300 mb-1">
                      Email Address
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="you@example.com"
                      value={formData.email}
                      onChange={(e) =>
                        setFormData({ ...formData, email: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-sm focus:outline-none focus:border-cyan-400"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 rounded-xl font-semibold text-sm bg-gradient-to-r from-cyan-400 to-indigo-500 text-slate-950 hover:opacity-95 transition cursor-pointer"
                  >
                    Proceed to Pay ₹{selectedSession.price}
                  </button>
                </form>
              </>
            ) : (
              <div className="text-center py-6">
                <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto mb-3" />
                <h3 className="text-xl font-bold">Details Saved!</h3>
                <p className="text-sm text-slate-300 mt-2">
                  Awesome, <strong>{formData.name}</strong>! Your UI flow works. Next,
                  we will wire up Razorpay + Firebase so paying unlocks the hidden
                  WhatsApp group link automatically.
                </p>
                <button
                  onClick={() => setSelectedSession(null)}
                  className="mt-6 px-6 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-sm font-medium cursor-pointer"
                >
                  Close Preview
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </main>
  );
}