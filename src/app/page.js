'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import HypnoOrb from './components/HypnoOrb';
import TherapistChat from './components/TherapistChat';
import { db } from './lib/firebase';
import {
  collection,
  onSnapshot,
  addDoc,
  doc,
  updateDoc,
  increment,
  serverTimestamp,
  query,
  orderBy,
  where,
  getDocs,
} from 'firebase/firestore';
import {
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
  Flame,
  Moon,
  Rocket,
  Radio,
  Search,
  Quote,
  Sparkles,
  Star,
  Menu,
  MapPin,
  ExternalLink,
  PlayCircle,
} from 'lucide-react';

const FALLBACK_BATCHES = [
  {
    id: 'demo-1',
    isDemo: true,
    sessionType: 'group',
    title: 'Deep Stress & Overthinking Reset',
    tag: 'Live Soon',
    accent: 'amber',
    date: 'Starts 20 Dec 2026',
    time: '8:00 PM – 9:15 PM IST',
    duration: '5 Days Live Batch',
    seatsLeft: 4,
    price: 999,
    description:
      'Guided subconscious relaxation techniques to quiet racing thoughts, release stored tension, and restore mental clarity.',
    whatsappGroupLink: 'https://chat.whatsapp.com',
    liveMeetLink: 'https://meet.google.com',
  },
  {
    id: 'demo-2',
    isDemo: true,
    sessionType: 'group',
    title: 'Restorative Sleep & Subconscious Calm',
    tag: 'Evening Batch',
    accent: 'cyan',
    date: 'Starts 27 Dec 2026',
    time: '9:30 PM – 10:30 PM IST',
    duration: '4 Days Live Batch',
    seatsLeft: 11,
    price: 799,
    description:
      'Reprogram nighttime anxiety and fall into deep, uninterrupted sleep using clinical self-hypnosis anchors.',
    whatsappGroupLink: 'https://chat.whatsapp.com',
    liveMeetLink: 'https://meet.google.com',
  },
  {
    id: 'demo-3',
    isDemo: true,
    sessionType: 'group',
    title: 'Confidence, Focus & Habit Mastery',
    tag: 'New Year Special',
    accent: 'violet',
    date: 'Starts 3 Jan 2027',
    time: '7:00 PM – 8:30 PM IST',
    duration: '7 Days Live Batch',
    seatsLeft: 8,
    price: 1499,
    description:
      'Break subconscious mental blocks, eliminate procrastination, and build unshakeable focus for career and personal goals.',
    whatsappGroupLink: 'https://chat.whatsapp.com',
    liveMeetLink: 'https://meet.google.com',
  },
];

const FALLBACK_PRIVATE_TOPICS = [
  {
    id: 'demo-1on1-1',
    isDemo: true,
    sessionType: 'one-on-one',
    title: 'Personal Anxiety, Phobia & Emotional Block Release',
    tag: '1-on-1 Confidential',
    accent: 'violet',
    date: 'Custom Slot Coordinated via WhatsApp',
    time: 'Flexible Evening & Weekend Slots',
    duration: '60 Mins Private Call',
    price: 2499,
    description:
      'Work one-on-one in a private, judgment-free session tailored specifically to your personal challenges, emotional blocks, or deep relaxation goals.',
    liveMeetLink: 'https://meet.google.com',
  },
];

const FAQS = [
  {
    question: 'Will I lose control or be unconscious during hypnosis?',
    answer:
      'No. Clinical hypnosis is a state of deeply focused relaxation—similar to being absorbed in a calm piece of music. You remain fully aware, hear every word, and can open your eyes or stop at any moment.',
  },
  {
    question: 'Do online live batches work as effectively as in-person sessions?',
    answer:
      'Yes. Because hypnosis works through voice guidance and mental focus, experiencing a session from the comfort and safety of your own home often allows deeper relaxation than a clinic room.',
  },
  {
    question: 'How do I join the batch or 1-on-1 session after enrolling?',
    answer:
      'Immediately after confirmation, your private access links unlock on screen and remain accessible anytime inside "My Sessions" in the top bar.',
  },
  {
    question: 'What do I need to prepare before a session starts?',
    answer:
      'Just a quiet room where you will not be disturbed for 60–75 minutes, comfortable seating or a bed, and earphones/headphones for clear audio immersion.',
  },
];

const CARD_THEMES = {
  amber: {
    card: 'bg-gradient-to-b from-amber-500/[0.11] via-[#0d1122] to-[#090d1c] border-amber-400/30 hover:border-amber-400/60 shadow-lg shadow-amber-950/20',
    badge: 'bg-amber-400 text-slate-950 font-bold',
    iconBg: 'bg-amber-400/15 text-amber-300 border-amber-400/30',
    btn: 'bg-gradient-to-r from-amber-400 to-orange-400 text-slate-950 hover:brightness-110',
  },
  cyan: {
    card: 'bg-gradient-to-b from-cyan-500/[0.12] via-[#0b1326] to-[#090d1c] border-cyan-400/30 hover:border-cyan-400/60 shadow-lg shadow-cyan-950/20',
    badge: 'bg-cyan-400 text-slate-950 font-bold',
    iconBg: 'bg-cyan-400/15 text-cyan-300 border-cyan-400/30',
    btn: 'bg-gradient-to-r from-cyan-400 to-sky-400 text-slate-950 hover:brightness-110',
  },
  violet: {
    card: 'bg-gradient-to-b from-purple-500/[0.14] via-[#110e26] to-[#090d1c] border-purple-400/30 hover:border-purple-400/60 shadow-lg shadow-purple-950/25',
    badge: 'bg-gradient-to-r from-purple-400 to-indigo-400 text-slate-950 font-bold',
    iconBg: 'bg-purple-400/15 text-purple-300 border-purple-400/30',
    btn: 'bg-gradient-to-r from-purple-400 to-indigo-400 text-slate-950 hover:brightness-110',
  },
};

function parsePromoMedia(item) {
  const url = (item.videoUrl || '').trim();
  if (
    item.mediaType === 'image' ||
    /\.(jpg|jpeg|png|webp|gif|avif)(\?.*)?$/i.test(url) ||
    url.includes('ibb.co')
  ) {
    return { type: 'image', src: url };
  }

  const shortsMatch = url.match(/youtube\.com\/shorts\/([a-zA-Z0-9_-]+)/);
  if (shortsMatch && shortsMatch[1]) {
    return {
      type: 'youtube',
      isShort: true,
      src: `https://www.youtube.com/embed/${shortsMatch[1]}`,
    };
  }

  const ytMatch = url.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/)|youtu\.be\/)([a-zA-Z0-9_-]+)/
  );
  if (ytMatch && ytMatch[1]) {
    return {
      type: 'youtube',
      isShort: false,
      src: `https://www.youtube.com/embed/${ytMatch[1]}`,
    };
  }

  return { type: 'mp4', isShort: false, src: url };
}

