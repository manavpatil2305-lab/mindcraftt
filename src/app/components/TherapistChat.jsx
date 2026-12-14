'use client';

import { useState, useEffect, useRef } from 'react';
import { db } from '../lib/firebase';
import {
  collection,
  addDoc,
  doc,
  setDoc,
  onSnapshot,
  query,
  orderBy,
  serverTimestamp,
} from 'firebase/firestore';
import { MessageCircle, X, Send, Phone, Sparkles, RotateCcw } from 'lucide-react';

function generateMindcraftAIReply(userText, visitorName) {
  const text = userText.toLowerCase();
  const firstName = visitorName ? visitorName.split(' ')[0] : 'there';

  if (
    text.includes('story') ||
    text.includes('why') ||
    text.includes('start') ||
    text.includes('journey') ||
    text.includes('founder') ||
    text.includes('uncle') ||
    text.includes('about')
  ) {
    return `Hi ${firstName}! Mindcraft was founded with one clear mission: most people struggle with daily stress, overthinking, and restless sleep simply because no one ever taught them how to work with their subconscious mind. Before every session, we explain the clear science behind conscious and subconscious cooperation so you gain practical, lifelong self-hypnosis tools.`;
  }

  if (
    text.includes('safe') ||
    text.includes('control') ||
    text.includes('unconscious') ||
    text.includes('scared') ||
    text.includes('work') ||
    text.includes('what is hypno')
  ) {
    return `Clinical hypnotherapy is completely safe—you never lose control or become unconscious. It feels like deeply focused relaxation, similar to being absorbed in calm music. You hear every word and can open your eyes anytime. You can also try the "24-Second Guided Calm" button at the top of this page right now!`;
  }

  if (
    text.includes('1-on-1') ||
    text.includes('1 on 1') ||
    text.includes('private') ||
    text.includes('personal') ||
    text.includes('phobia')
  ) {
    return `Our Private 1-on-1 Hypnotherapy sessions are confidential 60-minute consultations tailored to your specific personal goals, phobias, or emotional blocks. Scroll to the "Private 1-on-1 Hypnotherapy Sessions" section on this page to choose a topic and book—our practitioner will coordinate your preferred slot via WhatsApp.`;
  }

  if (
    text.includes('batch') ||
    text.includes('group') ||
    text.includes('price') ||
    text.includes('fee') ||
    text.includes('cost') ||
    text.includes('join') ||
    text.includes('book')
  ) {
    return `You can view all live Group Batches (starting from ₹799–₹1,499) right in the "Upcoming Session Batches" section. As soon as you enroll, your private WhatsApp group invite and live session link unlock automatically on screen and inside "My Sessions" at the top!`;
  }

  if (
    text.includes('sleep') ||
    text.includes('insomnia') ||
    text.includes('stress') ||
    text.includes('anxiety') ||
    text.includes('overthinking')
  ) {
    return `Subconscious relaxation is especially effective for quieting nighttime overthinking and releasing stored stress. Our live evening batches guide you step-by-step through clinical self-hypnosis anchors you can use before sleep every night. Would you prefer a group batch or a private 1-on-1 session?`;
  }

  return `Thank you for reaching out, ${firstName}! I've noted your message for our lead hypnotherapist as well. In the meantime, you can explore our live Group Batches or Private 1-on-1 Sessions right on this page—or let me know if you have questions about timings, fees, or how a session works!`;
}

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
    const savedPhone = localStorage.getItem('mindcraft_chat_phone');
    if (savedId) setChatId(savedId);
    if (savedName) setVisitorName(savedName);
    if (savedPhone) setVisitorPhone(savedPhone);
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

  const handleResetChat = () => {
    localStorage.removeItem('mindcraft_chat_id');
    setChatId(null);
    setMessages([]);
  };

  const sendInstantAIResponse = (targetChatId, questionText, name) => {
    const aiReply = generateMindcraftAIReply(questionText, name);
    setTimeout(async () => {
      try {
        await addDoc(collection(db, 'chats', targetChatId, 'messages'), {
          sender: 'ai',
          text: aiReply,
          createdAt: serverTimestamp(),
        });
      } catch {
        // Ignore if chat was removed
      }
    }, 600);
  };

  const handleStartChat = async (e) => {
    e.preventDefault();
    if (!visitorName.trim() || !firstMessage.trim()) return;
    setSending(true);
    const questionText = firstMessage.trim();
    const nameText = visitorName.trim();
    const phoneText = visitorPhone.trim();

    try {
      const newChatRef = doc(collection(db, 'chats'));
      const newId = newChatRef.id;

      await setDoc(newChatRef, {
        visitorName: nameText,
        visitorPhone: phoneText,
        lastMessage: questionText,
        unreadByAdmin: true,
        updatedAt: serverTimestamp(),
      });

      await addDoc(collection(db, 'chats', newId, 'messages'), {
        sender: 'visitor',
        text: questionText,
        createdAt: serverTimestamp(),
      });

      localStorage.setItem('mindcraft_chat_id', newId);
      localStorage.setItem('mindcraft_chat_name', nameText);
      localStorage.setItem('mindcraft_chat_phone', phoneText);
      setChatId(newId);
      setFirstMessage('');

      sendInstantAIResponse(newId, questionText, nameText);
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
      // setDoc with merge recreates the chat doc if admin previously deleted it
      await setDoc(
        doc(db, 'chats', chatId),
        {
          visitorName: visitorName || 'Visitor',
          visitorPhone: visitorPhone || '',
          lastMessage: text,
          unreadByAdmin: true,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );

      await addDoc(collection(db, 'chats', chatId, 'messages'), {
        sender: 'visitor',
        text,
        createdAt: serverTimestamp(),
      });

      sendInstantAIResponse(chatId, text, visitorName);
    } catch (err) {
      alert('Message failed: ' + err.message);
    }
  };

  return (
    <>
      <button
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Ask Mindcraft AI & Hypnotherapist"
        className="fixed bottom-4 right-4 sm:bottom-5 sm:right-5 z-40 flex items-center justify-center gap-2.5 w-12 h-12 sm:w-auto sm:h-auto sm:px-4 sm:py-3 rounded-full bg-gradient-to-r from-cyan-400 via-purple-400 to-amber-300 text-slate-950 font-bold text-xs sm:text-sm shadow-xl shadow-black/60 hover:brightness-110 transition cursor-pointer"
      >
        <div className="relative flex items-center justify-center">
          <MessageCircle className="w-5 h-5" />
          <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-emerald-500 border-2 border-slate-950" />
        </div>
        <span className="hidden sm:inline whitespace-nowrap">Ask Mindcraft AI</span>
      </button>

      {isOpen && (
        <div className="fixed inset-x-3 bottom-20 sm:inset-x-auto sm:right-5 z-50 sm:w-[380px] rounded-2xl bg-[#0b1024] border border-purple-400/35 shadow-2xl shadow-black/90 overflow-hidden flex flex-col max-h-[72dvh]">
          <div className="px-4 py-3 bg-gradient-to-r from-[#111836] to-[#1a1336] border-b border-white/10 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="relative shrink-0">
                <img
                  src="/logo.png"
                  alt="Mindcraft"
                  className="w-9 h-9 rounded-xl object-cover border border-amber-400/40"
                />
                <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 border-2 border-[#0b1024]" />
              </div>
              <div className="min-w-0">
                <h4 className="text-sm font-bold text-white leading-tight flex items-center gap-1.5 truncate">
                  <span>Mindcraft AI & Desk</span>
                  <Sparkles className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                </h4>
                <span className="text-[11px] text-emerald-300 block truncate">
                  ● Instant AI + Practitioner Support
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              {chatId && (
                <button
                  onClick={handleResetChat}
                  title="Start a New Chat"
                  className="text-slate-400 hover:text-cyan-300 p-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              )}
              <button
                onClick={() => setIsOpen(false)}
                className="text-slate-400 hover:text-white p-1.5 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {!chatId ? (
            <form
              onSubmit={handleStartChat}
              className="p-4 space-y-3 text-sm overflow-y-auto"
            >
              <p className="text-xs text-slate-300 leading-relaxed">
                Ask anything about hypnotherapy, our batches, or private 1-on-1
                sessions. Our AI assistant replies instantly and forwards personal
                requests to our lead hypnotherapist.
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
                  placeholder="e.g. Why did you start Mindcraft? Or how do 1-on-1 sessions work?"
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
                {sending ? 'Connecting...' : 'Ask Now'}
              </button>
            </form>
          ) : (
            <>
              <div className="p-4 space-y-3 overflow-y-auto flex-1 min-h-[200px]">
                <div className="p-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-[11px] text-slate-300 text-center">
                  Chatting as <strong className="text-cyan-300">{visitorName}</strong>
                </div>

                {messages.map((msg) => {
                  const isVisitor = msg.sender === 'visitor';
                  const isAI = msg.sender === 'ai';
                  return (
                    <div
                      key={msg.id}
                      className={`flex ${isVisitor ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[85%] px-3.5 py-2.5 rounded-2xl text-xs leading-relaxed break-words ${
                          isVisitor
                            ? 'bg-gradient-to-r from-cyan-500 to-purple-500 text-slate-950 font-medium rounded-br-sm'
                            : isAI
                            ? 'bg-white/[0.08] border border-cyan-400/30 text-slate-100 rounded-bl-sm'
                            : 'bg-amber-500/15 border border-amber-400/40 text-slate-100 rounded-bl-sm'
                        }`}
                      >
                        {!isVisitor && (
                          <span
                            className={`block text-[10px] font-bold mb-0.5 ${
                              isAI ? 'text-cyan-300' : 'text-amber-300'
                            }`}
                          >
                            {isAI ? 'Mindcraft AI Guide' : 'Lead Hypnotherapist'}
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
                className="p-3 border-t border-white/10 bg-[#080c1c] flex items-center gap-2 shrink-0"
              >
                <input
                  type="text"
                  placeholder="Ask a follow-up question..."
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  className="flex-1 min-w-0 px-3.5 py-2 rounded-xl bg-white/5 border border-white/15 text-xs focus:outline-none focus:border-cyan-400"
                />
                <button
                  type="submit"
                  className="p-2.5 rounded-xl bg-cyan-400 text-slate-950 hover:brightness-110 transition cursor-pointer shrink-0"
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