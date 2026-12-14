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
  updateDoc,
  deleteDoc,
  serverTimestamp,
  query,
  orderBy,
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
  const [saving, setSaving] = useState(false);

  const [newSession, setNewSession] = useState({
    sessionType: 'group', // 'group' or 'one-on-one'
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

    const batchesQuery = query(
      collection(db, 'batches'),
      orderBy('createdAt', 'desc')
    );
    const unsubBatches = onSnapshot(batchesQuery, (snapshot) => {
      setSessions(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })));
    });

    const enrollQuery = query(
      collection(db, 'enrollments'),
      orderBy('createdAt', 'desc')
    );
    const unsubEnroll = onSnapshot(enrollQuery, (snapshot) => {
      setEnrollments(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })));
    });

    return () => {
      unsubBatches();
      unsubEnroll();
    };
  }, [user]);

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

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#060814] flex items-center justify-center text-cyan-300 text-sm">
        Loading Mindcraft Admin...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-[#060814] text-slate-100 flex items-center justify-center p-4">
        <div className="max-w-md w-full rounded-3xl bg-[#0b1024] border border-purple-400/30 p-8 shadow-2xl">
          <div className="flex flex-col items-center text-center mb-6">
            <img
              src="/logo.png"
              alt="Mindcraft Logo"
              className="w-16 h-16 rounded-2xl object-cover border border-amber-400/40 mb-3"
            />
            <span className="text-xs font-bold uppercase tracking-widest text-amber-300">
              Practitioner Control Room
            </span>
            <h1 className="text-2xl font-extrabold text-white mt-1">
              Mindcraft Admin Login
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
                placeholder="admin@mindcraft.in"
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

  const groupCount = sessions.filter((s) => s.sessionType !== 'one-on-one').length;
  const oneOnOneCount = sessions.filter((s) => s.sessionType === 'one-on-one').length;

  return (
    <div className="min-h-screen bg-[#060814] text-slate-100 pb-20">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 bg-[#060814]/90 backdrop-blur-xl border-b border-white/10">
        <div className="max-w-6xl mx-auto px-5 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img
              src="/logo.png"
              alt="Mindcraft"
              className="w-9 h-9 rounded-xl object-cover border border-amber-400/40"
            />
            <div>
              <span className="font-extrabold text-white block leading-none">
                Mindcraft Admin
              </span>
              <span className="text-[11px] text-emerald-400">
                ● Connected to Live Database
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <a
              href="/"
              target="_blank"
              className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs flex items-center gap-1.5 text-slate-300"
            >
              View Site <ExternalLink className="w-3.5 h-3.5" />
            </a>
            <button
              onClick={() => signOut(auth)}
              className="px-3 py-1.5 rounded-lg bg-red-500/15 hover:bg-red-500/25 border border-red-400/30 text-red-300 text-xs font-medium flex items-center gap-1.5 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" /> Logout
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-5 pt-8">
        {/* Stats Row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="p-5 rounded-2xl bg-white/[0.03] border border-white/10">
            <span className="text-xs text-slate-400">Group Batches</span>
            <div className="text-2xl font-extrabold text-cyan-300 mt-1">
              {groupCount}
            </div>
          </div>
          <div className="p-5 rounded-2xl bg-white/[0.03] border border-white/10">
            <span className="text-xs text-slate-400">1-on-1 Topics</span>
            <div className="text-2xl font-extrabold text-purple-300 mt-1">
              {oneOnOneCount}
            </div>
          </div>
          <div className="p-5 rounded-2xl bg-white/[0.03] border border-white/10">
            <span className="text-xs text-slate-400">Total Bookings</span>
            <div className="text-2xl font-extrabold text-amber-300 mt-1">
              {enrollments.length}
            </div>
          </div>
          <div className="p-5 rounded-2xl bg-white/[0.03] border border-white/10">
            <span className="text-xs text-slate-400">Live Sessions</span>
            <div className="text-2xl font-extrabold text-emerald-400 mt-1">
              {sessions.filter((b) => b.isLive).length}
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-3 mb-8 border-b border-white/10 pb-4">
          <button
            onClick={() => setActiveTab('sessions')}
            className={`px-4 py-2 rounded-xl text-sm font-bold transition cursor-pointer ${
              activeTab === 'sessions'
                ? 'bg-gradient-to-r from-cyan-400 to-purple-400 text-slate-950'
                : 'bg-white/5 text-slate-300 hover:bg-white/10'
            }`}
          >
            Manage Batches & 1-on-1 Topics ({sessions.length})
          </button>
          <button
            onClick={() => setActiveTab('students')}
            className={`px-4 py-2 rounded-xl text-sm font-bold transition cursor-pointer ${
              activeTab === 'students'
                ? 'bg-gradient-to-r from-amber-400 to-cyan-400 text-slate-950'
                : 'bg-white/5 text-slate-300 hover:bg-white/10'
            }`}
          >
            Enrolled Students & 1-on-1s ({enrollments.length})
          </button>
        </div>

        {activeTab === 'sessions' ? (
          <div className="grid lg:grid-cols-5 gap-8">
            {/* Create New Group Batch OR 1-on-1 Topic Form */}
            <div className="lg:col-span-2">
              <div className="rounded-2xl bg-[#0b1024] border border-cyan-400/25 p-6">
                <h2 className="text-lg font-extrabold text-white flex items-center gap-2 mb-4">
                  <Plus className="w-5 h-5 text-cyan-400" /> Publish New Session
                </h2>

                {/* Session Type Switcher */}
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

            {/* Active Batches & 1-on-1 Topics List */}
            <div className="lg:col-span-3 space-y-4">
              <h2 className="text-lg font-extrabold text-white">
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
                      className="p-5 rounded-2xl bg-[#0b1024] border border-white/10 space-y-4"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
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
                          <h3 className="text-lg font-bold text-white mt-2">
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
                              {isOneOnOne ? 'Private 1-on-1' : `${item.seatsLeft} seats left`} • ₹{item.price}
                            </span>
                          </p>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => toggleLiveStatus(item)}
                            className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition cursor-pointer ${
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
                            className="p-2 rounded-xl bg-red-500/10 hover:bg-red-500/25 text-red-300 border border-red-400/20 cursor-pointer"
                            title="Delete Session"
                          >
                            <Trash2 className="w-4 h-4" />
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
        ) : (
          /* Enrolled Students & 1-on-1 Requests Tab */
          <div className="space-y-4">
            <h2 className="text-lg font-extrabold text-white">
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
                          <span className="text-xs font-bold text-amber-300">
                            ₹{item.price}
                          </span>
                        </div>
                        <h3 className="text-base font-bold text-white mt-1 flex items-center gap-1.5">
                          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                          {item.studentName}
                        </h3>
                        <p className="text-xs text-slate-400 mt-1">
                          WhatsApp: {item.whatsapp} • Email: {item.email}
                        </p>
                      </div>

                      {cleanPhone && (
                        <a
                          href={`https://wa.me/${cleanPhone}`}
                          target="_blank"
                          rel="noreferrer"
                          className="w-full py-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/30 text-emerald-300 text-xs font-bold flex items-center justify-center gap-1.5"
                        >
                          <MessageCircle className="w-4 h-4" /> Message Client on WhatsApp
                        </a>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}