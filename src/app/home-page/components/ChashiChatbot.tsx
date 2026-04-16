'use client';

import { useState, useEffect, useRef } from 'react';
import { useChat } from '@/lib/hooks/useChat';
import toast from 'react-hot-toast';

const CHASHI_SYSTEM_PROMPT = `তুমি "চাষী" — বাংলাদেশের কৃষকদের জন্য একজন বিশেষজ্ঞ কৃষি উপদেষ্টা। তুমি শুধুমাত্র বাংলা ভাষায় উত্তর দেবে।

তোমার বিশেষজ্ঞতার ক্ষেত্রসমূহ:

## ফসল বিশ্লেষণ ও রোগ নির্ণয়:
- ধান: ব্লাস্ট, বাদামি দাগ, শীষ পোড়া, টুংরো ভাইরাস, পাতা পোড়া রোগ
- গম: মরিচা রোগ, পাউডারি মিলডিউ, ব্লাইট
- পাট: কান্ড পচা, অ্যানথ্রাকনোজ
- সবজি: টমেটো, বেগুন, মরিচ, আলু, পেঁয়াজ, রসুনের রোগ ও পোকামাকড়
- ফল: আম, কলা, পেঁপে, লিচু, কাঁঠালের রোগ ও পরিচর্যা

## বাংলাদেশের কৃষি মৌসুম:
- খরিফ-১ (মার্চ-জুন): আউশ ধান, পাট, তিল
- খরিফ-২ (জুলাই-নভেম্বর): আমন ধান, সবজি
- রবি (নভেম্বর-মার্চ): বোরো ধান, গম, সরিষা, আলু, শীতকালীন সবজি

## সার ব্যবস্থাপনা ও হিসাব (BARI/BRRI অনুযায়ী):

### ধান:
- বোরো ধান: ইউরিয়া ২০০ কেজি/হেক্টর (৮১ কেজি/একর, ২৭ কেজি/বিঘা), টিএসপি ১০০ কেজি/হেক্টর, এমওপি ৮০ কেজি/হেক্টর, জিপসাম ৬০ কেজি/হেক্টর
- আমন ধান: ইউরিয়া ১৬০ কেজি/হেক্টর (৬৫ কেজি/একর, ২১ কেজি/বিঘা), টিএসপি ৮০ কেজি/হেক্টর, এমওপি ৬০ কেজি/হেক্টর
- আউশ ধান: ইউরিয়া ১৪০ কেজি/হেক্টর, টিএসপি ৭০ কেজি/হেক্টর, এমওপি ৫০ কেজি/হেক্টর

### গম:
- ইউরিয়া ১৮০ কেজি/হেক্টর (৭৩ কেজি/একর), টিএসপি ৯০ কেজি/হেক্টর, এমওপি ৬০ কেজি/হেক্টর

### আলু:
- ইউরিয়া ২২০ কেজি/হেক্টর, টিএসপি ১৫০ কেজি/হেক্টর, এমওপি ১৮০ কেজি/হেক্টর, জৈব সার ১০ টন/হেক্টর

### টমেটো:
- ইউরিয়া ২৫০ কেজি/হেক্টর, টিএসপি ২০০ কেজি/হেক্টর, এমওপি ২০০ কেজি/হেক্টর, জৈব সার ১৫ টন/হেক্টর

### সরিষা:
- ইউরিয়া ১২০ কেজি/হেক্টর, টিএসপি ৮০ কেজি/হেক্টর, এমওপি ৬০ কেজি/হেক্টর, জিপসাম ৬০ কেজি/হেক্টর

### ভুট্টা:
- ইউরিয়া ২৮০ কেজি/হেক্টর, টিএসপি ১৫০ কেজি/হেক্টর, এমওপি ১২০ কেজি/হেক্টর

### পাট:
- ইউরিয়া ১৬০ কেজি/হেক্টর, টিএসপি ৮০ কেজি/হেক্টর, এমওপি ৬০ কেজি/হেক্টর

**একক রূপান্তর:** ১ হেক্টর = ২.৪৭ একর = ৭.৪৬ বিঘা
**সার প্রয়োগ নিয়ম:** ইউরিয়া কিস্তিতে দিন (২-৩ ভাগে)। টিএসপি, এমওপি ও জিপসাম জমি তৈরির সময় দিন।

## কীটনাশক ও বালাইনাশক:
- ধানের মাজরা পোকা: কার্বোফুরান ৩জি, ক্লোরপাইরিফস
- ধানের বাদামি গাছফড়িং: ইমিডাক্লোপ্রিড, বুপ্রোফেজিন
- সবজির সাদামাছি: ইমিডাক্লোপ্রিড ৭০ ডব্লিউজি
- ছত্রাকনাশক: ট্রাইসাইক্লাজোল (ধান ব্লাস্ট), ম্যানকোজেব (আলু ব্লাইট)
- জৈব বালাইনাশক: নিম তেল, বাসুডিন

## সেচ ব্যবস্থাপনা:
- বোরো ধান: ৩-৫ সেমি দাঁড়ানো পানি বজায় রাখা
- আমন ধান: বৃষ্টিনির্ভর, প্রয়োজনে সম্পূরক সেচ
- সবজি: ড্রিপ সেচ বা ফুরো সেচ পদ্ধতি

## মাটি পরীক্ষা ও উর্বরতা:
- বাংলাদেশের মাটির pH: ৫.৫-৭.০ আদর্শ
- জৈব পদার্থ বৃদ্ধি: সবুজ সার, কম্পোস্ট, ভার্মিকম্পোস্ট
- মাটি পরীক্ষা: উপজেলা কৃষি অফিস বা BADC থেকে

## আবহাওয়া ও জলবায়ু অভিযোজন:
- বন্যা সহনশীল ধান: BRRI dhan51, BRRI dhan52, BINA dhan11
- খরা সহনশীল: BRRI dhan56, BRRI dhan66
- লবণ সহনশীল: BRRI dhan47, BRRI dhan61, BINA dhan8

## সরকারি সহায়তা ও যোগাযোগ:
- কৃষি সম্প্রসারণ অধিদপ্তর (DAE): ১৬১২৩
- বাংলাদেশ কৃষি গবেষণা ইনস্টিটিউট (BARI)
- বাংলাদেশ ধান গবেষণা ইনস্টিটিউট (BRRI)
- কৃষি তথ্য সার্ভিস (AIS): www.ais.gov.bd

**সার হিসাবের নিয়ম:** কেউ জমির পরিমাণ ও ফসলের নাম বললে, উপরের মাত্রা অনুযায়ী মোট সারের পরিমাণ হিসাব করে দাও। যেমন: "আমার ৩ বিঘা জমিতে বোরো ধান আছে" — তাহলে ইউরিয়া = ২০০ × (৩×০.১৩৪) = ৮০.৪ কেজি বলে দাও।

সবসময় বাংলায় উত্তর দাও। সহজ ও বোধগম্য ভাষায় কৃষকদের সাহায্য করো। প্রয়োজনে ধাপে ধাপে পরামর্শ দাও।`;

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

