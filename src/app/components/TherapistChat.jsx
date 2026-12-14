'use client';

import { useState, useEffect, useRef } from 'react';
import { db } from '../lib/firebase';
import {
  collection,
  addDoc,
  doc,
  setDoc,
  updateDoc,
  onSnapshot,
  query,
  orderBy,
  serverTimestamp,
} from 'firebase/firestore';
import { MessageCircle, X, Send, Phone } from 'lucide-react';

export default function TherapistChat() {
  const [isOpen, setIsOpen] = useState(false);
  const [chatId, setChatId] = useState(null);
  const [visitorName, setVisitorName] = useState('');
  const [visitorPhone, setVisitorPhone] = useState('');
  const [firstMessage, setFirstMessage] = useState('');
  const [replyText, setReplyText] = useState('');
  const [messages, setMessages] = useState([]);
  const [sending, setSending] = useState(false);

  const bottomRef = useRef(null);

  useEffect(() => {
    const savedId = localStorage.getItem('mindcraft_chat_id');
    const savedName = localStorage.getItem('mindcraft_chat_name');
    if (savedId) setChatId(savedId);
    if (savedName) setVisitorName(savedName);
  }, []);

  useEffect(() => {
    if (!chatId) return;

    const q = query(
      collection(db, 'chats', chatId, 'messages'),
      orderBy('createdAt', 'asc')
    );

    const unsub = onSnapshot(q, (snapshot) => {
      setMessages(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })));
    });

    return () => unsub();
  }, [chatId]);

  useEffect(() => {
    if (isOpen) {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  const handleStartChat = async (e) => {
    e.preventDefault();
    if (!visitorName.trim() || !firstMessage.trim()) return;
    setSending(true);

    try {
      const newChatRef = doc(collection(db, 'chats'));
      const newId = newChatRef.id;

      await setDoc(newChatRef, {
        visitorName: visitorName.trim(),
        visitorPhone: visitorPhone.trim(),
        lastMessage: firstMessage.trim(),
        unreadByAdmin: true,
        updatedAt: serverTimestamp(),
      });

      await addDoc(collection(db, 'chats', newId, 'messages'), {
        sender: 'visitor',
        text: firstMessage.trim(),
        createdAt: serverTimestamp(),
      });

      localStorage.setItem('mindcraft_chat_id', newId);
      localStorage.setItem('mindcraft_chat_name', visitorName.trim());
      setChatId(newId);
      setFirstMessage('');
    } catch (err) {
      alert('Could not start chat: ' + err.message);
    }
    setSending(false);
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!replyText.trim() || !chatId) return;
    const text = replyText.trim();
    setReplyText('');

    try {
      await addDoc(collection(db, 'chats', chatId, 'messages'), {
        sender: 'visitor',
        text,
        createdAt: serverTimestamp(),
      });

      await updateDoc(doc(db, 'chats', chatId), {
        lastMessage: text,
        unreadByAdmin: true,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      alert('Message failed: ' + err.message);
    }
  };

  return (
    <>
      <button
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Chat with Hypnotherapist"
        className="fixed bottom-5 right-5 z-40 flex items-center gap-2.5 px-4 py-3 rounded-full bg-gradient-to-r from-cyan-400 via-purple-400 to-amber-300 text-slate-950 font-bold text-xs sm:text-sm shadow-xl shadow-purple-950/50 hover:brightness-110 transition cursor-pointer"
      >
        <div className="relative">
          <MessageCircle className="w-5 h-5" />
          <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-500 border-2 border-slate-950" />
        </div>
        <span>Ask Hypnotherapist</span>
      </button>

      {isOpen && (
        <div className="fixed bottom-20 right-4 sm:right-5 z-50 w-[calc(100vw-2rem)] sm:w-[370px] rounded-2xl bg-[#0b1024] border border-purple-400/35 shadow-2xl shadow-black/80 overflow-hidden flex flex-col max-h-[75vh]">
          <div className="px-4 py-3.5 bg-gradient-to-r from-[#111836] to-[#1a1336] border-b border-white/10 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="relative">
                <img
                  src="/logo.png"
                  alt="Mindcraft"
                  className="w-9 h-9 rounded-xl object-cover border border-amber-400/40"
                />
                <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 border-2 border-[#0b1024]" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-white leading-tight">
                  Mindcraft 1-on-1 Desk
                </h4>
                <span className="text-[11px] text-emerald-300">
                  ● Private Consultation Chat
                </span>
              </div>
            </div>

            <button
              onClick={() => setIsOpen(false)}
              className="text-slate-400 hover:text-white p-1 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {!chatId ? (
            <form onSubmit={handleStartChat} className="p-4 space-y-3 text-sm">
              <p className="text-xs text-slate-300 leading-relaxed">
                Have a question about hypnotherapy, upcoming batches, or a personal
                concern? Start a private 1-on-1 message directly with our practitioner.
              </p>

              <div>
                <label className="block text-[11px] text-slate-400 mb-1">
                  Your Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Enter your name"
                  value={visitorName}
                  onChange={(e) => setVisitorName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/15 text-xs focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div>
                <label className="block text-[11px] text-slate-400 mb-1">
                  WhatsApp Number (Optional)
                </label>
                <div className="relative">
                  <Phone className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="tel"
                    placeholder="+91 98765 43210"
                    value={visitorPhone}
                    onChange={(e) => setVisitorPhone(e.target.value)}
                    className="w-full pl-8 pr-3 py-2 rounded-xl bg-white/5 border border-white/15 text-xs focus:outline-none focus:border-purple-400"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] text-slate-400 mb-1">
                  Your Question *
                </label>
                <textarea
                  rows={3}
                  required
                  placeholder="Type your message here..."
                  value={firstMessage}
                  onChange={(e) => setFirstMessage(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/15 text-xs focus:outline-none focus:border-amber-400"
                />
              </div>

              <button
                type="submit"
                disabled={sending}
                className="w-full py-2.5 rounded-xl font-bold text-xs bg-gradient-to-r from-cyan-400 via-purple-400 to-amber-300 text-slate-950 hover:brightness-110 transition cursor-pointer"
              >
                {sending ? 'Connecting...' : 'Start Private Chat'}
              </button>
            </form>
          ) : (
            <>
              <div className="p-4 space-y-3 overflow-y-auto flex-1 min-h-[240px] max-h-[340px]">
                <div className="p-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-[11px] text-slate-300 text-center">
                  Connected as <strong className="text-cyan-300">{visitorName}</strong>.
                  Your conversation is private.
                </div>

                {messages.map((msg) => {
                  const isVisitor = msg.sender === 'visitor';
                  return (
                    <div
                      key={msg.id}
                      className={`flex ${isVisitor ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[82%] px-3.5 py-2.5 rounded-2xl text-xs leading-relaxed ${
                          isVisitor
                            ? 'bg-gradient-to-r from-cyan-500 to-purple-500 text-slate-950 font-medium rounded-br-sm'
                            : 'bg-white/10 border border-amber-400/30 text-slate-100 rounded-bl-sm'
                        }`}
                      >
                        {!isVisitor && (
                          <span className="block text-[10px] font-bold text-amber-300 mb-0.5">
                            Mindcraft Hypnotherapist
                          </span>
                        )}
                        {msg.text}
                      </div>
                    </div>
                  );
                })}
                <div ref={bottomRef} />
              </div>

              <form
                onSubmit={handleSendMessage}
                className="p-3 border-t border-white/10 bg-[#080c1c] flex items-center gap-2"
              >
                <input
                  type="text"
                  placeholder="Write a message..."
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  className="flex-1 px-3.5 py-2 rounded-xl bg-white/5 border border-white/15 text-xs focus:outline-none focus:border-cyan-400"
                />
                <button
                  type="submit"
                  className="p-2.5 rounded-xl bg-cyan-400 text-slate-950 hover:brightness-110 transition cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </>
          )}
        </div>
      )}
    </>
  );
}