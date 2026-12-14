'use client';

import { useState, useEffect } from 'react';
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
  Wind,
  ChevronDown,
  Award,
  Video,
  MessageCircle,
  HeartHandshake,
} from 'lucide-react';

const INITIAL_BATCHES = [
  {
    id: 'batch-1',
    title: 'Deep Stress & Overthinking Reset',
    tag: 'Live Soon',
    status: 'few-seats',
    date: 'Starts 20 Dec 2026',
    time: '8:00 PM – 9:15 PM IST',
    duration: '5 Days Live Batch',
    seatsLeft: 4,
    price: 999,
    description:
      'Guided subconscious relaxation techniques to quiet racing thoughts, release stored tension, and restore mental clarity.',
  },
  {
    id: 'batch-2',
    title: 'Restorative Sleep & Subconscious Calm',
    tag: 'Evening Batch',
    status: 'enrolling',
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
    status: 'enrolling',
    date: 'Starts 3 Jan 2027',
    time: '7:00 PM – 8:30 PM IST',
    duration: '7 Days Live Batch',
    seatsLeft: 8,
    price: 1499,
    description:
      'Break subconscious mental blocks, eliminate procrastination, and build unshakeable focus for career and personal goals.',
  },
];

const FAQS = [
  {
    question: 'Will I lose control or be unconscious during hypnotherapy?',
    answer:
      'No. Clinical hypnotherapy is a state of deeply focused relaxation—similar to being absorbed in a calm piece of music. You remain fully aware, hear every word, and can open your eyes or stop at any moment.',
  },
  {
    question: 'Do online live batches work as effectively as in-person sessions?',
    answer:
      'Yes. Because hypnotherapy works through voice guidance and mental focus, experiencing a session from the comfort and safety of your own home often allows deeper relaxation than a clinic room.',
  },
  {
    question: 'How do I join the batch after paying the fee?',
    answer:
      'Immediately after payment confirmation, your private batch WhatsApp group invite link and live session access button unlock automatically on screen and inside the "My Sessions" tab.',
  },
  {
    question: 'What do I need to prepare before a session starts?',
    answer:
      'Just a quiet room where you will not be disturbed for 60–75 minutes, comfortable seating or a bed, and earphones/headphones for clear audio immersion.',
  },
];

