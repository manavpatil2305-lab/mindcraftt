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
  MessageCircle,
  Video,
  LogOut,
  Calendar,
  Clock,
  Sparkles,
  ExternalLink,
  CheckCircle2,
} from 'lucide-react';

export default function AdminDashboard() {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  const [activeTab, setActiveTab] = useState('batches');
  const [batches, setBatches] = useState([]);
  const [enrollments, setEnrollments] = useState([]);
  const [saving, setSaving] = useState(false);

  const [newBatch, setNewBatch] = useState({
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
      setBatches(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })));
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
    } catch (err) {
      setLoginError('Invalid admin email or password. Check Firebase Authentication.');
    }
  };

  const handleCreateBatch = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await addDoc(collection(db, 'batches'), {
        ...newBatch,
        seatsLeft: Number(newBatch.seatsLeft),
        price: Number(newBatch.price),
        isLive: false,
        createdAt: serverTimestamp(),
      });
      setNewBatch({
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
    } catch (err) {
      alert('Error publishing batch: ' + err.message);
    }
    setSaving(false);
  };

  const toggleLiveStatus = async (batch) => {
    try {
      await updateDoc(doc(db, 'batches', batch.id), {
        isLive: !batch.isLive,
      });
    } catch (err) {
      alert('Error updating live status: ' + err.message);
    }
  };

  const handleDeleteBatch = async (batchId) => {
    if (!confirm('Delete this batch from the website?')) return;
    try {
      await deleteDoc(doc(db, 'batches', batchId));
    } catch (err) {
      alert('Error deleting batch: ' + err.message);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#060814] flex items-center justify-center text-cyan-300 text-sm">
        Loading Mindcraft Admin...
      </div>
    );
  }

  // Admin Login Screen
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

  // Logged-In Dashboard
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
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8">
          <div className="p-5 rounded-2xl bg-white/[0.03] border border-white/10">
            <span className="text-xs text-slate-400">Published Batches</span>
            <div className="text-2xl font-extrabold text-cyan-300 mt-1">
              {batches.length}
            </div>
          </div>
          <div className="p-5 rounded-2xl bg-white/[0.03] border border-white/10">
            <span className="text-xs text-slate-400">Total Enrollments</span>
            <div className="text-2xl font-extrabold text-amber-300 mt-1">
              {enrollments.length}
            </div>
          </div>
          <div className="p-5 rounded-2xl bg-white/[0.03] border border-white/10 col-span-2 md:col-span-1">
            <span className="text-xs text-slate-400">Live Sessions Active</span>
            <div className="text-2xl font-extrabold text-emerald-400 mt-1">
              {batches.filter((b) => b.isLive).length}
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex gap-3 mb-8 border-b border-white/10 pb-4">
          <button
            onClick={() => setActiveTab('batches')}
            className={`px-4 py-2 rounded-xl text-sm font-bold transition cursor-pointer ${
              activeTab === 'batches'
                ? 'bg-gradient-to-r from-cyan-400 to-purple-400 text-slate-950'
                : 'bg-white/5 text-slate-300 hover:bg-white/10'
            }`}
          >
            Manage Batches ({batches.length})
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

        {activeTab === 'batches' ? (
          <div className="grid lg:grid-cols-5 gap-8">
            {/* Create New Batch Form */}
            <div className="lg:col-span-2">
              <div className="rounded-2xl bg-[#0b1024] border border-cyan-400/25 p-6">
                <h2 className="text-lg font-extrabold text-white flex items-center gap-2 mb-4">
                  <Plus className="w-5 h-5 text-cyan-400" /> Publish New Batch
                </h2>

                <form onSubmit={handleCreateBatch} className="space-y-3.5 text-sm">
                  <div>
                    <label className="block text-xs text-slate-300 mb-1">
                      Batch Topic / Title
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Deep Stress & Overthinking Reset"
                      value={newBatch.title}
                      onChange={(e) =>
                        setNewBatch({ ...newBatch, title: e.target.value })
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
                        value={newBatch.tag}
                        onChange={(e) =>
                          setNewBatch({ ...newBatch, tag: e.target.value })
                        }
                        className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/15 focus:outline-none focus:border-cyan-400"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-300 mb-1">
                        Card Theme
                      </label>
                      <select
                        value={newBatch.accent}
                        onChange={(e) =>
                          setNewBatch({ ...newBatch, accent: e.target.value })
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
                        Start Date
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="Starts 20 Dec 2026"
                        value={newBatch.date}
                        onChange={(e) =>
                          setNewBatch({ ...newBatch, date: e.target.value })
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
                        value={newBatch.time}
                        onChange={(e) =>
                          setNewBatch({ ...newBatch, time: e.target.value })
                        }
                        className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/15 focus:outline-none focus:border-cyan-400"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <label className="block text-xs text-slate-300 mb-1">Duration</label>
                      <input
                        type="text"
                        required
                        placeholder="5 Days"
                        value={newBatch.duration}
                        onChange={(e) =>
                          setNewBatch({ ...newBatch, duration: e.target.value })
                        }
                        className="w-full px-3 py-2.5 rounded-xl bg-white/5 border border-white/15 focus:outline-none focus:border-cyan-400"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-300 mb-1">Seats</label>
                      <input
                        type="number"
                        required
                        min="1"
                        value={newBatch.seatsLeft}
                        onChange={(e) =>
                          setNewBatch({ ...newBatch, seatsLeft: e.target.value })
                        }
                        className="w-full px-3 py-2.5 rounded-xl bg-white/5 border border-white/15 focus:outline-none focus:border-cyan-400"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-300 mb-1">Fee (₹)</label>
                      <input
                        type="number"
                        required
                        min="0"
                        value={newBatch.price}
                        onChange={(e) =>
                          setNewBatch({ ...newBatch, price: e.target.value })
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
                      placeholder="What participants will experience and learn..."
                      value={newBatch.description}
                      onChange={(e) =>
                        setNewBatch({ ...newBatch, description: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/15 focus:outline-none focus:border-cyan-400"
                    />
                  </div>

                  <div className="pt-2 border-t border-white/10">
                    <label className="block text-xs text-emerald-300 font-semibold mb-1">
                      Hidden WhatsApp Group Invite Link (Unlocked After Enrollment)
                    </label>
                    <input
                      type="url"
                      required
                      placeholder="https://chat.whatsapp.com/..."
                      value={newBatch.whatsappGroupLink}
                      onChange={(e) =>
                        setNewBatch({
                          ...newBatch,
                          whatsappGroupLink: e.target.value,
                        })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl bg-emerald-950/20 border border-emerald-400/30 focus:outline-none focus:border-emerald-400"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-amber-300 font-semibold mb-1">
                      Live Session Meeting Link (Zoom / Google Meet)
                    </label>
                    <input
                      type="url"
                      required
                      placeholder="https://meet.google.com/..."
                      value={newBatch.liveMeetLink}
                      onChange={(e) =>
                        setNewBatch({ ...newBatch, liveMeetLink: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl bg-amber-950/20 border border-amber-400/30 focus:outline-none focus:border-amber-400"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={saving}
                    className="w-full py-3 rounded-xl font-bold bg-gradient-to-r from-cyan-400 via-purple-400 to-amber-300 text-slate-950 hover:brightness-110 transition cursor-pointer"
                  >
                    {saving ? 'Publishing...' : 'Publish Batch to Live Website'}
                  </button>
                </form>
              </div>
            </div>

            {/* Active Batches List */}
            <div className="lg:col-span-3 space-y-4">
              <h2 className="text-lg font-extrabold text-white">
                Live Batches & Session Controls
              </h2>

              {batches.length === 0 ? (
                <div className="p-8 rounded-2xl bg-white/[0.02] border border-white/10 text-center text-sm text-slate-400">
                  No batches published yet. Use the form on the left to publish your first
                  batch—it will appear on the public website immediately.
                </div>
              ) : (
                batches.map((batch) => (
                  <div
                    key={batch.id}
                    className="p-5 rounded-2xl bg-[#0b1024] border border-white/10 space-y-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-cyan-500/15 text-cyan-300">
                            {batch.tag}
                          </span>
                          {batch.isLive && (
                            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-500 text-slate-950 animate-pulse">
                              ● LIVE NOW
                            </span>
                          )}
                        </div>
                        <h3 className="text-lg font-bold text-white mt-1.5">
                          {batch.title}
                        </h3>
                        <p className="text-xs text-slate-400 mt-1 flex flex-wrap gap-3">
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5 text-cyan-400" />
                            {batch.date}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5 text-amber-400" />
                            {batch.time}
                          </span>
                          <span className="flex items-center gap-1">
                            <Users className="w-3.5 h-3.5 text-purple-400" />
                            {batch.seatsLeft} seats left • ₹{batch.price}
                          </span>
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => toggleLiveStatus(batch)}
                          className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition cursor-pointer ${
                            batch.isLive
                              ? 'bg-emerald-500 text-slate-950'
                              : 'bg-white/10 hover:bg-emerald-500/20 text-emerald-300 border border-emerald-400/30'
                          }`}
                        >
                          <Radio className="w-3.5 h-3.5" />
                          {batch.isLive ? 'Session is LIVE' : 'Start Live Session'}
                        </button>

                        <button
                          onClick={() => handleDeleteBatch(batch.id)}
                          className="p-2 rounded-xl bg-red-500/10 hover:bg-red-500/25 text-red-300 border border-red-400/20 cursor-pointer"
                          title="Delete Batch"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-2 pt-3 border-t border-white/10 text-xs">
                      <a
                        href={batch.whatsappGroupLink}
                        target="_blank"
                        rel="noreferrer"
                        className="px-3 py-2 rounded-lg bg-emerald-500/10 text-emerald-300 flex items-center gap-1.5 truncate hover:bg-emerald-500/20"
                      >
                        <MessageCircle className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">{batch.whatsappGroupLink}</span>
                      </a>
                      <a
                        href={batch.liveMeetLink}
                        target="_blank"
                        rel="noreferrer"
                        className="px-3 py-2 rounded-lg bg-amber-500/10 text-amber-300 flex items-center gap-1.5 truncate hover:bg-amber-500/20"
                      >
                        <Video className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">{batch.liveMeetLink}</span>
                      </a>
                    </div>
                  </div>
                ))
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
                          <MessageCircle className="w-4 h-4" /> Message Student on WhatsApp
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