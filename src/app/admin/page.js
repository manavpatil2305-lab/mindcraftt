'use client';

import { useState, useEffect } from 'react';
import { auth, db } from '../lib/firebase';
import {
  signInWithEmailAndPassword,
  onAuthStateChanged,
  signOut,
} from 'firebase/auth';
import {
  collection,
  addDoc,
  onSnapshot,
  doc,
  setDoc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
  query,
  orderBy,
  getDocs,
} from 'firebase/firestore';
import {
  Plus,
  Trash2,
  Radio,
  Users,
  UserCheck,
  MessageCircle,
  Video,
  LogOut,
  Calendar,
  Clock,
  ExternalLink,
  CheckCircle2,
  Send,
  Star,
  ChevronLeft,
  MapPin,
  Film,
} from 'lucide-react';

export default function AdminDashboard() {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  const [activeTab, setActiveTab] = useState('sessions');
  const [sessions, setSessions] = useState([]);
  const [enrollments, setEnrollments] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [saving, setSaving] = useState(false);

  // Google Maps & Promo Videos State
  const [googleMapsUrl, setGoogleMapsUrl] = useState('');
  const [googleBadgeText, setGoogleBadgeText] = useState('5.0 ★ Rated on Google Maps');
  const [savingMapsSettings, setSavingMapsSettings] = useState(false);

  const [googleReviews, setGoogleReviews] = useState([]);
  const [newGoogleRev, setNewGoogleRev] = useState({
    reviewerName: '',
    rating: 5,
    timeAgo: 'Google Review',
    reviewText: '',
  });

  const [promoVideos, setPromoVideos] = useState([]);
  const [newVideo, setNewVideo] = useState({
    title: '',
    tag: 'Client Insight',
    videoUrl: '',
  });

  // 1-on-1 Live Chats State
  const [chats, setChats] = useState([]);
  const [selectedChat, setSelectedChat] = useState(null);
  const [chatMessages, setChatMessages] = useState([]);
  const [adminReply, setAdminReply] = useState('');

  const [newSession, setNewSession] = useState({
    sessionType: 'group',
    title: '',
    tag: 'Live Batch',
    accent: 'cyan',
    date: '',
    time: '',
    duration: '5 Days Live Batch',
    seatsLeft: 15,
    price: 999,
    description: '',
    whatsappGroupLink: '',
    liveMeetLink: '',
  });

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthLoading(false);
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    if (!user) return;

    const unsubBatches = onSnapshot(
      query(collection(db, 'batches'), orderBy('createdAt', 'desc')),
      (snapshot) => {
        setSessions(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })));
      }
    );

    const unsubEnroll = onSnapshot(
      query(collection(db, 'enrollments'), orderBy('createdAt', 'desc')),
      (snapshot) => {
        setEnrollments(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })));
      }
    );

    const unsubChats = onSnapshot(
      query(collection(db, 'chats'), orderBy('updatedAt', 'desc')),
      (snapshot) => {
        setChats(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })));
      }
    );

    const unsubReviews = onSnapshot(
      query(collection(db, 'reviews'), orderBy('createdAt', 'desc')),
      (snapshot) => {
        setReviews(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })));
      }
    );

    const unsubGoogleRevs = onSnapshot(
      query(collection(db, 'google_reviews'), orderBy('createdAt', 'desc')),
      (snapshot) => {
        setGoogleReviews(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })));
      }
    );

    const unsubVideos = onSnapshot(
      query(collection(db, 'promo_videos'), orderBy('createdAt', 'desc')),
      (snapshot) => {
        setPromoVideos(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })));
      }
    );

    const unsubSettings = onSnapshot(
      doc(db, 'settings', 'googleMaps'),
      (snap) => {
        if (snap.exists()) {
          const data = snap.data();
          if (data.googleMapsUrl) setGoogleMapsUrl(data.googleMapsUrl);
          if (data.googleBadgeText) setGoogleBadgeText(data.googleBadgeText);
        }
      }
    );

    return () => {
      unsubBatches();
      unsubEnroll();
      unsubChats();
      unsubReviews();
      unsubGoogleRevs();
      unsubVideos();
      unsubSettings();
    };
  }, [user]);

  useEffect(() => {
    if (!selectedChat) {
      setChatMessages([]);
      return;
    }

    const msgQuery = query(
      collection(db, 'chats', selectedChat.id, 'messages'),
      orderBy('createdAt', 'asc')
    );
    const unsubMsgs = onSnapshot(msgQuery, (snapshot) => {
      setChatMessages(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })));
    });

    return () => unsubMsgs();
  }, [selectedChat]);

  const handleSaveGoogleSettings = async (e) => {
    e.preventDefault();
    setSavingMapsSettings(true);
    try {
      await setDoc(
        doc(db, 'settings', 'googleMaps'),
        {
          googleMapsUrl: googleMapsUrl.trim(),
          googleBadgeText: googleBadgeText.trim(),
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
      alert('Google Maps settings saved!');
    } catch (err) {
      alert('Error saving Google Maps settings: ' + err.message);
    }
    setSavingMapsSettings(false);
  };

  const handleAddGoogleReview = async (e) => {
    e.preventDefault();
    if (!newGoogleRev.reviewerName.trim() || !newGoogleRev.reviewText.trim()) return;
    try {
      await addDoc(collection(db, 'google_reviews'), {
        reviewerName: newGoogleRev.reviewerName.trim(),
        rating: Number(newGoogleRev.rating),
        timeAgo: newGoogleRev.timeAgo.trim() || 'Google Review',
        reviewText: newGoogleRev.reviewText.trim(),
        createdAt: serverTimestamp(),
      });
      setNewGoogleRev({
        reviewerName: '',
        rating: 5,
        timeAgo: 'Google Review',
        reviewText: '',
      });
    } catch (err) {
      alert('Error adding Google review: ' + err.message);
    }
  };

  const handleDeleteGoogleReview = async (id) => {
    if (!confirm('Remove this Google Maps review?')) return;
    try {
      await deleteDoc(doc(db, 'google_reviews', id));
    } catch (err) {
      alert('Error: ' + err.message);
    }
  };

  const handleAddPromoVideo = async (e) => {
    e.preventDefault();
    if (!newVideo.title.trim() || !newVideo.videoUrl.trim()) return;
    try {
      await addDoc(collection(db, 'promo_videos'), {
        title: newVideo.title.trim(),
        tag: newVideo.tag.trim() || 'Promo Video',
        videoUrl: newVideo.videoUrl.trim(),
        createdAt: serverTimestamp(),
      });
      setNewVideo({ title: '', tag: 'Client Insight', videoUrl: '' });
    } catch (err) {
      alert('Error adding video: ' + err.message);
    }
  };

  const handleDeletePromoVideo = async (id) => {
    if (!confirm('Delete this promotional video from the website?')) return;
    try {
      await deleteDoc(doc(db, 'promo_videos', id));
    } catch (err) {
      alert('Error deleting video: ' + err.message);
    }
  };

  const handleOpenChat = async (chat) => {
    setSelectedChat(chat);
    if (chat.unreadByAdmin) {
      try {
        await updateDoc(doc(db, 'chats', chat.id), { unreadByAdmin: false });
      } catch {
        // Ignore
      }
    }
  };

  const handleDeleteChat = async (chatId, e) => {
    if (e) e.stopPropagation();
    if (!confirm('Delete this 1-on-1 chat conversation permanently?')) return;
    try {
      const msgsSnap = await getDocs(collection(db, 'chats', chatId, 'messages'));
      for (const m of msgsSnap.docs) {
        await deleteDoc(doc(db, 'chats', chatId, 'messages', m.id));
      }
      await deleteDoc(doc(db, 'chats', chatId));
      if (selectedChat?.id === chatId) {
        setSelectedChat(null);
      }
    } catch (err) {
      alert('Error deleting chat: ' + err.message);
    }
  };

  const handleSendAdminReply = async (e) => {
    e.preventDefault();
    if (!adminReply.trim() || !selectedChat) return;
    const text = adminReply.trim();
    setAdminReply('');

    try {
      await addDoc(collection(db, 'chats', selectedChat.id, 'messages'), {
        sender: 'therapist',
        text,
        createdAt: serverTimestamp(),
      });

      await updateDoc(doc(db, 'chats', selectedChat.id), {
        lastMessage: `Therapist: ${text}`,
        unreadByAdmin: false,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      alert('Reply failed: ' + err.message);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch {
      setLoginError('Invalid admin email or password. Check Firebase Authentication.');
    }
  };

  const handleTypeSwitch = (type) => {
    if (type === 'one-on-one') {
      setNewSession({
        ...newSession,
        sessionType: 'one-on-one',
        tag: '1-on-1 Private',
        accent: 'violet',
        date: 'Flexible Slot After Booking',
        time: 'Evening / Weekend Slot',
        duration: '60 Mins Private Call',
        price: 2499,
        whatsappGroupLink: '',
      });
    } else {
      setNewSession({
        ...newSession,
        sessionType: 'group',
        tag: 'Live Batch',
        accent: 'cyan',
        date: '',
        time: '',
        duration: '5 Days Live Batch',
        seatsLeft: 15,
        price: 999,
      });
    }
  };

  const handleCreateSession = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await addDoc(collection(db, 'batches'), {
        ...newSession,
        seatsLeft:
          newSession.sessionType === 'one-on-one'
            ? 999
            : Number(newSession.seatsLeft),
        price: Number(newSession.price),
        isLive: false,
        createdAt: serverTimestamp(),
      });

      handleTypeSwitch(newSession.sessionType);
      setNewSession((prev) => ({
        ...prev,
        title: '',
        description: '',
        whatsappGroupLink: '',
        liveMeetLink: '',
      }));
    } catch (err) {
      alert('Error publishing session: ' + err.message);
    }
    setSaving(false);
  };

  const toggleLiveStatus = async (item) => {
    try {
      await updateDoc(doc(db, 'batches', item.id), {
        isLive: !item.isLive,
      });
    } catch (err) {
      alert('Error updating live status: ' + err.message);
    }
  };

  const handleDeleteSession = async (id) => {
    if (!confirm('Delete this session from the website?')) return;
    try {
      await deleteDoc(doc(db, 'batches', id));
    } catch (err) {
      alert('Error deleting session: ' + err.message);
    }
  };

  const handleDeleteEnrollment = async (id) => {
    if (!confirm('Remove this enrollment record and deduct from revenue?')) return;
    try {
      await deleteDoc(doc(db, 'enrollments', id));
    } catch (err) {
      alert('Error deleting booking: ' + err.message);
    }
  };

  const handleDeleteReview = async (id) => {
    if (!confirm('Delete this client review?')) return;
    try {
      await deleteDoc(doc(db, 'reviews', id));
    } catch (err) {
      alert('Error deleting review: ' + err.message);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#060814] flex items-center justify-center text-cyan-300 text-sm">
        Loading The Mindcraft Admin...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-[#060814] text-slate-100 flex items-center justify-center p-4">
        <div className="max-w-md w-full rounded-3xl bg-[#0b1024] border border-purple-400/30 p-6 sm:p-8 shadow-2xl">
          <div className="flex flex-col items-center text-center mb-6">
            <img
              src="/logo.png"
              alt="The Mindcraft Logo"
              className="w-16 h-16 rounded-2xl object-cover border border-amber-400/40 mb-3"
            />
            <span className="text-xs font-bold uppercase tracking-widest text-amber-300">
              Practitioner Control Room
            </span>
            <h1 className="text-2xl font-extrabold text-white mt-1">
              The Mindcraft Admin
            </h1>
          </div>

          {loginError && (
            <div className="mb-4 p-3 rounded-xl bg-red-500/15 border border-red-400/40 text-red-200 text-xs">
              {loginError}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs text-slate-300 mb-1">Admin Email</label>
              <input
                type="email"
                required
                placeholder="admin@themindcraft.in"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/15 text-sm focus:outline-none focus:border-cyan-400"
              />
            </div>

            <div>
              <label className="block text-xs text-slate-300 mb-1">Password</label>
              <input
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/15 text-sm focus:outline-none focus:border-purple-400"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-xl font-bold text-sm bg-gradient-to-r from-cyan-400 via-purple-400 to-amber-300 text-slate-950 hover:brightness-110 transition cursor-pointer"
            >
              Sign In to Dashboard
            </button>
          </form>

          <div className="mt-6 text-center">
            <a href="/" className="text-xs text-slate-400 hover:text-cyan-300">
              ← Back to Public Website
            </a>
          </div>
        </div>
      </div>
    );
  }

  const totalRevenue = enrollments.reduce(
    (sum, item) => sum + (Number(item.price) || 0),
    0
  );
  const groupCount = sessions.filter((s) => s.sessionType !== 'one-on-one').length;
  const oneOnOneCount = sessions.filter((s) => s.sessionType === 'one-on-one').length;
  const unreadChatsCount = chats.filter((c) => c.unreadByAdmin).length;

  const allCombinedReviews = [...googleReviews, ...reviews];
  const avgRating =
    allCombinedReviews.length > 0
      ? (
          allCombinedReviews.reduce((sum, r) => sum + (Number(r.rating) || 0), 0) /
          allCombinedReviews.length
        ).toFixed(1)
      : '0.0';
  const ratingPercentage =
    allCombinedReviews.length > 0 ? Math.round((Number(avgRating) / 5) * 100) : 0;

  const batchRatingStats = sessions.map((session) => {
    const sessionReviews = reviews.filter(
      (r) =>
        r.batchId === session.id ||
        (r.sessionTitle || '').toLowerCase() === (session.title || '').toLowerCase()
    );
    const count = sessionReviews.length;
    const avg =
      count > 0
        ? (
            sessionReviews.reduce((s, r) => s + (Number(r.rating) || 0), 0) / count
          ).toFixed(1)
        : null;
    const pct = avg ? Math.round((Number(avg) / 5) * 100) : 0;
    return { ...session, reviewCount: count, avg, pct };
  });

  return (
    <div className="min-h-screen bg-[#060814] text-slate-100 pb-20">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 bg-[#060814]/90 backdrop-blur-xl border-b border-white/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-5 h-16 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <img
              src="/logo.png"
              alt="The Mindcraft"
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl object-cover border border-amber-400/40 shrink-0"
            />
            <div className="min-w-0">
              <span className="font-extrabold text-sm sm:text-base text-white block leading-none truncate">
                The Mindcraft Admin
              </span>
              <span className="text-[10px] sm:text-[11px] text-emerald-400 block truncate mt-0.5">
                ● Live Database & AI Desk
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <a
              href="/"
              target="_blank"
              className="px-2.5 sm:px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs flex items-center gap-1 text-slate-300 whitespace-nowrap"
            >
              <span>View Site</span> <ExternalLink className="w-3.5 h-3.5" />
            </a>
            <button
              onClick={() => signOut(auth)}
              className="px-2.5 sm:px-3 py-1.5 rounded-lg bg-red-500/15 hover:bg-red-500/25 border border-red-400/30 text-red-300 text-xs font-medium flex items-center gap-1 cursor-pointer whitespace-nowrap"
            >
              <LogOut className="w-3.5 h-3.5" /> <span>Logout</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-5 pt-6 sm:pt-8">
        {/* Top KPI Stats Row */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4 mb-6 sm:mb-8">
          <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-emerald-500/15 to-[#0b1024] border border-emerald-400/30 col-span-2 lg:col-span-1">
            <span className="text-xs text-emerald-300 font-semibold">
              Total Revenue
            </span>
            <div className="text-2xl font-extrabold text-white mt-1">
              ₹{totalRevenue.toLocaleString('en-IN')}
            </div>
            <span className="text-[11px] text-slate-400">
              From {enrollments.length} bookings
            </span>
          </div>

          <div className="p-4 sm:p-5 rounded-2xl bg-white/[0.03] border border-white/10">
            <span className="text-xs text-slate-400">Group Batches</span>
            <div className="text-xl sm:text-2xl font-extrabold text-cyan-300 mt-1">
              {groupCount}
            </div>
          </div>

          <div className="p-4 sm:p-5 rounded-2xl bg-white/[0.03] border border-white/10">
            <span className="text-xs text-slate-400">1-on-1 Topics</span>
            <div className="text-xl sm:text-2xl font-extrabold text-purple-300 mt-1">
              {oneOnOneCount}
            </div>
          </div>

          <div className="p-4 sm:p-5 rounded-2xl bg-white/[0.03] border border-white/10">
            <span className="text-xs text-slate-400">Overall Rating</span>
            <div className="text-xl sm:text-2xl font-extrabold text-amber-300 mt-1 flex items-center gap-1.5">
              <span>{avgRating} ★</span>
              {allCombinedReviews.length > 0 && (
                <span className="text-xs font-bold text-emerald-300">
                  ({ratingPercentage}%)
                </span>
              )}
            </div>
          </div>

          <div className="p-4 sm:p-5 rounded-2xl bg-white/[0.03] border border-white/10">
            <span className="text-xs text-slate-400">Promo Videos</span>
            <div className="text-xl sm:text-2xl font-extrabold text-sky-300 mt-1">
              {promoVideos.length}
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex overflow-x-auto gap-2.5 mb-8 border-b border-white/10 pb-4">
          <button
            onClick={() => setActiveTab('sessions')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition cursor-pointer whitespace-nowrap shrink-0 ${
              activeTab === 'sessions'
                ? 'bg-gradient-to-r from-cyan-400 to-purple-400 text-slate-950'
                : 'bg-white/5 text-slate-300 hover:bg-white/10'
            }`}
          >
            Batches & 1-on-1 ({sessions.length})
          </button>

          <button
            onClick={() => setActiveTab('promo')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition cursor-pointer flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
              activeTab === 'promo'
                ? 'bg-gradient-to-r from-amber-300 to-emerald-400 text-slate-950'
                : 'bg-white/5 text-slate-300 hover:bg-white/10'
            }`}
          >
            <Film className="w-4 h-4" />
            <span>Google Reviews & Videos</span>
          </button>

          <button
            onClick={() => setActiveTab('students')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition cursor-pointer whitespace-nowrap shrink-0 ${
              activeTab === 'students'
                ? 'bg-gradient-to-r from-amber-400 to-cyan-400 text-slate-950'
                : 'bg-white/5 text-slate-300 hover:bg-white/10'
            }`}
          >
            Enrollments ({enrollments.length})
          </button>

          <button
            onClick={() => setActiveTab('chats')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition cursor-pointer flex items-center gap-2 whitespace-nowrap shrink-0 ${
              activeTab === 'chats'
                ? 'bg-gradient-to-r from-emerald-400 to-cyan-400 text-slate-950'
                : 'bg-white/5 text-slate-300 hover:bg-white/10'
            }`}
          >
            <MessageCircle className="w-4 h-4" />
            <span>1-on-1 Chats ({chats.length})</span>
            {unreadChatsCount > 0 && (
              <span className="px-2 py-0.5 rounded-full text-[10px] bg-red-500 text-white font-extrabold">
                {unreadChatsCount} New
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('reviews')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition cursor-pointer flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
              activeTab === 'reviews'
                ? 'bg-gradient-to-r from-amber-300 to-purple-400 text-slate-950'
                : 'bg-white/5 text-slate-300 hover:bg-white/10'
            }`}
          >
            <Star className="w-4 h-4" />
            <span>Session Ratings ({reviews.length})</span>
          </button>
        </div>

        {/* TAB 1: MANAGE BATCHES & 1-ON-1 SESSIONS */}
        {activeTab === 'sessions' && (
          <div className="grid lg:grid-cols-5 gap-6 sm:gap-8">
            <div className="lg:col-span-2">
              <div className="rounded-2xl bg-[#0b1024] border border-cyan-400/25 p-5 sm:p-6">
                <h2 className="text-base sm:text-lg font-extrabold text-white flex items-center gap-2 mb-4">
                  <Plus className="w-5 h-5 text-cyan-400" /> Publish New Session
                </h2>

                <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-white/5 border border-white/10 mb-4">
                  <button
                    type="button"
                    onClick={() => handleTypeSwitch('group')}
                    className={`py-2 px-3 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                      newSession.sessionType === 'group'
                        ? 'bg-cyan-400 text-slate-950'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    <Users className="w-3.5 h-3.5" /> Group Batch
                  </button>
                  <button
                    type="button"
                    onClick={() => handleTypeSwitch('one-on-one')}
                    className={`py-2 px-3 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                      newSession.sessionType === 'one-on-one'
                        ? 'bg-purple-400 text-slate-950'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    <UserCheck className="w-3.5 h-3.5" /> 1-on-1 Topic
                  </button>
                </div>

                <form onSubmit={handleCreateSession} className="space-y-3.5 text-sm">
                  <div>
                    <label className="block text-xs text-slate-300 mb-1">
                      {newSession.sessionType === 'one-on-one'
                        ? '1-on-1 Session Topic'
                        : 'Batch Topic / Title'}
                    </label>
                    <input
                      type="text"
                      required
                      placeholder={
                        newSession.sessionType === 'one-on-one'
                          ? 'e.g. 1-on-1 Phobia & Deep Anxiety Release'
                          : 'e.g. Deep Stress & Overthinking Reset'
                      }
                      value={newSession.title}
                      onChange={(e) =>
                        setNewSession({ ...newSession, title: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/15 focus:outline-none focus:border-cyan-400"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs text-slate-300 mb-1">Badge Tag</label>
                      <input
                        type="text"
                        required
                        placeholder="Most Popular"
                        value={newSession.tag}
                        onChange={(e) =>
                          setNewSession({ ...newSession, tag: e.target.value })
                        }
                        className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/15 focus:outline-none focus:border-cyan-400"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-300 mb-1">
                        Card Theme
                      </label>
                      <select
                        value={newSession.accent}
                        onChange={(e) =>
                          setNewSession({ ...newSession, accent: e.target.value })
                        }
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#111730] border border-white/15 focus:outline-none focus:border-cyan-400"
                      >
                        <option value="cyan">Ocean Cyan</option>
                        <option value="amber">Royal Gold</option>
                        <option value="violet">Cosmic Violet</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs text-slate-300 mb-1">
                        {newSession.sessionType === 'one-on-one'
                          ? 'Schedule Note'
                          : 'Start Date'}
                      </label>
                      <input
                        type="text"
                        required
                        placeholder={
                          newSession.sessionType === 'one-on-one'
                            ? 'Custom Slot After Booking'
                            : 'Starts 20 Dec 2026'
                        }
                        value={newSession.date}
                        onChange={(e) =>
                          setNewSession({ ...newSession, date: e.target.value })
                        }
                        className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/15 focus:outline-none focus:border-cyan-400"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-300 mb-1">
                        Session Timing
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="8:00 PM – 9:15 PM IST"
                        value={newSession.time}
                        onChange={(e) =>
                          setNewSession({ ...newSession, time: e.target.value })
                        }
                        className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/15 focus:outline-none focus:border-cyan-400"
                      />
                    </div>
                  </div>

                  <div
                    className={`grid ${
                      newSession.sessionType === 'group' ? 'grid-cols-3' : 'grid-cols-2'
                    } gap-3`}
                  >
                    <div>
                      <label className="block text-xs text-slate-300 mb-1">Duration</label>
                      <input
                        type="text"
                        required
                        placeholder="60 Mins"
                        value={newSession.duration}
                        onChange={(e) =>
                          setNewSession({ ...newSession, duration: e.target.value })
                        }
                        className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/15 focus:outline-none focus:border-cyan-400"
                      />
                    </div>

                    {newSession.sessionType === 'group' && (
                      <div>
                        <label className="block text-xs text-slate-300 mb-1">Seats</label>
                        <input
                          type="number"
                          required
                          min="1"
                          value={newSession.seatsLeft}
                          onChange={(e) =>
                            setNewSession({ ...newSession, seatsLeft: e.target.value })
                          }
                          className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/15 focus:outline-none focus:border-cyan-400"
                        />
                      </div>
                    )}

                    <div>
                      <label className="block text-xs text-slate-300 mb-1">Fee (₹)</label>
                      <input
                        type="number"
                        required
                        min="0"
                        value={newSession.price}
                        onChange={(e) =>
                          setNewSession({ ...newSession, price: e.target.value })
                        }
                        className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/15 focus:outline-none focus:border-cyan-400"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs text-slate-300 mb-1">
                      Session Description
                    </label>
                    <textarea
                      rows={2}
                      required
                      placeholder="What participants will experience and resolve..."
                      value={newSession.description}
                      onChange={(e) =>
                        setNewSession({ ...newSession, description: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/15 focus:outline-none focus:border-cyan-400"
                    />
                  </div>

                  {newSession.sessionType === 'group' && (
                    <div className="pt-2 border-t border-white/10">
                      <label className="block text-xs text-emerald-300 font-semibold mb-1">
                        Hidden WhatsApp Group Invite Link
                      </label>
                      <input
                        type="url"
                        required
                        placeholder="https://chat.whatsapp.com/..."
                        value={newSession.whatsappGroupLink}
                        onChange={(e) =>
                          setNewSession({
                            ...newSession,
                            whatsappGroupLink: e.target.value,
                          })
                        }
                        className="w-full px-3.5 py-2.5 rounded-xl bg-emerald-950/20 border border-emerald-400/30 focus:outline-none focus:border-emerald-400"
                      />
                    </div>
                  )}

                  <div className="pt-1">
                    <label className="block text-xs text-amber-300 font-semibold mb-1">
                      Live Session Meeting Link (Zoom / Google Meet)
                    </label>
                    <input
                      type="url"
                      required
                      placeholder="https://meet.google.com/..."
                      value={newSession.liveMeetLink}
                      onChange={(e) =>
                        setNewSession({ ...newSession, liveMeetLink: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl bg-amber-950/20 border border-amber-400/30 focus:outline-none focus:border-amber-400"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={saving}
                    className="w-full py-3 rounded-xl font-bold bg-gradient-to-r from-cyan-400 via-purple-400 to-amber-300 text-slate-950 hover:brightness-110 transition cursor-pointer"
                  >
                    {saving
                      ? 'Publishing...'
                      : newSession.sessionType === 'one-on-one'
                      ? 'Publish 1-on-1 Topic to Website'
                      : 'Publish Group Batch to Website'}
                  </button>
                </form>
              </div>
            </div>

            <div className="lg:col-span-3 space-y-4">
              <h2 className="text-base sm:text-lg font-extrabold text-white">
                Published Batches & 1-on-1 Sessions
              </h2>

              {sessions.length === 0 ? (
                <div className="p-8 rounded-2xl bg-white/[0.02] border border-white/10 text-center text-sm text-slate-400">
                  No sessions published yet. Choose Group Batch or 1-on-1 Topic on the
                  left to publish your first session.
                </div>
              ) : (
                sessions.map((item) => {
                  const isOneOnOne = item.sessionType === 'one-on-one';
                  return (
                    <div
                      key={item.id}
                      className="p-4 sm:p-5 rounded-2xl bg-[#0b1024] border border-white/10 space-y-4"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                                isOneOnOne
                                  ? 'bg-purple-500/20 text-purple-300 border border-purple-400/30'
                                  : 'bg-cyan-500/20 text-cyan-300 border border-cyan-400/30'
                              }`}
                            >
                              {isOneOnOne ? '1-on-1 Private' : 'Group Batch'}
                            </span>
                            <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-white/10 text-slate-200">
                              {item.tag}
                            </span>
                            {item.isLive && (
                              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-500 text-slate-950 animate-pulse">
                                ● LIVE NOW
                              </span>
                            )}
                          </div>
                          <h3 className="text-base sm:text-lg font-bold text-white mt-2">
                            {item.title}
                          </h3>
                          <p className="text-xs text-slate-400 mt-1 flex flex-wrap gap-3">
                            <span className="flex items-center gap-1">
                              <Calendar className="w-3.5 h-3.5 text-cyan-400" />
                              {item.date}
                            </span>
                            <span className="flex items-center gap-1">
                              <Clock className="w-3.5 h-3.5 text-amber-400" />
                              {item.time}
                            </span>
                            <span className="flex items-center gap-1">
                              <Users className="w-3.5 h-3.5 text-purple-400" />
                              {isOneOnOne
                                ? 'Private 1-on-1'
                                : `${item.seatsLeft} seats left`}{' '}
                              • ₹{item.price}
                            </span>
                          </p>
                        </div>

                        <div className="flex items-center gap-2 self-start">
                          <button
                            onClick={() => toggleLiveStatus(item)}
                            className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap ${
                              item.isLive
                                ? 'bg-emerald-500 text-slate-950'
                                : 'bg-white/10 hover:bg-emerald-500/20 text-emerald-300 border border-emerald-400/30'
                            }`}
                          >
                            <Radio className="w-3.5 h-3.5" />
                            {item.isLive ? 'Session is LIVE' : 'Start Live'}
                          </button>

                          <button
                            onClick={() => handleDeleteSession(item.id)}
                            className="px-3 py-2 rounded-xl bg-red-500/15 hover:bg-red-500/30 text-red-300 border border-red-400/30 text-xs font-bold flex items-center gap-1 cursor-pointer whitespace-nowrap"
                            title="Delete Session"
                          >
                            <Trash2 className="w-3.5 h-3.5" /> Delete
                          </button>
                        </div>
                      </div>

                      <div
                        className={`grid ${
                          item.whatsappGroupLink ? 'sm:grid-cols-2' : 'grid-cols-1'
                        } gap-2 pt-3 border-t border-white/10 text-xs`}
                      >
                        {item.whatsappGroupLink && (
                          <a
                            href={item.whatsappGroupLink}
                            target="_blank"
                            rel="noreferrer"
                            className="px-3 py-2 rounded-lg bg-emerald-500/10 text-emerald-300 flex items-center gap-1.5 truncate hover:bg-emerald-500/20"
                          >
                            <MessageCircle className="w-3.5 h-3.5 shrink-0" />
                            <span className="truncate">{item.whatsappGroupLink}</span>
                          </a>
                        )}
                        <a
                          href={item.liveMeetLink}
                          target="_blank"
                          rel="noreferrer"
                          className="px-3 py-2 rounded-lg bg-amber-500/10 text-amber-300 flex items-center gap-1.5 truncate hover:bg-amber-500/20"
                        >
                          <Video className="w-3.5 h-3.5 shrink-0" />
                          <span className="truncate">{item.liveMeetLink}</span>
                        </a>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

        {/* TAB 2: GOOGLE MAPS REVIEWS & PROMOTIONAL VIDEOS */}
        {activeTab === 'promo' && (
          <div className="grid lg:grid-cols-2 gap-8">
            {/* Left Column: Google Maps Link + Google Reviews */}
            <div className="space-y-6">
              <div className="rounded-2xl bg-[#0b1024] border border-emerald-400/25 p-5 sm:p-6">
                <h2 className="text-base sm:text-lg font-extrabold text-white flex items-center gap-2 mb-4">
                  <MapPin className="w-5 h-5 text-emerald-400" /> Google Maps Profile Link
                </h2>

                <form onSubmit={handleSaveGoogleSettings} className="space-y-3 text-sm">
                  <div>
                    <label className="block text-xs text-slate-300 mb-1">
                      Google Maps Review / Location URL
                    </label>
                    <input
                      type="url"
                      placeholder="https://maps.app.goo.gl/... or Google Review link"
                      value={googleMapsUrl}
                      onChange={(e) => setGoogleMapsUrl(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/15 focus:outline-none focus:border-emerald-400 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-300 mb-1">
                      Google Rating Badge Text
                    </label>
                    <input
                      type="text"
                      placeholder="5.0 ★ Rated on Google Maps"
                      value={googleBadgeText}
                      onChange={(e) => setGoogleBadgeText(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/15 focus:outline-none focus:border-emerald-400 text-xs"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={savingMapsSettings}
                    className="w-full py-2.5 rounded-xl font-bold text-xs bg-emerald-400 text-slate-950 hover:brightness-110 transition cursor-pointer"
                  >
                    {savingMapsSettings ? 'Saving...' : 'Save Google Maps Link'}
                  </button>
                </form>
              </div>

              {/* Add Google Maps Review Form */}
              <div className="rounded-2xl bg-[#0b1024] border border-amber-400/25 p-5 sm:p-6">
                <h3 className="text-base font-extrabold text-white flex items-center gap-2 mb-4">
                  <Star className="w-5 h-5 text-amber-300" /> Add Google Maps Review
                </h3>

                <form onSubmit={handleAddGoogleReview} className="space-y-3 text-sm">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs text-slate-300 mb-1">
                        Client Name
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Rohan Sharma"
                        value={newGoogleRev.reviewerName}
                        onChange={(e) =>
                          setNewGoogleRev({ ...newGoogleRev, reviewerName: e.target.value })
                        }
                        className="w-full px-3.5 py-2 rounded-xl bg-white/5 border border-white/15 text-xs focus:outline-none focus:border-amber-400"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-300 mb-1">
                        Stars (1 to 5)
                      </label>
                      <select
                        value={newGoogleRev.rating}
                        onChange={(e) =>
                          setNewGoogleRev({ ...newGoogleRev, rating: e.target.value })
                        }
                        className="w-full px-3.5 py-2 rounded-xl bg-[#111730] border border-white/15 text-xs focus:outline-none focus:border-amber-400"
                      >
                        <option value={5}>5 Stars (★★★★★)</option>
                        <option value={4}>4 Stars (★★★★☆)</option>
                        <option value={3}>3 Stars (★★★☆☆)</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs text-slate-300 mb-1">
                      Google Review Text
                    </label>
                    <textarea
                      rows={3}
                      required
                      placeholder="Paste the client's Google Maps review here..."
                      value={newGoogleRev.reviewText}
                      onChange={(e) =>
                        setNewGoogleRev({ ...newGoogleRev, reviewText: e.target.value })
                      }
                      className="w-full px-3.5 py-2 rounded-xl bg-white/5 border border-white/15 text-xs focus:outline-none focus:border-amber-400"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-xl font-bold text-xs bg-gradient-to-r from-amber-300 to-cyan-400 text-slate-950 hover:brightness-110 transition cursor-pointer"
                  >
                    Publish Google Review to Website
                  </button>
                </form>

                {/* List of Published Google Reviews */}
                {googleReviews.length > 0 && (
                  <div className="mt-5 pt-4 border-t border-white/10 space-y-2.5">
                    {googleReviews.map((gr) => (
                      <div
                        key={gr.id}
                        className="p-3 rounded-xl bg-white/5 border border-white/10 flex items-start justify-between gap-2"
                      >
                        <div>
                          <div className="text-xs font-bold text-white">
                            {gr.reviewerName}{' '}
                            <span className="text-amber-300">
                              ({'★'.repeat(gr.rating)})
                            </span>
                          </div>
                          <p className="text-xs text-slate-300 mt-1">{gr.reviewText}</p>
                        </div>
                        <button
                          onClick={() => handleDeleteGoogleReview(gr.id)}
                          className="p-1.5 rounded-lg bg-red-500/15 hover:bg-red-500/30 text-red-300 cursor-pointer shrink-0"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Right Column: Promotional Videos Manager */}
            <div className="space-y-6">
              <div className="rounded-2xl bg-[#0b1024] border border-purple-400/25 p-5 sm:p-6">
                <h2 className="text-base sm:text-lg font-extrabold text-white flex items-center gap-2 mb-2">
                  <Film className="w-5 h-5 text-purple-300" /> Publish Promotional Video
                </h2>
                <p className="text-xs text-slate-400 mb-4">
                  Paste any YouTube video, YouTube Shorts link, or direct MP4 video link
                  to showcase short promotional clips on the website.
                </p>

                <form onSubmit={handleAddPromoVideo} className="space-y-3 text-sm">
                  <div>
                    <label className="block text-xs text-slate-300 mb-1">
                      Video Title
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. How Self-Hypnosis Calms Overthinking in 5 Mins"
                      value={newVideo.title}
                      onChange={(e) =>
                        setNewVideo({ ...newVideo, title: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/15 text-xs focus:outline-none focus:border-purple-400"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-slate-300 mb-1">
                      Category Tag
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Client Story / Guided Tip / Batch Preview"
                      value={newVideo.tag}
                      onChange={(e) => setNewVideo({ ...newVideo, tag: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/15 text-xs focus:outline-none focus:border-purple-400"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-slate-300 mb-1">
                      Video Link (YouTube / YouTube Shorts / MP4)
                    </label>
                    <input
                      type="url"
                      required
                      placeholder="https://www.youtube.com/shorts/... or https://youtu.be/..."
                      value={newVideo.videoUrl}
                      onChange={(e) =>
                        setNewVideo({ ...newVideo, videoUrl: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/15 text-xs focus:outline-none focus:border-cyan-400"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 rounded-xl font-bold text-xs bg-gradient-to-r from-purple-400 via-cyan-400 to-amber-300 text-slate-950 hover:brightness-110 transition cursor-pointer"
                  >
                    Publish Video to Website
                  </button>
                </form>

                {/* List of Published Videos */}
                <div className="mt-6 pt-4 border-t border-white/10 space-y-3">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Active Promotional Videos ({promoVideos.length})
                  </h3>
                  {promoVideos.length === 0 ? (
                    <p className="text-xs text-slate-500">
                      No promotional videos added yet.
                    </p>
                  ) : (
                    promoVideos.map((vid) => (
                      <div
                        key={vid.id}
                        className="p-3.5 rounded-xl bg-white/5 border border-white/10 flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <span className="text-[10px] font-bold text-purple-300 uppercase">
                            {vid.tag}
                          </span>
                          <h4 className="text-xs font-bold text-white truncate">
                            {vid.title}
                          </h4>
                          <p className="text-[11px] text-slate-400 truncate">
                            {vid.videoUrl}
                          </p>
                        </div>
                        <button
                          onClick={() => handleDeletePromoVideo(vid.id)}
                          className="p-2 rounded-lg bg-red-500/15 hover:bg-red-500/30 text-red-300 cursor-pointer shrink-0"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: ENROLLED STUDENTS & BOOKINGS */}
        {activeTab === 'students' && (
          <div className="space-y-4">
            <h2 className="text-base sm:text-lg font-extrabold text-white">
              Registered Students & 1-on-1 Bookings
            </h2>

            {enrollments.length === 0 ? (
              <div className="p-10 rounded-2xl bg-white/[0.02] border border-white/10 text-center text-sm text-slate-400">
                No student enrollments recorded yet.
              </div>
            ) : (
              <div className="grid md:grid-cols-2 gap-4">
                {enrollments.map((item) => {
                  const cleanPhone = (item.whatsapp || '').replace(/\D/g, '');
                  return (
                    <div
                      key={item.id}
                      className="p-5 rounded-2xl bg-[#0b1024] border border-white/10 flex flex-col justify-between gap-4"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-cyan-300 uppercase">
                            {item.sessionTitle}
                          </span>
                          <span className="text-sm font-extrabold text-emerald-300">
                            ₹{item.price}
                          </span>
                        </div>
                        <h3 className="text-base font-bold text-white mt-1 flex items-center gap-1.5">
                          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                          <span>{item.studentName}</span>
                        </h3>
                        <p className="text-xs text-slate-400 mt-1 break-all">
                          WhatsApp: {item.whatsapp} • Email: {item.email}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        {cleanPhone && (
                          <a
                            href={`https://wa.me/${cleanPhone}`}
                            target="_blank"
                            rel="noreferrer"
                            className="flex-1 py-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/30 text-emerald-300 text-xs font-bold flex items-center justify-center gap-1.5"
                          >
                            <MessageCircle className="w-4 h-4" /> WhatsApp Client
                          </a>
                        )}
                        <button
                          onClick={() => handleDeleteEnrollment(item.id)}
                          className="px-3 py-2 rounded-xl bg-red-500/15 hover:bg-red-500/30 text-red-300 border border-red-400/30 text-xs font-bold flex items-center gap-1 cursor-pointer"
                          title="Delete Booking"
                        >
                          <Trash2 className="w-3.5 h-3.5" /> Delete
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 4: 1-ON-1 CLIENT CHATS INBOX */}
        {activeTab === 'chats' && (
          <div className="grid md:grid-cols-3 gap-6">
            <div className={`space-y-3 ${selectedChat ? 'hidden md:block' : 'block'}`}>
              <h2 className="text-base font-extrabold text-white">
                Private Conversations
              </h2>
              {chats.length === 0 ? (
                <div className="p-6 rounded-2xl bg-white/[0.02] border border-white/10 text-xs text-slate-400">
                  No 1-on-1 visitor chats yet.
                </div>
              ) : (
                chats.map((chat) => {
                  const isSelected = selectedChat?.id === chat.id;
                  return (
                    <div
                      key={chat.id}
                      onClick={() => handleOpenChat(chat)}
                      className={`w-full text-left p-4 rounded-2xl border transition cursor-pointer ${
                        isSelected
                          ? 'bg-cyan-500/15 border-cyan-400/50'
                          : 'bg-[#0b1024] border-white/10 hover:border-white/25'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-sm text-white truncate">
                          {chat.visitorName}
                        </span>
                        <div className="flex items-center gap-1.5 shrink-0">
                          {chat.unreadByAdmin && (
                            <span className="px-2 py-0.5 rounded-full text-[10px] bg-emerald-400 text-slate-950 font-bold">
                              New
                            </span>
                          )}
                          <button
                            onClick={(e) => handleDeleteChat(chat.id, e)}
                            className="p-1.5 rounded-lg bg-red-500/15 hover:bg-red-500/30 text-red-300 cursor-pointer"
                            title="Delete Chat"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                      {chat.visitorPhone && (
                        <span className="text-[11px] text-cyan-300 block mt-0.5">
                          {chat.visitorPhone}
                        </span>
                      )}
                      <p className="text-xs text-slate-400 truncate mt-1.5">
                        {chat.lastMessage}
                      </p>
                    </div>
                  );
                })
              )}
            </div>

            <div
              className={`md:col-span-2 rounded-2xl bg-[#0b1024] border border-white/10 flex flex-col min-h-[420px] ${
                !selectedChat ? 'hidden md:flex' : 'flex'
              }`}
            >
              {!selectedChat ? (
                <div className="flex-1 flex items-center justify-center text-sm text-slate-400 p-6 text-center">
                  Select a visitor on the left to read messages, reply personally, or
                  delete the chat.
                </div>
              ) : (
                <>
                  <div className="px-4 sm:px-5 py-3.5 border-b border-white/10 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <button
                        onClick={() => setSelectedChat(null)}
                        className="md:hidden p-1.5 rounded-lg bg-white/5 text-slate-300 hover:text-white cursor-pointer"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <div className="min-w-0">
                        <h3 className="font-bold text-white text-sm truncate">
                          {selectedChat.visitorName}
                        </h3>
                        <span className="text-xs text-slate-400 block truncate">
                          {selectedChat.visitorPhone || 'No phone provided'}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {selectedChat.visitorPhone && (
                        <a
                          href={`https://wa.me/${selectedChat.visitorPhone.replace(
                            /\D/g,
                            ''
                          )}`}
                          target="_blank"
                          rel="noreferrer"
                          className="px-2.5 py-1.5 rounded-lg bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-xs font-bold flex items-center gap-1"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          <span className="hidden sm:inline">WhatsApp</span>
                        </a>
                      )}
                      <button
                        onClick={(e) => handleDeleteChat(selectedChat.id, e)}
                        className="px-2.5 py-1.5 rounded-lg bg-red-500/15 hover:bg-red-500/30 border border-red-400/30 text-red-300 text-xs font-bold flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">Delete</span>
                      </button>
                    </div>
                  </div>

                  <div className="p-4 sm:p-5 space-y-3 flex-1 overflow-y-auto max-h-[340px]">
                    {chatMessages.map((msg) => {
                      const isVisitor = msg.sender === 'visitor';
                      const isAI = msg.sender === 'ai';
                      return (
                        <div
                          key={msg.id}
                          className={`flex ${
                            isVisitor ? 'justify-start' : 'justify-end'
                          }`}
                        >
                          <div
                            className={`max-w-[85%] px-4 py-2.5 rounded-2xl text-xs leading-relaxed break-words ${
                              isVisitor
                                ? 'bg-white/10 text-slate-100'
                                : isAI
                                ? 'bg-cyan-500/20 border border-cyan-400/40 text-cyan-100'
                                : 'bg-gradient-to-r from-amber-400 to-cyan-400 text-slate-950 font-semibold'
                            }`}
                          >
                            <span className="block text-[10px] font-bold opacity-75 mb-0.5">
                              {isVisitor
                                ? selectedChat.visitorName
                                : isAI
                                ? 'The Mindcraft AI Auto-Reply'
                                : 'Therapist (You)'}
                            </span>
                            {msg.text}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <form
                    onSubmit={handleSendAdminReply}
                    className="p-3 sm:p-3.5 border-t border-white/10 flex items-center gap-2"
                  >
                    <input
                      type="text"
                      placeholder={`Reply to ${selectedChat.visitorName}...`}
                      value={adminReply}
                      onChange={(e) => setAdminReply(e.target.value)}
                      className="flex-1 min-w-0 px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/15 text-xs focus:outline-none focus:border-cyan-400"
                    />
                    <button
                      type="submit"
                      className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-cyan-400 to-purple-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 cursor-pointer shrink-0"
                    >
                      <Send className="w-3.5 h-3.5" /> Reply
                    </button>
                  </form>
                </>
              )}
            </div>
          </div>
        )}

        {/* TAB 5: SESSION RATINGS ANALYTICS */}
        {activeTab === 'reviews' && (
          <div className="space-y-8">
            <div className="grid sm:grid-cols-3 gap-4">
              <div className="p-5 sm:p-6 rounded-2xl bg-gradient-to-br from-amber-500/15 to-[#0b1024] border border-amber-400/30">
                <span className="text-xs text-amber-300 font-bold uppercase">
                  Overall Average Rating
                </span>
                <div className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
                  {avgRating} / 5.0 ★
                </div>
                <span className="text-xs text-slate-400">
                  Across {allCombinedReviews.length} total review(s)
                </span>
              </div>

              <div className="p-5 sm:p-6 rounded-2xl bg-gradient-to-br from-emerald-500/15 to-[#0b1024] border border-emerald-400/30">
                <span className="text-xs text-emerald-300 font-bold uppercase">
                  Total Rating Percentage
                </span>
                <div className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
                  {ratingPercentage}%
                </div>
                <span className="text-xs text-slate-400">
                  Client satisfaction score
                </span>
              </div>

              <div className="p-5 sm:p-6 rounded-2xl bg-[#0b1024] border border-white/10">
                <span className="text-xs text-cyan-300 font-bold uppercase">
                  Google Maps + Website
                </span>
                <div className="text-base font-bold text-white mt-1.5">
                  {googleReviews.length} Google • {reviews.length} Session
                </div>
                <span className="text-xs text-slate-400">
                  Auto-promoted on homepage
                </span>
              </div>
            </div>

            {batchRatingStats.length > 0 && (
              <div>
                <h3 className="text-base font-extrabold text-white mb-3">
                  Rating Breakdown by Batch / Session
                </h3>
                <div className="grid md:grid-cols-2 gap-4">
                  {batchRatingStats.map((b) => (
                    <div
                      key={b.id}
                      className="p-4 rounded-2xl bg-[#0b1024] border border-white/10 flex items-center justify-between gap-4"
                    >
                      <div>
                        <span className="text-[11px] text-cyan-300 font-semibold uppercase">
                          {b.sessionType === 'one-on-one' ? '1-on-1 Session' : 'Group Batch'}
                        </span>
                        <h4 className="font-bold text-sm text-white">{b.title}</h4>
                        <span className="text-xs text-slate-400">
                          {b.reviewCount} rating(s) submitted
                        </span>
                      </div>

                      <div className="text-right shrink-0">
                        {b.avg ? (
                          <>
                            <div className="text-lg font-extrabold text-amber-300">
                              {b.avg} ★
                            </div>
                            <span className="text-xs font-bold text-emerald-300">
                              {b.pct}% Score
                            </span>
                          </>
                        ) : (
                          <span className="text-xs text-slate-500">No ratings yet</span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div>
              <h3 className="text-base font-extrabold text-white mb-3">
                Session Participant Reviews
              </h3>
              {reviews.length === 0 ? (
                <div className="p-8 rounded-2xl bg-white/[0.02] border border-white/10 text-center text-sm text-slate-400">
                  No session ratings submitted yet.
                </div>
              ) : (
                <div className="grid md:grid-cols-2 gap-4">
                  {reviews.map((rev) => (
                    <div
                      key={rev.id}
                      className="p-5 rounded-2xl bg-[#0b1024] border border-white/10 flex flex-col justify-between gap-3"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-amber-300">
                            {'★'.repeat(rev.rating)}
                            {'☆'.repeat(5 - rev.rating)} ({rev.rating}/5)
                          </span>
                          <button
                            onClick={() => handleDeleteReview(rev.id)}
                            className="p-1.5 rounded-lg bg-red-500/15 hover:bg-red-500/30 text-red-300 cursor-pointer"
                            title="Delete Review"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <p className="text-sm text-slate-200 mt-2 italic">
                          &ldquo;{rev.comment}&rdquo;
                        </p>
                      </div>

                      <div className="text-xs text-slate-400 border-t border-white/10 pt-2 flex justify-between gap-2">
                        <strong className="text-white">{rev.studentName}</strong>
                        <span className="truncate">{rev.sessionTitle}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}