export default function HomePage() {
  const [selectedSession, setSelectedSession] = useState(null);
  const [formData, setFormData] = useState({ name: '', whatsapp: '', email: '' });
  const [booked, setBooked] = useState(false);

  // Guided Breathing State
  const [isBreathing, setIsBreathing] = useState(false);
  const [breathSeconds, setBreathSeconds] = useState(0);

  // FAQ & My Sessions Portal State
  const [openFaq, setOpenFaq] = useState(0);
  const [showMySessions, setShowMySessions] = useState(false);
  const [enrolledList, setEnrolledList] = useState([]);

  useEffect(() => {
    const saved = localStorage.getItem('mindcraft_demo_enrollments');
    if (saved) {
      try {
        setEnrolledList(JSON.parse(saved));
      } catch {
        setEnrolledList([]);
      }
    }
  }, []);

  useEffect(() => {
    if (!isBreathing) return;
    if (breathSeconds <= 0) {
      setIsBreathing(false);
      return;
    }
    const timer = setTimeout(() => {
      setBreathSeconds((prev) => prev - 1);
    }, 1000);
    return () => clearTimeout(timer);
  }, [isBreathing, breathSeconds]);

  const startGuidedCalm = () => {
    setIsBreathing(true);
    setBreathSeconds(24); // Two full 12-second calm cycles
  };

  const getBreathInstruction = () => {
    const elapsed = 24 - breathSeconds;
    const cyclePos = elapsed % 12;
    if (cyclePos < 4) return 'Inhale slowly through your nose... (4s)';
    if (cyclePos < 6) return 'Hold gently and relax your shoulders... (2s)';
    return 'Exhale completely and let go of tension... (6s)';
  };

  const handleOpenBooking = (item) => {
    setSelectedSession(item);
    setBooked(false);
  };

  const handleConfirmBooking = (e) => {
    e.preventDefault();
    const newEntry = {
      id: Date.now().toString(),
      title: selectedSession.title,
      date: selectedSession.date || 'Scheduled Batch',
      time: selectedSession.time || '8:00 PM IST',
      studentName: formData.name,
      whatsapp: formData.whatsapp,
      whatsappGroupLink: 'https://chat.whatsapp.com/mindcraft-preview-group',
      liveMeetLink: 'https://meet.google.com',
    };
    const updated = [newEntry, ...enrolledList];
    setEnrolledList(updated);
    localStorage.setItem('mindcraft_demo_enrollments', JSON.stringify(updated));
    setBooked(true);
  };

  return (
    <main className="min-h-screen bg-[#060913] text-slate-100 selection:bg-cyan-500/30">
      {/* Navbar */}
      <nav className="sticky top-0 z-40 backdrop-blur-md bg-[#060913]/85 border-b border-white/10">
        <div className="max-w-6xl mx-auto px-5 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-cyan-400 to-indigo-500 flex items-center justify-center shadow-md shadow-cyan-500/20">
              <Sparkles className="w-4 h-4 text-slate-950" />
            </div>
            <span className="text-xl font-bold tracking-wide bg-gradient-to-r from-white to-cyan-300 bg-clip-text text-transparent">
              Mindcraft
            </span>
          </div>

          <div className="hidden md:flex items-center gap-7 text-sm text-slate-300">
            <a href="#batches" className="hover:text-cyan-400 transition">
              Group Batches
            </a>
            <a href="#private" className="hover:text-cyan-400 transition">
              1-on-1 Sessions
            </a>
            <a href="#practitioner" className="hover:text-cyan-400 transition">
              Practitioner
            </a>
            <a href="#faq" className="hover:text-cyan-400 transition">
              FAQ
            </a>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={() => setShowMySessions(true)}
              className="px-3.5 py-2 rounded-full text-xs sm:text-sm font-medium bg-white/5 hover:bg-white/10 border border-white/15 text-slate-200 transition cursor-pointer flex items-center gap-1.5"
            >
              <span>My Sessions</span>
              {enrolledList.length > 0 && (
                <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-cyan-400 text-slate-950 font-bold">
                  {enrolledList.length}
                </span>
              )}
            </button>

            <a
              href="#batches"
              className="px-4 py-2 rounded-full text-xs sm:text-sm font-semibold bg-cyan-500 hover:bg-cyan-400 text-slate-950 transition"
            >
              Join Batch
            </a>
          </div>
        </div>
      </nav>

      {/* 3D Hero Section */}
      <section className="relative overflow-hidden min-h-[88vh] flex items-center">
        <div className="absolute inset-0 z-0 opacity-95">
          <HypnoOrb isBreathing={isBreathing} />
        </div>

        <div className="absolute inset-0 bg-gradient-to-b from-[#060913]/25 via-[#060913]/60 to-[#060913] z-10 pointer-events-none" />

        <div className="relative z-20 max-w-6xl mx-auto px-5 py-16 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/5 border border-cyan-400/30 text-cyan-300 text-xs font-medium mb-6">
            <Sparkles className="w-3.5 h-3.5" />
            Guided Clinical Hypnotherapy & Subconscious Coaching
          </div>

          <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight leading-tight max-w-3xl mx-auto">
            Rewire Your Subconscious.{' '}
            <span className="bg-gradient-to-r from-cyan-400 via-sky-300 to-indigo-400 bg-clip-text text-transparent">
              Master Your Mind.
            </span>
          </h1>

          <p className="mt-5 text-base md:text-lg text-slate-300 max-w-2xl mx-auto leading-relaxed">
            Join live guided hypnotherapy batches or book confidential 1-on-1 sessions
            to quiet overthinking, restore deep sleep, and build lasting calm.
          </p>

          {/* Interactive 24s Guided Calm Pill */}
          <div className="mt-7 flex justify-center">
            {!isBreathing ? (
              <button
                onClick={startGuidedCalm}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-400/40 text-cyan-200 text-xs sm:text-sm font-medium transition cursor-pointer"
              >
                <Wind className="w-4 h-4 text-cyan-400" />
                Experience a 24-Second Guided Calm
              </button>
            ) : (
              <div className="inline-flex flex-col sm:flex-row items-center gap-3 px-6 py-3 rounded-2xl bg-[#0b1326]/90 border border-cyan-400/50 shadow-lg shadow-cyan-500/15">
                <span className="text-sm font-semibold text-cyan-300 animate-pulse">
                  {getBreathInstruction()}
                </span>
                <div className="flex items-center gap-3">
                  <span className="text-xs text-slate-400">{breathSeconds}s left</span>
                  <button
                    onClick={() => setIsBreathing(false)}
                    className="text-xs text-slate-400 hover:text-white underline cursor-pointer"
                  >
                    Stop
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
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
            Enroll in a batch to unlock the private WhatsApp group link and join live
            sessions directly when they start.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {INITIAL_BATCHES.map((batch) => (
            <div
              key={batch.id}
              className="rounded-2xl bg-white/[0.03] border border-white/10 hover:border-cyan-400/40 p-6 flex flex-col justify-between transition duration-300"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-4">
                  <span className="px-3 py-1 rounded-full text-xs font-medium bg-cyan-500/15 text-cyan-300 border border-cyan-400/20">
                    {batch.tag}
                  </span>
                  <span
                    className={`text-xs flex items-center gap-1 font-medium ${
                      batch.seatsLeft <= 5 ? 'text-amber-300' : 'text-emerald-300'
                    }`}
                  >
                    <Users className="w-3.5 h-3.5" /> {batch.seatsLeft} seats left
                  </span>
                </div>

                <h3 className="text-xl font-bold text-white mb-2">{batch.title}</h3>
                <p className="text-sm text-slate-400 leading-relaxed mb-6">
                  {batch.description}
                </p>

                <div className="space-y-2.5 text-sm text-slate-300 border-t border-white/10 pt-4">
                  <div className="flex items-center gap-2.5">
                    <Calendar className="w-4 h-4 text-cyan-400 shrink-0" />
                    <span>{batch.date}</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Clock className="w-4 h-4 text-cyan-400 shrink-0" />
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
      <section id="private" className="max-w-6xl mx-auto px-5 pb-20">
        <div className="rounded-3xl bg-gradient-to-br from-indigo-950/60 via-[#0d1428] to-cyan-950/40 border border-cyan-400/20 p-8 md:p-12 flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="max-w-xl">
            <div className="inline-flex items-center gap-2 text-cyan-300 text-xs font-semibold uppercase tracking-wider mb-3">
              <UserCheck className="w-4 h-4" /> Personalized & Confidential
            </div>
            <h2 className="text-3xl font-bold text-white">
              Private 1-on-1 Hypnotherapy Sessions
            </h2>
            <p className="text-slate-300 mt-3 leading-relaxed text-sm md:text-base">
              Work one-on-one in a private, judgment-free session tailored specifically
              to your personal challenges, emotional blocks, phobias, or deep relaxation
              goals.
            </p>
            <div className="mt-5 flex flex-wrap gap-4 text-xs text-slate-300">
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-cyan-400" /> Private & Confidential
              </span>
              <span className="flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-cyan-400" /> 60-Minute Live Session
              </span>
            </div>
          </div>

          <div className="w-full md:w-auto bg-[#060913]/85 border border-white/10 rounded-2xl p-6 text-center min-w-[260px]">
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
                  date: 'Custom Slot Coordinated via WhatsApp',
                  time: '60-Minute Private Session',
                })
              }
              className="mt-5 w-full py-3 px-6 rounded-xl font-semibold text-sm bg-gradient-to-r from-cyan-400 to-indigo-500 text-slate-950 hover:opacity-95 transition cursor-pointer"
            >
              Book 1-on-1 Session
            </button>
          </div>
        </div>
      </section>

      {/* Meet Your Practitioner Section */}
      <section id="practitioner" className="max-w-6xl mx-auto px-5 pb-20">
        <div className="rounded-3xl bg-white/[0.02] border border-white/10 p-8 md:p-10 grid md:grid-cols-3 gap-8 items-center">
          <div className="flex flex-col items-center text-center md:border-r md:border-white/10 md:pr-8">
            <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-cyan-400/20 to-indigo-500/20 border border-cyan-400/40 flex items-center justify-center mb-4">
              <HeartHandshake className="w-10 h-10 text-cyan-300" />
            </div>
            <h3 className="text-xl font-bold text-white">Lead Hypnotherapist</h3>
            <p className="text-xs text-cyan-400 mt-1">
              Clinical Hypnotherapy & Mind Wellness Practitioner
            </p>
          </div>

          <div className="md:col-span-2 space-y-4">
            <span className="text-xs font-semibold uppercase tracking-wider text-cyan-400">
              About Mindcraft Guidance
            </span>
            <h2 className="text-2xl md:text-3xl font-bold text-white">
              Practical, Science-Grounded Subconscious Coaching
            </h2>
            <p className="text-sm md:text-base text-slate-300 leading-relaxed">
              Every Mindcraft batch and private session begins with a clear explanation of
              how the conscious and subconscious mind work together—removing mystery and
              helping you build practical self-hypnosis tools you can use every day.
            </p>
            <div className="grid sm:grid-cols-2 gap-3 pt-2 text-xs sm:text-sm text-slate-300">
              <div className="flex items-center gap-2">
                <Award className="w-4 h-4 text-cyan-400 shrink-0" />
                <span>Step-by-step pre-session orientation</span>
              </div>
              <div className="flex items-center gap-2">
                <Award className="w-4 h-4 text-cyan-400 shrink-0" />
                <span>Small batch sizes for personal attention</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Accordion Section */}
      <section id="faq" className="max-w-4xl mx-auto px-5 pb-24">
        <div className="text-center mb-10">
          <span className="text-cyan-400 text-xs font-semibold uppercase tracking-wider">
            Common Questions
          </span>
          <h2 className="text-3xl font-bold mt-1">Understanding Hypnotherapy</h2>
        </div>

        <div className="space-y-3">
          {FAQS.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div
                key={idx}
                className="rounded-2xl bg-white/[0.03] border border-white/10 overflow-hidden"
              >
                <button
                  onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                  className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 font-semibold text-sm sm:text-base text-white cursor-pointer"
                >
                  <span>{faq.question}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-cyan-400 shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-6 pb-5 text-sm text-slate-300 leading-relaxed border-t border-white/5 pt-3">
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/10 py-8 text-center text-xs text-slate-500">
        <p>© {new Date().getFullYear()} Mindcraft Hypnotherapy & Wellness. All rights reserved.</p>
      </footer>

      {/* Enrollment Modal */}
      {selectedSession && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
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
                    <label className="block text-xs text-slate-300 mb-1">Full Name</label>
                    <input
                      type="text"
                      required
                      placeholder="Enter your full name"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-sm focus:outline-none focus:border-cyan-400"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-slate-300 mb-1">
                      WhatsApp Number (For Private Batch Group)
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
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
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
              <div className="text-center py-4">
                <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto mb-3" />
                <h3 className="text-xl font-bold">Batch Access Unlocked!</h3>
                <p className="text-sm text-slate-300 mt-2">
                  Welcome, <strong>{formData.name}</strong>. Your enrollment is saved in{' '}
                  <strong>My Sessions</strong> in the top bar.
                </p>
                <div className="mt-5 space-y-2.5">
                  <button
                    onClick={() => {
                      setSelectedSession(null);
                      setShowMySessions(true);
                    }}
                    className="w-full py-2.5 rounded-xl bg-cyan-500 text-slate-950 font-semibold text-sm cursor-pointer"
                  >
                    Open My Sessions Portal
                  </button>
                  <button
                    onClick={() => setSelectedSession(null)}
                    className="w-full py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-sm font-medium cursor-pointer"
                  >
                    Done
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* My Sessions Portal Modal */}
      {showMySessions && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0d1324] border border-white/15 rounded-2xl max-w-lg w-full p-6 relative max-h-[85vh] overflow-y-auto">
            <button
              onClick={() => setShowMySessions(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <span className="text-xs text-cyan-400 font-semibold uppercase">
              Student Access Portal
            </span>
            <h3 className="text-xl font-bold mt-1">My Enrolled Sessions</h3>

            {enrolledList.length === 0 ? (
              <div className="py-10 text-center text-sm text-slate-400">
                No active enrollments found on this device yet. Enroll in any batch to
                unlock your private WhatsApp group and live session link.
              </div>
            ) : (
              <div className="mt-5 space-y-4">
                {enrolledList.map((item) => (
                  <div
                    key={item.id}
                    className="p-4 rounded-xl bg-white/5 border border-white/10 space-y-3"
                  >
                    <div>
                      <h4 className="font-bold text-white">{item.title}</h4>
                      <p className="text-xs text-slate-400 mt-0.5">
                        {item.date} • {item.time}
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5 pt-1">
                      <a
                        href={item.whatsappGroupLink}
                        target="_blank"
                        rel="noreferrer"
                        className="py-2.5 px-3 rounded-lg bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-xs font-semibold flex items-center justify-center gap-1.5 hover:bg-emerald-500/30 transition"
                      >
                        <MessageCircle className="w-4 h-4" /> WhatsApp Group
                      </a>
                      <a
                        href={item.liveMeetLink}
                        target="_blank"
                        rel="noreferrer"
                        className="py-2.5 px-3 rounded-lg bg-cyan-500 text-slate-950 text-xs font-semibold flex items-center justify-center gap-1.5 hover:bg-cyan-400 transition"
                      >
                        <Video className="w-4 h-4" /> Join Live Session
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </main>
  );
}