export default function HomePage() {
  const [allSessions, setAllSessions] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [manualGoogleReviews, setManualGoogleReviews] = useState([]);
  const [syncedGoogleReviews, setSyncedGoogleReviews] = useState([]);
  const [googleMapsUrl, setGoogleMapsUrl] = useState('');
  const [googleBadgeText, setGoogleBadgeText] = useState('');
  const [googleRating, setGoogleRating] = useState(null);
  const [googleTotalReviews, setGoogleTotalReviews] = useState(0);
  const [promoMedia, setPromoMedia] = useState([]);

  const [selectedSession, setSelectedSession] = useState(null);
  const [formData, setFormData] = useState({ name: '', whatsapp: '', email: '' });
  const [submitting, setSubmitting] = useState(false);
  const [bookedRecord, setBookedRecord] = useState(null);

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isBreathing, setIsBreathing] = useState(false);
  const [breathSeconds, setBreathSeconds] = useState(0);

  const [openFaq, setOpenFaq] = useState(0);
  const [showMySessions, setShowMySessions] = useState(false);
  const [enrolledList, setEnrolledList] = useState([]);
  const [lookupPhone, setLookupPhone] = useState('');
  const [lookupLoading, setLookupLoading] = useState(false);
  const [uncleImgSrc, setUncleImgSrc] = useState('/uncle.jpg');

  const [ratingTargetId, setRatingTargetId] = useState(null);
  const [ratingStars, setRatingStars] = useState(5);
  const [ratingComment, setRatingComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [ratedIds, setRatedIds] = useState([]);

  useEffect(() => {
    const unsubBatches = onSnapshot(
      query(collection(db, 'batches'), orderBy('createdAt', 'desc')),
      (snapshot) => {
        setAllSessions(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })));
      },
      () => setAllSessions([])
    );

    const unsubRev = onSnapshot(
      query(collection(db, 'reviews'), orderBy('createdAt', 'desc')),
      (snapshot) => {
        setReviews(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })));
      },
      () => setReviews([])
    );

    const unsubManualGoogle = onSnapshot(
      query(collection(db, 'google_reviews'), orderBy('createdAt', 'desc')),
      (snapshot) => {
        setManualGoogleReviews(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })));
      },
      () => setManualGoogleReviews([])
    );

    const unsubPromo = onSnapshot(
      query(collection(db, 'promo_videos'), orderBy('createdAt', 'desc')),
      (snapshot) => {
        setPromoMedia(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })));
      },
      () => setPromoMedia([])
    );

    const unsubMapsSettings = onSnapshot(
      doc(db, 'settings', 'googleMaps'),
      (snap) => {
        if (snap.exists()) {
          const data = snap.data();
          setGoogleMapsUrl(data.googleMapsUrl || '');
          setGoogleBadgeText(data.googleBadgeText || '');
          setGoogleRating(data.rating || null);
          setGoogleTotalReviews(data.totalReviews || 0);
          if (Array.isArray(data.cachedReviews)) {
            setSyncedGoogleReviews(data.cachedReviews);
          }
        }
      },
      () => {}
    );

    return () => {
      unsubBatches();
      unsubRev();
      unsubManualGoogle();
      unsubPromo();
      unsubMapsSettings();
    };
  }, []);

  useEffect(() => {
    const saved = localStorage.getItem('THE THE MINDCRAFT_enrollments');
    if (saved) {
      try {
        setEnrolledList(JSON.parse(saved));
      } catch {
        setEnrolledList([]);
      }
    }
    const savedRated = localStorage.getItem('THE THE MINDCRAFT_rated_ids');
    if (savedRated) {
      try {
        setRatedIds(JSON.parse(savedRated));
      } catch {
        setRatedIds([]);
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
    setBreathSeconds(24);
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
    setBookedRecord(null);
  };

  const handleConfirmBooking = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    const isOneOnOne = selectedSession.sessionType === 'one-on-one';

    const enrollmentPayload = {
      batchId: selectedSession.id || 'private-1on1',
      sessionType: isOneOnOne ? 'one-on-one' : 'group',
      sessionTitle: selectedSession.title,
      price: selectedSession.price,
      date: selectedSession.date || 'Scheduled Session',
      time: selectedSession.time || '8:00 PM IST',
      studentName: formData.name.trim(),
      whatsapp: formData.whatsapp.trim(),
      email: formData.email.trim(),
      whatsappGroupLink: isOneOnOne
        ? ''
        : selectedSession.whatsappGroupLink || 'https://chat.whatsapp.com',
      liveMeetLink: selectedSession.liveMeetLink || 'https://meet.google.com',
    };

    try {
      const docRef = await addDoc(collection(db, 'enrollments'), {
        ...enrollmentPayload,
        createdAt: serverTimestamp(),
      });

      if (selectedSession.id && !selectedSession.isDemo && !isOneOnOne) {
        await updateDoc(doc(db, 'batches', selectedSession.id), {
          seatsLeft: increment(-1),
        });
      }

      const savedItem = { id: docRef.id, ...enrollmentPayload };
      const updated = [savedItem, ...enrolledList];
      setEnrolledList(updated);
      localStorage.setItem('THE THE MINDCRAFT_enrollments', JSON.stringify(updated));
      setBookedRecord(savedItem);
    } catch (err) {
      alert('Could not complete enrollment: ' + err.message);
    }
    setSubmitting(false);
  };

  const handleLookupSessions = async (e) => {
    e.preventDefault();
    if (!lookupPhone.trim()) return;
    setLookupLoading(true);
    try {
      const q = query(
        collection(db, 'enrollments'),
        where('whatsapp', '==', lookupPhone.trim())
      );
      const snap = await getDocs(q);
      const found = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      setEnrolledList(found);
      localStorage.setItem('THE THE MINDCRAFT_enrollments', JSON.stringify(found));
    } catch (err) {
      alert('Lookup failed: ' + err.message);
    }
    setLookupLoading(false);
  };

  const handleSubmitReview = async (e, enrollment) => {
    e.preventDefault();
    if (!ratingComment.trim()) return;
    setSubmittingReview(true);
    try {
      await addDoc(collection(db, 'reviews'), {
        batchId: enrollment.batchId || '',
        sessionTitle: enrollment.sessionTitle || enrollment.title,
        studentName: enrollment.studentName || 'Verified Participant',
        rating: Number(ratingStars),
        comment: ratingComment.trim(),
        createdAt: serverTimestamp(),
      });

      const updatedRated = [...ratedIds, enrollment.id];
      setRatedIds(updatedRated);
      localStorage.setItem('THE THE MINDCRAFT_rated_ids', JSON.stringify(updatedRated));
      setRatingTargetId(null);
      setRatingComment('');
      setRatingStars(5);
    } catch (err) {
      alert('Could not submit rating: ' + err.message);
    }
    setSubmittingReview(false);
  };

  const getSessionRatingBadge = (session) => {
    const matched = reviews.filter(
      (r) =>
        r.batchId === session.id ||
        (r.sessionTitle || '').toLowerCase() === (session.title || '').toLowerCase()
    );
    if (matched.length === 0) return null;
    const avg = (
      matched.reduce((s, r) => s + (Number(r.rating) || 0), 0) / matched.length
    ).toFixed(1);
    return { avg, count: matched.length };
  };

  const renderAccentIcon = (accent) => {
    if (accent === 'amber') return <Flame className="w-4 h-4" />;
    if (accent === 'violet') return <Rocket className="w-4 h-4" />;
    return <Moon className="w-4 h-4" />;
  };

  const liveGroupBatches = allSessions.filter((s) => s.sessionType !== 'one-on-one');
  const livePrivateTopics = allSessions.filter((s) => s.sessionType === 'one-on-one');

  const displayedBatches =
    liveGroupBatches.length > 0 ? liveGroupBatches : FALLBACK_BATCHES;
  const displayedPrivateTopics =
    livePrivateTopics.length > 0 ? livePrivateTopics : FALLBACK_PRIVATE_TOPICS;

  const allGoogleReviews = [...syncedGoogleReviews, ...manualGoogleReviews];
  const combinedItems = [...allGoogleReviews, ...reviews];
  const computedAvg =
    combinedItems.length > 0
      ? (
          combinedItems.reduce((s, r) => s + (Number(r.rating) || 0), 0) /
          combinedItems.length
        ).toFixed(1)
      : null;

  const headlineRating = googleRating ? Number(googleRating).toFixed(1) : computedAvg;
  const headlineCount =
    googleTotalReviews > 0 ? googleTotalReviews : combinedItems.length;
  const headlinePct = headlineRating
    ? Math.round((Number(headlineRating) / 5) * 100)
    : null;

  return (
    <main className="min-h-screen bg-[#060814] text-slate-100 selection:bg-purple-500/30 relative overflow-x-hidden">
      {/* Ambient Cosmic Color-Grade Glows */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="absolute -top-32 left-1/4 w-[520px] h-[520px] rounded-full bg-purple-600/15 blur-[130px]" />
        <div className="absolute top-24 right-1/6 w-[460px] h-[460px] rounded-full bg-cyan-500/15 blur-[130px]" />
        <div className="absolute bottom-1/4 left-1/3 w-[480px] h-[480px] rounded-full bg-amber-500/10 blur-[140px]" />
      </div>

      {/* Responsive Navbar */}
      <nav className="sticky top-0 z-40 backdrop-blur-xl bg-[#060814]/85 border-b border-white/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-5 h-16 flex items-center justify-between gap-2">
          <a href="#" className="flex items-center gap-2.5 group shrink-0">
            <div className="relative w-9 h-9 sm:w-10 sm:h-10 rounded-xl overflow-hidden border border-cyan-400/40 bg-[#0c1226] shadow-md shadow-purple-500/20 group-hover:scale-105 transition">
              <img
                src="/logo.png"
                alt="The THE THE MINDCRAFT Logo"
                className="w-full h-full object-cover"
              />
            </div>
            <div>
              <span className="text-base sm:text-xl font-extrabold tracking-wide bg-gradient-to-r from-cyan-300 via-purple-300 to-amber-300 bg-clip-text text-transparent block leading-none">
                The THE THE MINDCRAFT
              </span>
              <span className="text-[9px] sm:text-[10px] tracking-widest uppercase text-slate-400 block mt-0.5">
                hypnosis
              </span>
            </div>
          </a>

          <div className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-300">
            <a href="#batches" className="hover:text-cyan-300 transition">
              Group Batches
            </a>
            <a href="#private" className="hover:text-purple-300 transition">
              1-on-1 Sessions
            </a>
            <a href="#story" className="hover:text-amber-300 transition">
              Our Story
            </a>
            {promoMedia.length > 0 && (
              <a href="#media" className="hover:text-purple-300 transition">
                Gallery & Videos
              </a>
            )}
            {(allGoogleReviews.length > 0 || reviews.length > 0 || googleMapsUrl) && (
              <a href="#reviews" className="hover:text-amber-300 transition">
                Reviews
              </a>
            )}
            <a href="#faq" className="hover:text-cyan-300 transition">
              FAQ
            </a>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowMySessions(true)}
              className="px-3 py-2 rounded-full text-xs sm:text-sm font-medium bg-white/[0.06] hover:bg-white/[0.12] border border-white/15 text-slate-200 transition cursor-pointer flex items-center gap-1.5 whitespace-nowrap"
            >
              <span>My Sessions</span>
              {enrolledList.length > 0 && (
                <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-amber-400 text-slate-950 font-bold">
                  {enrolledList.length}
                </span>
              )}
            </button>

            <a
              href="#batches"
              className="hidden sm:inline-flex px-4 py-2 rounded-full text-xs sm:text-sm font-bold bg-gradient-to-r from-cyan-400 via-purple-400 to-indigo-400 text-slate-950 hover:brightness-110 transition shadow-md shadow-purple-500/20 whitespace-nowrap"
            >
              Join Batch
            </a>

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle Menu"
              className="md:hidden p-2 rounded-xl bg-white/[0.06] border border-white/15 text-slate-200 hover:text-white cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-[#090d1f]/98 border-b border-white/10 px-5 py-4 space-y-2 backdrop-blur-xl">
            <a
              href="#batches"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2.5 px-3 rounded-xl text-sm font-semibold text-slate-200 hover:bg-white/5 hover:text-cyan-300"
            >
              Group Batches
            </a>
            <a
              href="#private"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2.5 px-3 rounded-xl text-sm font-semibold text-slate-200 hover:bg-white/5 hover:text-purple-300"
            >
              Private 1-on-1 Sessions
            </a>
            <a
              href="#story"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2.5 px-3 rounded-xl text-sm font-semibold text-slate-200 hover:bg-white/5 hover:text-amber-300"
            >
              Founder&apos;s Story & Mission
            </a>
            {promoMedia.length > 0 && (
              <a
                href="#media"
                onClick={() => setMobileMenuOpen(false)}
                className="block py-2.5 px-3 rounded-xl text-sm font-semibold text-slate-200 hover:bg-white/5 hover:text-purple-300"
              >
                Gallery & Videos
              </a>
            )}
            {(allGoogleReviews.length > 0 || reviews.length > 0 || googleMapsUrl) && (
              <a
                href="#reviews"
                onClick={() => setMobileMenuOpen(false)}
                className="block py-2.5 px-3 rounded-xl text-sm font-semibold text-slate-200 hover:bg-white/5 hover:text-amber-300"
              >
                Google & Client Reviews
              </a>
            )}
            <a
              href="#faq"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2.5 px-3 rounded-xl text-sm font-semibold text-slate-200 hover:bg-white/5 hover:text-cyan-300"
            >
              FAQ & How It Works
            </a>
            <div className="pt-2 border-t border-white/10">
              <a
                href="#batches"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full py-3 rounded-xl font-bold text-sm bg-gradient-to-r from-cyan-400 via-purple-400 to-amber-300 text-slate-950 flex items-center justify-center"
              >
                Join Live Batch
              </a>
            </div>
          </div>
        )}
      </nav>

      {/* 3D Hero Section */}
      <section className="relative overflow-hidden min-h-[82dvh] flex items-center">
        <div className="absolute inset-0 z-0 opacity-95">
          <HypnoOrb isBreathing={isBreathing} />
        </div>

        <div className="absolute inset-0 bg-gradient-to-b from-[#060814]/20 via-[#060814]/55 to-[#060814] z-10 pointer-events-none" />

        <div className="relative z-20 max-w-6xl mx-auto px-4 sm:px-5 py-12 sm:py-16 text-center">
          <div className="inline-flex flex-wrap items-center justify-center gap-2 px-3.5 py-1.5 rounded-full bg-white/[0.06] border border-purple-400/35 text-cyan-200 text-[11px] sm:text-xs font-medium mb-5 backdrop-blur-md">
            <img
              src="/logo.png"
              alt="The THE THE MINDCRAFT"
              className="w-4 h-4 rounded-full object-cover shrink-0"
            />
            <span>The THE THE THE MINDCRAFT •Subconscious Coaching</span>
            {headlineRating && (
              <span className="px-2 py-0.5 rounded-full bg-amber-400/20 border border-amber-400/40 text-amber-300 font-bold">
                {headlineRating} ★ ({headlinePct}% Satisfaction)
              </span>
            )}
          </div>

          <h1 className="text-3xl sm:text-5xl md:text-6xl font-extrabold tracking-tight leading-tight max-w-3xl mx-auto">
            <span className="bg-gradient-to-r from-cyan-300 via-sky-200 to-purple-300 bg-clip-text text-transparent">
              Rewire Your Subconscious.
            </span>{' '}
            <span className="bg-gradient-to-r from-amber-300 via-yellow-200 to-amber-400 bg-clip-text text-transparent block sm:inline">
              Master Your Mind.
            </span>
          </h1>

          <p className="mt-4 sm:mt-5 text-sm sm:text-base md:text-lg text-slate-200/90 max-w-2xl mx-auto leading-relaxed">
            Join live guided hypnosis batches or book confidential 1-on-1 sessions
            at The THE THE MINDCRAFT to quiet overthinking, restore deep sleep, and unlock calm
            mental clarity.
          </p>

          {/* Interactive 24s Guided Calm Pill */}
          <div className="mt-6 sm:mt-7 flex justify-center">
            {!isBreathing ? (
              <button
                onClick={startGuidedCalm}
                className="inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-full bg-gradient-to-r from-cyan-500/15 via-purple-500/15 to-amber-500/15 hover:from-cyan-500/25 hover:to-purple-500/25 border border-cyan-400/40 text-cyan-100 text-xs sm:text-sm font-medium transition cursor-pointer backdrop-blur-md"
              >
                <Wind className="w-4 h-4 text-amber-300 shrink-0" />
                <span>Experience a 24-Second Guided Calm</span>
              </button>
            ) : (
              <div className="inline-flex flex-col sm:flex-row items-center gap-2 sm:gap-3 px-5 py-3 rounded-2xl bg-[#0b1024]/95 border border-amber-400/50 shadow-xl shadow-purple-500/20">
                <span className="text-xs sm:text-sm font-semibold text-amber-300 animate-pulse">
                  {getBreathInstruction()}
                </span>
                <div className="flex items-center gap-3">
                  <span className="text-xs text-cyan-300">{breathSeconds}s left</span>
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

          <div className="mt-7 sm:mt-8 flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 max-w-md sm:max-w-none mx-auto">
            <a
              href="#batches"
              className="w-full sm:w-auto px-7 py-3.5 rounded-full font-bold text-sm sm:text-base bg-gradient-to-r from-cyan-400 via-sky-300 to-amber-300 text-slate-950 hover:brightness-105 transition flex items-center justify-center gap-2 shadow-lg shadow-cyan-500/25 whitespace-nowrap"
            >
              <span>Explore Live Batches</span> <ArrowRight className="w-4 h-4" />
            </a>
            <a
              href="#private"
              className="w-full sm:w-auto px-7 py-3.5 rounded-full font-semibold text-sm sm:text-base bg-white/[0.06] hover:bg-white/[0.12] border border-purple-400/35 text-white transition backdrop-blur-md whitespace-nowrap"
            >
              Book Private 1-on-1 Session
            </a>
          </div>
        </div>
      </section>

      {/* Upcoming Group Batches Section */}
      <section id="batches" className="relative z-10 max-w-6xl mx-auto px-4 sm:px-5 py-16 sm:py-20">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 sm:mb-12">
          <div>
            <span className="text-amber-300 text-xs font-bold uppercase tracking-widest">
              Live Guided Cohorts
            </span>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold mt-1 bg-gradient-to-r from-white via-cyan-100 to-purple-200 bg-clip-text text-transparent">
              Upcoming Session Batches
            </h2>
          </div>
          <p className="text-slate-400 text-xs sm:text-sm mt-2 md:mt-0 max-w-md">
            Enroll in a batch to unlock the private WhatsApp group link and join live
            sessions directly when they start.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          {displayedBatches.map((batch) => {
            const theme = CARD_THEMES[batch.accent] || CARD_THEMES.cyan;
            const soldOut = batch.seatsLeft <= 0;
            const ratingInfo = getSessionRatingBadge(batch);
            return (
              <div
                key={batch.id}
                className={`rounded-2xl border p-5 sm:p-6 flex flex-col justify-between transition duration-300 ${theme.card}`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <div className="flex items-center gap-2">
                      <span
                        className={`w-7 h-7 rounded-lg border flex items-center justify-center shrink-0 ${theme.iconBg}`}
                      >
                        {renderAccentIcon(batch.accent)}
                      </span>
                      {batch.isLive ? (
                        <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-400 text-slate-950 flex items-center gap-1 animate-pulse">
                          <Radio className="w-3 h-3" /> LIVE NOW
                        </span>
                      ) : (
                        <span className={`px-2.5 py-1 rounded-full text-[11px] ${theme.badge}`}>
                          {batch.tag}
                        </span>
                      )}
                    </div>
                    <span
                      className={`text-xs flex items-center gap-1 font-semibold whitespace-nowrap ${
                        soldOut
                          ? 'text-red-400'
                          : batch.seatsLeft <= 5
                          ? 'text-amber-300'
                          : 'text-emerald-300'
                      }`}
                    >
                      <Users className="w-3.5 h-3.5" />{' '}
                      {soldOut ? 'Batch Full' : `${batch.seatsLeft} seats left`}
                    </span>
                  </div>

                  <h3 className="text-lg sm:text-xl font-bold text-white mb-2">
                    {batch.title}
                  </h3>

                  {ratingInfo && (
                    <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-400/15 border border-amber-400/30 text-amber-300 text-xs font-bold mb-2">
                      <Star className="w-3 h-3 fill-amber-300" />
                      <span>
                        {ratingInfo.avg} ({ratingInfo.count} reviews)
                      </span>
                    </div>
                  )}

                  <p className="text-xs sm:text-sm text-slate-300/80 leading-relaxed mb-5">
                    {batch.description}
                  </p>

                  <div className="space-y-2 text-xs sm:text-sm text-slate-200 border-t border-white/10 pt-4">
                    <div className="flex items-center gap-2.5">
                      <Calendar className="w-4 h-4 text-cyan-300 shrink-0" />
                      <span>{batch.date}</span>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <Clock className="w-4 h-4 text-amber-300 shrink-0" />
                      <span>
                        {batch.time} ({batch.duration})
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-white/10 flex items-center justify-between gap-3">
                  <div>
                    <span className="text-[11px] text-slate-400 block">Batch Fee</span>
                    <span className="text-xl sm:text-2xl font-extrabold text-white">
                      ₹{batch.price}
                    </span>
                  </div>
                  <button
                    disabled={soldOut}
                    onClick={() => handleOpenBooking(batch)}
                    className={`px-5 py-2.5 rounded-xl font-bold text-xs sm:text-sm transition cursor-pointer shadow-md whitespace-nowrap disabled:opacity-40 disabled:cursor-not-allowed ${theme.btn}`}
                  >
                    {soldOut ? 'Full' : 'Enroll Now'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Dynamic Private 1-on-1 Sessions Section */}
      <section id="private" className="relative z-10 max-w-6xl mx-auto px-4 sm:px-5 pb-16 sm:pb-20">
        <div className="rounded-3xl bg-gradient-to-br from-purple-950/50 via-[#0d1228] to-amber-950/25 border border-purple-400/30 p-5 sm:p-8 md:p-10 shadow-2xl shadow-purple-950/25">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-7 sm:mb-8 gap-4">
            <div>
              <div className="inline-flex items-center gap-2 text-amber-300 text-xs font-bold uppercase tracking-wider mb-2">
                <UserCheck className="w-4 h-4" /> Personalized & Confidential
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
                Private 1-on-1 hypnosis Sessions
              </h2>
            </div>
            <div className="flex flex-wrap gap-3 sm:gap-4 text-xs text-slate-200">
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-cyan-300" /> 1-on-1 Confidential
              </span>
              <span className="flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-amber-300" /> Flexible Scheduling
              </span>
            </div>
          </div>

          <div
            className={`grid ${
              displayedPrivateTopics.length === 1
                ? 'grid-cols-1'
                : 'sm:grid-cols-2 lg:grid-cols-3'
            } gap-5 sm:gap-6`}
          >
            {displayedPrivateTopics.map((topic) => {
              const theme = CARD_THEMES[topic.accent] || CARD_THEMES.violet;
              const ratingInfo = getSessionRatingBadge(topic);
              return (
                <div
                  key={topic.id}
                  className={`rounded-2xl border p-5 sm:p-6 flex flex-col justify-between transition ${theme.card}`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className={`px-3 py-1 rounded-full text-xs ${theme.badge}`}>
                        {topic.tag}
                      </span>
                      {topic.isLive && (
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-400 text-slate-950 animate-pulse">
                          ● LIVE NOW
                        </span>
                      )}
                    </div>

                    <h3 className="text-lg sm:text-xl font-bold text-white mb-2">
                      {topic.title}
                    </h3>

                    {ratingInfo && (
                      <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-400/15 border border-amber-400/30 text-amber-300 text-xs font-bold mb-2">
                        <Star className="w-3 h-3 fill-amber-300" />
                        <span>
                          {ratingInfo.avg} ({ratingInfo.count} reviews)
                        </span>
                      </div>
                    )}

                    <p className="text-xs sm:text-sm text-slate-300/85 leading-relaxed mb-5">
                      {topic.description}
                    </p>

                    <div className="space-y-2 text-xs text-slate-300 border-t border-white/10 pt-3">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-3.5 h-3.5 text-cyan-300 shrink-0" />
                        <span>{topic.date}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                        <span>
                          {topic.time} ({topic.duration})
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 pt-4 border-t border-white/10 flex items-center justify-between gap-3">
                    <div>
                      <span className="text-[11px] text-slate-400 block">Private Fee</span>
                      <span className="text-xl sm:text-2xl font-extrabold text-white">
                        ₹{topic.price}
                      </span>
                    </div>
                    <button
                      onClick={() => handleOpenBooking(topic)}
                      className={`px-5 py-2.5 rounded-xl font-bold text-xs sm:text-sm transition cursor-pointer shadow-md whitespace-nowrap ${theme.btn}`}
                    >
                      Book 1-on-1
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Founder's Story & Hypnotherapist Journey Section */}
      <section id="story" className="relative z-10 max-w-6xl mx-auto px-4 sm:px-5 pb-16 sm:pb-20">
        <div className="rounded-3xl bg-gradient-to-br from-[#0d1329] via-[#0a0e20] to-[#130d26] border border-amber-400/25 p-6 sm:p-8 md:p-12 shadow-2xl">
          <div className="grid md:grid-cols-12 gap-7 md:gap-10 items-center">
            <div className="md:col-span-5 flex flex-col items-center">
              <div className="relative w-full max-w-[260px] sm:max-w-[300px] aspect-[4/5] rounded-3xl p-1.5 bg-gradient-to-tr from-amber-400 via-purple-500 to-cyan-400 shadow-2xl shadow-purple-950/50">
                <div className="w-full h-full rounded-[20px] overflow-hidden bg-[#060814] relative">
                  <img
                    src={uncleImgSrc}
                    onError={() => setUncleImgSrc('/logo.png')}
                    alt="Founder & Clinical Hypnotherapist at The THE THE MINDCRAFT"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#060814] via-[#060814]/85 to-transparent p-4 text-left">
                    <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-amber-300 block">
                      Founder & Lead Practitioner
                    </span>
                    <h3 className="text-base sm:text-lg font-extrabold text-white">
                      The THE THE MINDCRAFT Clinical hypnosis
                    </h3>
                  </div>
                </div>
              </div>
            </div>

            <div className="md:col-span-7 space-y-4 sm:space-y-5">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-400/10 border border-amber-400/30 text-amber-300 text-xs font-bold uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5" /> Our Story & Mission
              </div>

              <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-white leading-tight">
                Why The THE THE MINDCRAFT Was Created:{' '}
                <span className="bg-gradient-to-r from-cyan-300 to-amber-300 bg-clip-text text-transparent">
                  Bringing Clarity to the Subconscious Mind
                </span>
              </h2>

              <blockquote className="p-4 rounded-2xl bg-white/[0.04] border-l-4 border-amber-400 text-xs sm:text-sm md:text-base italic text-slate-200 flex gap-3">
                <Quote className="w-5 h-5 sm:w-6 sm:h-6 text-amber-300 shrink-0" />
                <span>
                  &ldquo;Most people fight their own thoughts on the surface without ever
                  learning how to speak the calm language of their subconscious mind.
                  Once you understand how your mind works, lasting change becomes
                  natural.&rdquo;
                </span>
              </blockquote>

              <p className="text-xs sm:text-sm md:text-base text-slate-300 leading-relaxed">
                The THE THE MINDCRAFT began with a simple observation: countless people carry
                daily stress, sleepless nights, self-doubt, and emotional fatigue simply
                because no one ever taught them how to guide their own subconscious
                patterns.
              </p>

              <p className="text-xs sm:text-sm md:text-base text-slate-300 leading-relaxed">
                Through structured live group batches and confidential 1-on-1 clinical
                hypnosis sessions, every participant is first walked through the clear
                science of how the conscious and subconscious mind cooperate—followed by
                guided, practical sessions designed for real-world calm and focus.
              </p>

              <div className="grid sm:grid-cols-2 gap-3 pt-2 text-xs sm:text-sm text-slate-200">
                <div className="p-3.5 rounded-xl bg-white/[0.03] border border-white/10 flex items-center gap-2.5">
                  <Award className="w-5 h-5 text-amber-300 shrink-0" />
                  <span>Transparent, science-grounded explanation before every session</span>
                </div>
                <div className="p-3.5 rounded-xl bg-white/[0.03] border border-white/10 flex items-center gap-2.5">
                  <ShieldCheck className="w-5 h-5 text-cyan-300 shrink-0" />
                  <span>Safe, ethical, and judgment-free personal guidance</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Gallery Videos (Cloudinary) & Posters (ImgBB) Showcase */}
      {promoMedia.length > 0 && (
        <section id="media" className="relative z-10 max-w-6xl mx-auto px-4 sm:px-5 pb-16 sm:pb-20">
          <div className="mb-8 sm:mb-10">
            <span className="text-purple-300 text-xs font-bold uppercase tracking-widest flex items-center gap-1.5">
              <PlayCircle className="w-4 h-4" /> Insights, Posters & Session Previews
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
              Explore The THE THE MINDCRAFT
            </h2>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {promoMedia.map((item) => {
              const parsed = parsePromoMedia(item);
              return (
                <div
                  key={item.id}
                  className="rounded-2xl bg-[#0b1024] border border-purple-400/25 overflow-hidden flex flex-col justify-between shadow-lg"
                >
                  <div className="bg-black flex items-center justify-center">
                    {parsed.type === 'image' ? (
                      <img
                        src={parsed.src}
                        alt={item.title}
                        className="w-full max-h-[420px] object-contain"
                      />
                    ) : parsed.type === 'youtube' ? (
                      <div
                        className={`w-full ${
                          parsed.isShort ? 'aspect-[9/16] max-h-[420px]' : 'aspect-video'
                        }`}
                      >
                        <iframe
                          src={parsed.src}
                          title={item.title}
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                          className="w-full h-full border-0"
                        />
                      </div>
                    ) : (
                      <video
                        src={parsed.src}
                        controls
                        playsInline
                        preload="metadata"
                        className="w-full max-h-[420px] object-contain"
                      />
                    )}
                  </div>

                  <div className="p-4 border-t border-white/10">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-cyan-300 block">
                      {item.tag}
                    </span>
                    <h3 className="text-sm sm:text-base font-bold text-white mt-1">
                      {item.title}
                    </h3>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Google Maps Reviews & Verified Participant Ratings Section */}
      {(allGoogleReviews.length > 0 || reviews.length > 0 || googleMapsUrl) && (
        <section id="reviews" className="relative z-10 max-w-6xl mx-auto px-4 sm:px-5 pb-16 sm:pb-20">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 sm:mb-10 gap-4">
            <div>
              <span className="text-amber-300 text-xs font-bold uppercase tracking-widest">
                Google Maps & Verified Client Feedback
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
                {headlineRating
                  ? `Rated ${headlineRating} / 5.0 ★ by Our Clients`
                  : 'Trusted on Google Maps'}
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {headlinePct && (
                <div className="px-4 py-2 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-xs font-bold">
                  {headlinePct}% Satisfaction ({headlineCount} Reviews)
                </div>
              )}

              {googleMapsUrl && (
                <a
                  href={googleMapsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="px-4 py-2 rounded-full bg-white text-slate-950 font-bold text-xs flex items-center gap-1.5 hover:bg-amber-200 transition shadow-md"
                >
                  <MapPin className="w-3.5 h-3.5 text-red-600" />
                  <span>{googleBadgeText || 'Read All on Google Maps'}</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
            {allGoogleReviews.map((gr, idx) => (
              <div
                key={gr.id || idx}
                className="p-5 sm:p-6 rounded-2xl bg-gradient-to-b from-white/[0.06] to-[#0b1024] border border-emerald-400/30 flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <div className="text-amber-300 text-sm">
                      {'★'.repeat(gr.rating || 5)}
                      {'☆'.repeat(5 - (gr.rating || 5))}
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-[10px] font-bold flex items-center gap-1">
                      <MapPin className="w-3 h-3" /> Google Maps
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-200 leading-relaxed italic">
                    &ldquo;{gr.reviewText}&rdquo;
                  </p>
                </div>

                <div className="border-t border-white/10 pt-3 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    {gr.authorPhoto && (
                      <img
                        src={gr.authorPhoto}
                        alt={gr.reviewerName}
                        referrerPolicy="no-referrer"
                        className="w-7 h-7 rounded-full object-cover shrink-0"
                      />
                    )}
                    <div className="min-w-0">
                      <span className="font-bold text-xs sm:text-sm text-white block truncate">
                        {gr.reviewerName}
                      </span>
                      <span className="text-[10px] text-slate-400 block">
                        {gr.timeAgo}
                      </span>
                    </div>
                  </div>
                  {googleMapsUrl && (
                    <a
                      href={googleMapsUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[11px] text-cyan-300 hover:underline shrink-0"
                    >
                      Verified
                    </a>
                  )}
                </div>
              </div>
            ))}

            {reviews.slice(0, 6).map((rev) => (
              <div
                key={rev.id}
                className="p-5 sm:p-6 rounded-2xl bg-white/[0.03] border border-amber-400/20 flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-center gap-1 text-amber-300 text-sm mb-3">
                    {'★'.repeat(rev.rating)}
                    {'☆'.repeat(5 - rev.rating)}
                  </div>
                  <p className="text-xs sm:text-sm text-slate-200 leading-relaxed italic">
                    &ldquo;{rev.comment}&rdquo;
                  </p>
                </div>

                <div className="border-t border-white/10 pt-3">
                  <span className="font-bold text-sm text-white block">
                    {rev.studentName}
                  </span>
                  <span className="text-xs text-cyan-300">{rev.sessionTitle}</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* FAQ Accordion Section */}
      <section id="faq" className="relative z-10 max-w-4xl mx-auto px-4 sm:px-5 pb-20 sm:pb-24">
        <div className="text-center mb-8 sm:mb-10">
          <span className="text-purple-300 text-xs font-bold uppercase tracking-wider">
            Common Questions
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold mt-1">
            Understanding hypnosis
          </h2>
        </div>

        <div className="space-y-3">
          {FAQS.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div
                key={idx}
                className="rounded-2xl bg-white/[0.03] border border-white/10 hover:border-purple-400/30 overflow-hidden transition"
              >
                <button
                  onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                  className="w-full px-5 sm:px-6 py-4 text-left flex items-center justify-between gap-4 font-semibold text-sm sm:text-base text-white cursor-pointer"
                >
                  <span>{faq.question}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-amber-300 shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 sm:px-6 pb-5 text-xs sm:text-sm text-slate-300 leading-relaxed border-t border-white/5 pt-3">
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Branded Footer */}
      <footer className="relative z-10 border-t border-white/10 bg-[#050711] pt-10 pb-24 sm:py-12 px-4 sm:px-5">
        <div className="max-w-6xl mx-auto space-y-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <img
                src="/logo.png"
                alt="The THE THE MINDCRAFT Logo"
                className="w-9 h-9 rounded-lg object-cover border border-white/15"
              />
              <div>
                <span className="font-bold text-sm bg-gradient-to-r from-cyan-300 to-amber-300 bg-clip-text text-transparent block">
                  The THE THE MINDCRAFT hypnosis
                </span>
                <span className="text-[11px] text-slate-400">
                  Guided Subconscious Coaching & Clinical hypnosis
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-5 sm:gap-6 text-xs font-medium text-slate-300">
              {googleMapsUrl && (
                <a
                  href={googleMapsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-emerald-300 transition flex items-center gap-1"
                >
                  <MapPin className="w-3.5 h-3.5 text-emerald-400" /> Google Maps
                </a>
              )}
              <Link href="/terms" className="hover:text-amber-300 transition">
                Terms & Conditions
              </Link>
              <Link href="/privacy-policy" className="hover:text-cyan-300 transition">
                Privacy Policy
              </Link>
              <Link href="/refund-policy" className="hover:text-purple-300 transition">
                Refund & Cancellation
              </Link>
            </div>
          </div>

          <div className="border-t border-white/5 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-slate-500">
            <p>© 2026 The THE THE MINDCRAFT hypnosis & Wellness. All rights reserved.</p>
            <p className="text-center sm:text-right max-w-md">
              Wellness Notice: hypnosis sessions are educational and complementary
              mind-wellness practices and do not replace medical or psychiatric treatment.
            </p>
          </div>
        </div>
      </footer>

      {/* Enrollment Modal */}
      {selectedSession && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-4">
          <div className="bg-[#0b1024] border border-purple-400/30 rounded-2xl max-w-md w-full p-5 sm:p-6 relative shadow-2xl shadow-purple-950/40 max-h-[88dvh] overflow-y-auto">
            <button
              onClick={() => setSelectedSession(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {!bookedRecord ? (
              <>
                <div className="flex items-center gap-3 mb-3 pr-6">
                  <img
                    src="/logo.png"
                    alt="The THE THE MINDCRAFT"
                    className="w-10 h-10 rounded-xl object-cover border border-cyan-400/30 shrink-0"
                  />
                  <div>
                    <span className="text-[11px] text-amber-300 font-bold uppercase tracking-wider block">
                      {selectedSession.sessionType === 'one-on-one'
                        ? 'The THE THE MINDCRAFT • 1-on-1 Booking'
                        : 'The THE THE MINDCRAFT • Batch Enrollment'}
                    </span>
                    <h3 className="text-base sm:text-lg font-bold text-white leading-snug">
                      {selectedSession.title}
                    </h3>
                  </div>
                </div>

                <p className="text-sm text-slate-300">
                  Session Fee:{' '}
                  <strong className="text-cyan-300">₹{selectedSession.price}</strong>
                </p>

                <form onSubmit={handleConfirmBooking} className="mt-4 space-y-3.5">
                  <div>
                    <label className="block text-xs text-slate-300 mb-1">Full Name</label>
                    <input
                      type="text"
                      required
                      placeholder="Enter your full name"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/15 text-sm focus:outline-none focus:border-cyan-400"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-slate-300 mb-1">
                      WhatsApp Number (For Session Coordination)
                    </label>
                    <input
                      type="tel"
                      required
                      placeholder="+91 98765 43210"
                      value={formData.whatsapp}
                      onChange={(e) =>
                        setFormData({ ...formData, whatsapp: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/15 text-sm focus:outline-none focus:border-purple-400"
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
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/15 text-sm focus:outline-none focus:border-amber-400"
                    />
                  </div>

                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    By confirming, you agree to The THE THE MINDCRAFT{' '}
                    <Link href="/terms" target="_blank" className="text-cyan-300 underline">
                      Terms & Wellness Disclaimer
                    </Link>
                    ,{' '}
                    <Link
                      href="/privacy-policy"
                      target="_blank"
                      className="text-cyan-300 underline"
                    >
                      Privacy Policy
                    </Link>
                    , and{' '}
                    <Link
                      href="/refund-policy"
                      target="_blank"
                      className="text-cyan-300 underline"
                    >
                      Refund Policy
                    </Link>
                    .
                  </p>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-3 rounded-xl font-bold text-sm bg-gradient-to-r from-cyan-400 via-purple-400 to-amber-300 text-slate-950 hover:brightness-110 transition cursor-pointer"
                  >
                    {submitting
                      ? 'Confirming...'
                      : `Confirm & Unlock Access (₹${selectedSession.price})`}
                  </button>
                </form>
              </>
            ) : (
              <div className="text-center py-4">
                <div className="relative w-16 h-16 mx-auto mb-3">
                  <img
                    src="/logo.png"
                    alt="The THE THE MINDCRAFT"
                    className="w-16 h-16 rounded-2xl object-cover border border-emerald-400/50"
                  />
                  <CheckCircle2 className="w-6 h-6 text-emerald-400 bg-[#0b1024] rounded-full absolute -bottom-1 -right-1" />
                </div>
                <h3 className="text-xl font-bold text-white">Session Access Unlocked!</h3>
                <p className="text-sm text-slate-300 mt-2">
                  Thank you, <strong>{bookedRecord.studentName}</strong>. Your private
                  session links are ready below and saved in <strong>My Sessions</strong>.
                </p>

                <div className="mt-5 space-y-2.5">
                  {bookedRecord.whatsappGroupLink && (
                    <a
                      href={bookedRecord.whatsappGroupLink}
                      target="_blank"
                      rel="noreferrer"
                      className="w-full py-3 rounded-xl bg-emerald-500 text-slate-950 font-bold text-sm flex items-center justify-center gap-2 hover:brightness-110 transition"
                    >
                      <MessageCircle className="w-4 h-4" /> Join Private WhatsApp Group
                    </a>
                  )}
                  <a
                    href={bookedRecord.liveMeetLink}
                    target="_blank"
                    rel="noreferrer"
                    className="w-full py-3 rounded-xl bg-gradient-to-r from-cyan-400 to-purple-400 text-slate-950 font-bold text-sm flex items-center justify-center gap-2"
                  >
                    <Video className="w-4 h-4" /> Open Live Session Link
                  </a>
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
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-4">
          <div className="bg-[#0b1024] border border-cyan-400/30 rounded-2xl max-w-lg w-full p-5 sm:p-6 relative max-h-[88dvh] overflow-y-auto shadow-2xl">
            <button
              onClick={() => setShowMySessions(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 pr-6">
              <img
                src="/logo.png"
                alt="The THE THE MINDCRAFT"
                className="w-9 h-9 rounded-xl object-cover border border-cyan-400/30 shrink-0"
              />
              <div>
                <span className="text-[11px] text-cyan-300 font-bold uppercase tracking-wider block">
                  The THE THE MINDCRAFT Portal
                </span>
                <h3 className="text-lg sm:text-xl font-bold text-white">
                  My Enrolled Sessions
                </h3>
              </div>
            </div>

            <form onSubmit={handleLookupSessions} className="mt-4 flex gap-2">
              <input
                type="tel"
                placeholder="Enter registered WhatsApp number..."
                value={lookupPhone}
                onChange={(e) => setLookupPhone(e.target.value)}
                className="flex-1 min-w-0 px-3.5 py-2 rounded-xl bg-white/5 border border-white/15 text-xs focus:outline-none focus:border-cyan-400"
              />
              <button
                type="submit"
                disabled={lookupLoading}
                className="px-4 py-2 rounded-xl bg-cyan-500 text-slate-950 font-bold text-xs flex items-center gap-1 cursor-pointer shrink-0"
              >
                <Search className="w-3.5 h-3.5" />
                {lookupLoading ? '...' : 'Find'}
              </button>
            </form>

            {enrolledList.length === 0 ? (
              <div className="py-10 text-center text-sm text-slate-400">
                No active enrollments found yet. Enroll in a batch or search your
                registered WhatsApp number above to unlock your links.
              </div>
            ) : (
              <div className="mt-5 space-y-4">
                {enrolledList.map((item) => {
                  const alreadyRated = ratedIds.includes(item.id);
                  const isRatingThis = ratingTargetId === item.id;
                  return (
                    <div
                      key={item.id}
                      className="p-4 rounded-xl bg-white/5 border border-white/10 space-y-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h4 className="font-bold text-sm sm:text-base text-white">
                            {item.sessionTitle || item.title}
                          </h4>
                          <p className="text-xs text-slate-400 mt-0.5">
                            {item.date} • {item.time}
                          </p>
                        </div>

                        {alreadyRated ? (
                          <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-[11px] font-bold shrink-0">
                            ★ Rated
                          </span>
                        ) : (
                          <button
                            onClick={() => {
                              setRatingTargetId(isRatingThis ? null : item.id);
                              setRatingStars(5);
                              setRatingComment('');
                            }}
                            className="px-2.5 py-1 rounded-full bg-amber-400/20 hover:bg-amber-400/30 border border-amber-400/40 text-amber-300 text-[11px] font-bold flex items-center gap-1 cursor-pointer shrink-0"
                          >
                            <Star className="w-3 h-3" /> Rate
                          </button>
                        )}
                      </div>

                      <div
                        className={`grid ${
                          item.whatsappGroupLink ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1'
                        } gap-2.5 pt-1`}
                      >
                        {item.whatsappGroupLink && (
                          <a
                            href={item.whatsappGroupLink}
                            target="_blank"
                            rel="noreferrer"
                            className="py-2.5 px-3 rounded-lg bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-xs font-semibold flex items-center justify-center gap-1.5 hover:bg-emerald-500/30 transition"
                          >
                            <MessageCircle className="w-4 h-4" /> WhatsApp Group
                          </a>
                        )}
                        <a
                          href={item.liveMeetLink}
                          target="_blank"
                          rel="noreferrer"
                          className="py-2.5 px-3 rounded-lg bg-gradient-to-r from-cyan-400 to-amber-300 text-slate-950 text-xs font-bold flex items-center justify-center gap-1.5 hover:brightness-110 transition"
                        >
                          <Video className="w-4 h-4" /> Join Live Session
                        </a>
                      </div>

                      {isRatingThis && !alreadyRated && (
                        <form
                          onSubmit={(e) => handleSubmitReview(e, item)}
                          className="pt-3 border-t border-white/10 space-y-2.5"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs text-slate-300 font-semibold">
                              Rate your session:
                            </span>
                            <div className="flex items-center gap-1">
                              {[1, 2, 3, 4, 5].map((star) => (
                                <button
                                  type="button"
                                  key={star}
                                  onClick={() => setRatingStars(star)}
                                  className="cursor-pointer p-0.5"
                                >
                                  <Star
                                    className={`w-5 h-5 ${
                                      star <= ratingStars
                                        ? 'text-amber-300 fill-amber-300'
                                        : 'text-slate-600'
                                    }`}
                                  />
                                </button>
                              ))}
                            </div>
                          </div>

                          <textarea
                            rows={2}
                            required
                            placeholder="Share how this session helped you..."
                            value={ratingComment}
                            onChange={(e) => setRatingComment(e.target.value)}
                            className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/15 text-xs focus:outline-none focus:border-amber-400"
                          />

                          <button
                            type="submit"
                            disabled={submittingReview}
                            className="w-full py-2 rounded-xl bg-amber-400 text-slate-950 font-bold text-xs cursor-pointer"
                          >
                            {submittingReview ? 'Submitting...' : 'Submit Rating'}
                          </button>
                        </form>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Floating 1-on-1 Chat */}
      <TherapistChat />
    </main>
  );
}