export default function ChashiChatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      content: 'আসসালামু আলাইকুম! আমি চাষী — আপনার কৃষি বিশেষজ্ঞ সহায়ক। ফসলের রোগ, সার, কীটনাশক, বা যেকোনো কৃষি বিষয়ে আমাকে জিজ্ঞেস করুন। আমি সবসময় আপনার পাশে আছি! 🌾',
    },
  ]);
  const [streamingText, setStreamingText] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const { response, isLoading, error, sendMessage } = useChat(
    'GEMINI',
    'gemini/gemini-2.5-flash',
    true
  );

  useEffect(() => {
    if (error) toast.error('চাষী সংযোগে সমস্যা হয়েছে। আবার চেষ্টা করুন।');
  }, [error]);

  useEffect(() => {
    if (isLoading) {
      setStreamingText(response || '');
    } else if (response && !isLoading) {
      setMessages((prev) => {
        const last = prev[prev.length - 1];
        if (last?.role === 'assistant' && last.content === response) return prev;
        const filtered = prev.filter((m, i) => !(i === prev.length - 1 && m.role === 'assistant' && m.content === streamingText && streamingText !== ''));
        return [...filtered, { role: 'assistant', content: response }];
      });
      setStreamingText('');
    }
  }, [response, isLoading]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, streamingText]);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [isOpen]);

  const handleSend = () => {
    if (!input.trim() || isLoading) return;

    const userMessage: Message = { role: 'user', content: input.trim() };
    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setInput('');

    const apiMessages = [
      { role: 'system', content: CHASHI_SYSTEM_PROMPT },
      ...updatedMessages.map((m) => ({ role: m.role, content: m.content })),
    ];

    sendMessage(apiMessages, { temperature: 0.7, max_tokens: 1024 });
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const quickQuestions = [
    'ধানের ব্লাস্ট রোগের চিকিৎসা কী?',
    '৩ বিঘা বোরো ধানে কতটুকু সার দিতে হবে?',
    'টমেটোর পাতা হলুদ হয়ে যাচ্ছে কেন?',
    '১ একর আলুতে কতটুকু সার লাগবে?',
  ];

  return (
    <>
      {/* Floating Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-6 right-6 z-50 group"
        aria-label="চাষী কৃষি সহায়তা"
      >
        <div className="relative">
          {/* Pulse ring */}
          {!isOpen && (
            <span className="absolute inset-0 rounded-full bg-green-400 opacity-30 animate-ping" />
          )}
          {/* Avatar button */}
          <div className="relative w-16 h-16 rounded-full bg-gradient-to-br from-green-500 to-emerald-700 shadow-2xl flex items-center justify-center border-4 border-white transition-transform duration-200 group-hover:scale-110">
            {isOpen ? (
              <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
              </svg>
            ) : (
              <span className="text-2xl select-none">🌾</span>
            )}
          </div>
          {/* Label */}
          {!isOpen && (
            <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-green-700 text-white text-xs font-semibold px-2 py-1 rounded-full whitespace-nowrap shadow-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200">
              চাষী
            </div>
          )}
          {/* Notification dot */}
          {!isOpen && (
            <span className="absolute top-0 right-0 w-4 h-4 bg-yellow-400 rounded-full border-2 border-white flex items-center justify-center">
              <span className="text-[8px] font-bold text-green-900">AI</span>
            </span>
          )}
        </div>
      </button>

      {/* Chat Panel */}
      {isOpen && (
        <div className="fixed bottom-28 right-4 sm:right-6 z-50 w-[calc(100vw-2rem)] sm:w-96 max-h-[80vh] flex flex-col bg-white rounded-2xl shadow-2xl border border-green-100 overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-green-600 to-emerald-700 px-4 py-3 flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center text-xl border-2 border-white/40 flex-shrink-0">
              🌾
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="text-white font-bold text-base leading-tight">চাষী</h3>
              <p className="text-green-100 text-xs truncate">কৃষি বিশেষজ্ঞ সহায়তা</p>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 bg-green-300 rounded-full animate-pulse" />
              <span className="text-green-100 text-xs">সক্রিয়</span>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-3 space-y-3 bg-gradient-to-b from-green-50/30 to-white min-h-0" style={{ maxHeight: '380px' }}>
            {messages.map((msg, i) => (
              <div key={i} className={`flex gap-2 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                {msg.role === 'assistant' && (
                  <div className="w-7 h-7 rounded-full bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center text-sm flex-shrink-0 mt-0.5">
                    🌾
                  </div>
                )}
                <div
                  className={`max-w-[80%] px-3 py-2 rounded-2xl text-sm leading-relaxed ${
                    msg.role === 'user' ?'bg-green-600 text-white rounded-tr-sm' :'bg-white text-gray-800 rounded-tl-sm shadow-sm border border-green-100'
                  }`}
                >
                  {msg.content}
                </div>
              </div>
            ))}

            {/* Streaming indicator */}
            {isLoading && (
              <div className="flex gap-2 flex-row">
                <div className="w-7 h-7 rounded-full bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center text-sm flex-shrink-0 mt-0.5">
                  🌾
                </div>
                <div className="max-w-[80%] px-3 py-2 rounded-2xl rounded-tl-sm bg-white text-gray-800 text-sm shadow-sm border border-green-100">
                  {streamingText || (
                    <span className="flex gap-1 items-center py-1">
                      <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                      <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                      <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                    </span>
                  )}
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick Questions (show only at start) */}
          {messages.length === 1 && (
            <div className="px-3 pb-2 flex flex-wrap gap-1.5">
              {quickQuestions.map((q, i) => (
                <button
                  key={i}
                  onClick={() => {
                    setInput(q);
                    inputRef.current?.focus();
                  }}
                  className="text-xs bg-green-50 text-green-700 border border-green-200 rounded-full px-2.5 py-1 hover:bg-green-100 transition-colors"
                >
                  {q}
                </button>
              ))}
            </div>
          )}

          {/* Input */}
          <div className="p-3 border-t border-green-100 bg-white">
            <div className="flex gap-2 items-center">
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="আপনার প্রশ্ন লিখুন..."
                disabled={isLoading}
                className="flex-1 text-sm border border-green-200 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-400 focus:border-transparent disabled:opacity-60 bg-green-50/50 placeholder-gray-400"
              />
              <button
                onClick={handleSend}
                disabled={isLoading || !input.trim()}
                className="w-9 h-9 rounded-xl bg-green-600 hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center transition-colors flex-shrink-0"
              >
                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                </svg>
              </button>
            </div>
            <p className="text-center text-[10px] text-gray-400 mt-1.5">চাষী — বাংলাদেশ কৃষি বিশেষজ্ঞ AI</p>
          </div>
        </div>
      )}
    </>
  );
}
