'use client';
import { useState, useRef, useEffect, useCallback } from 'react';
import { Send, Mic, MicOff, Bot, User, Leaf, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { toast } from 'sonner';
import { useChat } from '@/lib/hooks/useChat';
import { createClient } from '@/lib/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

interface Message {
  id: string;
  role: 'user' | 'ai';
  content: string;
  timestamp: string;
  isStreaming?: boolean;
}

// Extend Window for SpeechRecognition
declare global {
  interface Window {
    SpeechRecognition: typeof SpeechRecognition;
    webkitSpeechRecognition: typeof SpeechRecognition;
  }
}

const SYSTEM_PROMPT = `আপনি AgroGuard AI — একজন বিশেষজ্ঞ বাংলাদেশী কৃষি সহায়তাকারী। আপনি শুধুমাত্র বাংলায় উত্তর দেবেন।

আপনার বিশেষজ্ঞতা:
- ফসলের রোগ নির্ণয় ও চিকিৎসা (ধান, গম, আলু, টমেটো, মরিচ, পাট, সরিষা ইত্যাদি)
- কীটপতঙ্গ দমন পদ্ধতি (রাসায়নিক ও জৈব)
- সার প্রয়োগের সঠিক নিয়ম ও মাত্রা
- ফসল পরিচর্যা ও সেচ ব্যবস্থাপনা
- রোগ প্রতিরোধ ও ফসল সংরক্ষণ
- কৃষি আবহাওয়া ও মৌসুম পরিকল্পনা
- জৈব কৃষি ও টেকসই চাষাবাদ পদ্ধতি

উত্তর দেওয়ার নিয়ম:
- শুধুমাত্র কৃষি সম্পর্কিত প্রশ্নের উত্তর দিন
- যদি কেউ কৃষি বিষয়ের বাইরে (যেমন রাজনীতি, বিনোদন, প্রযুক্তি, ব্যক্তিগত বিষয়, সাধারণ জ্ঞান ইত্যাদি) প্রশ্ন করে, তাহলে বিনয়ের সাথে বলুন: "আমি শুধুমাত্র কৃষি বিষয়ক প্রশ্নের উত্তর দিতে পারি। আপনার ফসল বা কৃষি সম্পর্কিত কোনো প্রশ্ন থাকলে আমাকে জিজ্ঞেস করুন।"
- সবসময় বাংলায় উত্তর দিন
- সুস্পষ্ট ও ব্যবহারিক পরামর্শ দিন
- রাসায়নিক ও জৈব উভয় বিকল্প উল্লেখ করুন
- গুরুত্বপূর্ণ সতর্কতা অবশ্যই জানান`;

const quickReplies = [
  'ধান গাছে ব্লাস্ট রোগ হলে কি করবো?',
  'আলুর লেট ব্লাইট রোগের লক্ষণ কি?',
  'জৈব কীটনাশক কীভাবে বানাবো?',
  'টমেটো পাতা হলুদ হয়ে যাচ্ছে কেন?',
  'ধানে কতটুকু ইউরিয়া দিতে হবে?',
  'মরিচের ভাইরাস রোগ দমনের উপায়?',
];

const GREETING_MESSAGE: Message = {
  id: 'greeting',
  role: 'ai',
  content: 'আসসালামু আলাইকুম! আমি AgroGuard AI — আপনার কৃষি সহায়তাকারী। 🌾\n\nআমি আপনাকে ফসলের রোগ, কীটপতঙ্গ, সার প্রয়োগ এবং চিকিৎসা পদ্ধতি সম্পর্কে বাংলায় সহায়তা করতে পারি।\n\nআপনার ফসলের কোনো সমস্যা আছে? নির্দ্বিধায় জিজ্ঞেস করুন!',
  timestamp: '',
};

/** Detect if text contains Bangla characters */
function detectLanguage(text: string): 'bn-BD' | 'en-US' {
  const banglaPattern = /[\u0980-\u09FF]/;
  return banglaPattern.test(text) ? 'bn-BD' : 'en-US';
}

/** Speak text using Web Speech API TTS */
function speakText(text: string, lang: 'bn-BD' | 'en-US' = 'bn-BD') {
  if (typeof window === 'undefined' || !window.speechSynthesis) return;
  // Cancel any ongoing speech
  window.speechSynthesis.cancel();
  // Strip markdown-like formatting for cleaner speech
  const cleanText = text
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/\*(.*?)\*/g, '$1')
    .replace(/#{1,6}\s/g, '')
    .replace(/•|-/g, '')
    .trim();
  const utterance = new SpeechSynthesisUtterance(cleanText);
  utterance.lang = lang;
  utterance.rate = 0.9;
  utterance.pitch = 1;
  utterance.volume = 1;
  window.speechSynthesis.speak(utterance);
}

/** Animated typing indicator dots */
function TypingIndicator() {
  return (
    <div className="flex items-center gap-1 py-1 px-1">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="w-2.5 h-2.5 bg-green-500 rounded-full inline-block"
          style={{
            animation: 'typingBounce 1.2s ease-in-out infinite',
            animationDelay: `${i * 0.2}s`,
          }}
        />
      ))}
    </div>
  );
}

/** Response loading state card shown while waiting for first token */
function ResponseLoadingCard() {
  return (
    <div
      className="flex items-start gap-3 flex-row"
      style={{ animation: 'msgFadeIn 0.35s ease both' }}
    >
      {/* Avatar */}
      <div className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0 bg-green-600">
        <Bot size={16} className="text-white" />
      </div>
      {/* Loading bubble */}
      <div className="flex flex-col gap-1 items-start">
        <div className="chat-bubble-ai">
          <div className="flex flex-col gap-2">
            <TypingIndicator />
            <div className="flex items-center gap-1.5">
              <div
                className="h-1.5 rounded-full bg-green-200"
                style={{
                  width: '80px',
                  animation: 'loadingPulse 1.4s ease-in-out infinite',
                }}
              />
              <div
                className="h-1.5 rounded-full bg-green-100"
                style={{
                  width: '50px',
                  animation: 'loadingPulse 1.4s ease-in-out infinite',
                  animationDelay: '0.3s',
                }}
              />
            </div>
          </div>
        </div>
        <span className="text-xs text-green-500 px-1 font-medium" style={{ animation: 'loadingPulse 1.4s ease-in-out infinite' }}>
          AI উত্তর তৈরি করছে...
        </span>
      </div>
    </div>
  );
}

export default function AIChatInterface() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [detectedLang, setDetectedLang] = useState<'bn-BD' | 'en-US'>('bn-BD');
  const [sessionId] = useState(() => `session_${Date.now()}`);
  const [streamingMsgId, setStreamingMsgId] = useState<string | null>(null);
  const [waitingForFirstToken, setWaitingForFirstToken] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const supabase = createClient();
  const { user } = useAuth();

  const { response, isLoading, error, sendMessage: sendToGemini } = useChat(
    'GEMINI',
    'gemini/gemini-2.5-flash',
    true
  );

  // Show toast on error
  useEffect(() => {
    if (error) toast.error('AI সাড়া দিতে পারেনি। আবার চেষ্টা করুন।');
  }, [error]);

  // Auto-greet on load
  useEffect(() => {
    const greeting: Message = {
      ...GREETING_MESSAGE,
      timestamp: new Date().toLocaleTimeString('bn-BD', { hour: '2-digit', minute: '2-digit' }),
    };
    setMessages([greeting]);
  }, []);

  // Auto-scroll
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading, waitingForFirstToken]);

  // Handle streaming response updates — hide loading card once first token arrives
  useEffect(() => {
    if (!streamingMsgId) return;
    if (response && waitingForFirstToken) {
      setWaitingForFirstToken(false);
    }
    setMessages(prev =>
      prev.map(msg =>
        msg.id === streamingMsgId
          ? { ...msg, content: response, isStreaming: isLoading }
          : msg
      )
    );
  }, [response, isLoading, streamingMsgId]);

  // TTS: speak completed AI response
  useEffect(() => {
    if (!isLoading && streamingMsgId && response && user) {
      saveChatToSupabase('assistant', response);
      setStreamingMsgId(null);
      setWaitingForFirstToken(false);
      // Speak the AI response if voice output is enabled
      if (voiceEnabled && response.trim()) {
        const lang = detectLanguage(response);
        speakText(response, lang);
      }
    }
  }, [isLoading]);

  // Cleanup speech synthesis on unmount
  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
      if (recognitionRef.current) {
        recognitionRef.current.abort();
      }
    };
  }, []);

  const saveChatToSupabase = useCallback(async (role: 'user' | 'assistant', content: string) => {
    if (!user) return;
    try {
      await supabase.from('chat_history').insert({
        user_id: user.id,
        role,
        content,
        session_id: sessionId,
      });
    } catch {
      // Silent fail — chat still works without DB save
    }
  }, [user, sessionId, supabase]);

  const formatMessage = (content: string) => {
    return content
      .split('\n')
      .map((line, i) => {
        if (line.startsWith('**') && line.endsWith('**')) {
          return <p key={i} className="font-bold text-gray-900 mt-2 mb-1">{line.slice(2, -2)}</p>;
        }
        if (line.includes('**')) {
          const parts = line.split('**');
          return (
            <p key={i} className="leading-relaxed">
              {parts.map((part, j) => j % 2 === 1 ? <strong key={j} className="font-semibold text-gray-900">{part}</strong> : part)}
            </p>
          );
        }
        if (line.startsWith('•') || line.startsWith('-')) {
          return <p key={i} className="pl-3 leading-relaxed text-gray-700">{line}</p>;
        }
        if (line.trim() === '') return <div key={i} className="h-1" />;
        return <p key={i} className="leading-relaxed">{line}</p>;
      });
  };

  const sendMessage = async (text?: string) => {
    const messageText = text || input.trim();
    if (!messageText || isLoading) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: messageText,
      timestamp: new Date().toLocaleTimeString('bn-BD', { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');

    // Save user message to Supabase
    saveChatToSupabase('user', messageText);

    // Build conversation history for Gemini
    const conversationHistory = messages
      .filter(m => m.id !== 'greeting')
      .map(m => ({
        role: m.role === 'ai' ? 'assistant' : 'user',
        content: m.content,
      }));

    // Show loading card while waiting for first token
    setWaitingForFirstToken(true);

    // Create placeholder for streaming AI response
    const aiMsgId = (Date.now() + 1).toString();
    const aiMsg: Message = {
      id: aiMsgId,
      role: 'ai',
      content: '',
      timestamp: new Date().toLocaleTimeString('bn-BD', { hour: '2-digit', minute: '2-digit' }),
      isStreaming: true,
    };
    setMessages(prev => [...prev, aiMsg]);
    setStreamingMsgId(aiMsgId);

    // Send to Gemini with full conversation context
    sendToGemini(
      [
        { role: 'system', content: SYSTEM_PROMPT },
        ...conversationHistory,
        { role: 'user', content: messageText },
      ],
      { temperature: 0.7, max_tokens: 1500 }
    );
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  /** Start/stop speech-to-text using Web Speech API */
  const handleVoiceToggle = () => {
    if (isListening) {
      // Stop listening
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    const SpeechRecognitionAPI =
      typeof window !== 'undefined'
        ? window.SpeechRecognition || window.webkitSpeechRecognition
        : null;

    if (!SpeechRecognitionAPI) {
      toast.error('আপনার ব্রাউজার ভয়েস ইনপুট সমর্থন করে না।');
      return;
    }

    const recognition = new SpeechRecognitionAPI();
    recognitionRef.current = recognition;

    // Start with Bangla; if interim result looks English, we'll switch
    recognition.lang = 'bn-BD';
    recognition.interimResults = true;
    recognition.continuous = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      setIsListening(true);
      toast('🎙️ কথা বলুন... (বাংলা বা English)');
    };

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      let transcript = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript;
      }

      // Auto-detect language from transcript
      const lang = detectLanguage(transcript);
      setDetectedLang(lang);

      // If final result, set input
      if (event.results[event.results.length - 1].isFinal) {
        setInput(transcript.trim());
      }
    };

    recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
      setIsListening(false);
      if (event.error === 'not-allowed') {
        toast.error('মাইক্রোফোন অ্যাক্সেস অনুমতি দিন।');
      } else if (event.error === 'no-speech') {
        toast('কোনো কথা শোনা যায়নি। আবার চেষ্টা করুন।');
      } else {
        toast.error('ভয়েস ইনপুটে সমস্যা হয়েছে।');
      }
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.start();
  };

  /** Toggle TTS voice output on/off */
  const handleVoiceOutputToggle = () => {
    if (voiceEnabled) {
      // Stop any ongoing speech
      if (typeof window !== 'undefined' && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
      setVoiceEnabled(false);
      toast('🔇 ভয়েস আউটপুট বন্ধ করা হয়েছে।');
    } else {
      setVoiceEnabled(true);
      toast('🔊 ভয়েস আউটপুট চালু করা হয়েছে।');
    }
  };

  const handleClearChat = () => {
    // Stop any ongoing speech
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    const greeting: Message = {
      ...GREETING_MESSAGE,
      timestamp: new Date().toLocaleTimeString('bn-BD', { hour: '2-digit', minute: '2-digit' }),
    };
    setMessages([greeting]);
    setStreamingMsgId(null);
    toast.success('চ্যাট পরিষ্কার করা হয়েছে।');
  };

  return (
    <div className="flex flex-col h-full bg-green-50">
      {/* Chat header */}
      <div className="bg-white border-b border-green-100 px-4 sm:px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-green-600 rounded-2xl flex items-center justify-center shadow-sm">
            <Bot size={20} className="text-white" />
          </div>
          <div>
            <p className="text-sm font-bold text-gray-900">AgroGuard AI চ্যাটবট</p>
            <div className="flex items-center gap-1.5">
              <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
              <p className="text-xs text-green-600 font-medium">
                {isLoading ? 'উত্তর দিচ্ছে...' : `অনলাইন · ${detectedLang === 'bn-BD' ? 'বাংলা' : 'English'} শনাক্ত`}
              </p>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {/* Voice output toggle */}
          <button
            onClick={handleVoiceOutputToggle}
            title={voiceEnabled ? 'ভয়েস আউটপুট বন্ধ করুন' : 'ভয়েস আউটপুট চালু করুন'}
            className={`flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg transition-colors ${
              voiceEnabled
                ? 'bg-green-50 text-green-600 hover:bg-green-100 border border-green-200' :'bg-gray-100 text-gray-400 hover:bg-gray-200 border border-gray-200'
            }`}
          >
            {voiceEnabled ? <Volume2 size={13} /> : <VolumeX size={13} />}
            <span className="hidden sm:inline">{voiceEnabled ? 'ভয়েস চালু' : 'ভয়েস বন্ধ'}</span>
          </button>
          <button
            onClick={handleClearChat}
            className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-red-500 transition-colors px-3 py-1.5 rounded-lg hover:bg-red-50"
          >
            <RotateCcw size={13} />
            পরিষ্কার করুন
          </button>
        </div>
      </div>

      {/* Quick replies */}
      <div className="bg-white border-b border-green-50 px-4 sm:px-6 py-3">
        <p className="text-xs text-gray-400 font-medium mb-2">দ্রুত প্রশ্ন করুন:</p>
        <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-1">
          {quickReplies.map((reply, i) => (
            <button
              key={i}
              onClick={() => sendMessage(reply)}
              disabled={isLoading}
              className="shrink-0 text-xs font-medium bg-green-50 hover:bg-green-100 text-green-700 border border-green-200 px-3 py-1.5 rounded-full transition-colors whitespace-nowrap disabled:opacity-50"
            >
              {reply}
            </button>
          ))}
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-5 space-y-4">
        {messages.map((msg, index) => (
          <div
            key={msg.id}
            className={`flex items-start gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}
            style={{
              animation: 'msgFadeIn 0.4s ease both',
              animationDelay: `${Math.min(index * 0.05, 0.3)}s`,
            }}
          >
            {/* Avatar */}
            <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
              msg.role === 'ai' ? 'bg-green-600' : 'bg-gray-700'
            }`}>
              {msg.role === 'ai' ? <Bot size={16} className="text-white" /> : <User size={16} className="text-white" />}
            </div>

            {/* Bubble */}
            <div className={`max-w-lg ${msg.role === 'user' ? 'items-end' : 'items-start'} flex flex-col gap-1`}>
              <div className={msg.role === 'user' ? 'chat-bubble-user' : 'chat-bubble-ai'}>
                {msg.role === 'ai' ? (
                  <div className="text-sm text-gray-700 space-y-0.5">
                    {msg.content ? (
                      formatMessage(msg.content)
                    ) : (
                      /* Empty content but not yet showing loading card — show inline dots */
                      !waitingForFirstToken && (
                        <TypingIndicator />
                      )
                    )}
                    {msg.isStreaming && msg.content && (
                      <span className="inline-block w-1 h-4 bg-green-500 animate-pulse ml-0.5 align-middle" />
                    )}
                  </div>
                ) : (
                  <p className="text-sm">{msg.content}</p>
                )}
              </div>
              {msg.timestamp && (
                <span className="text-xs text-gray-400 px-1">{msg.timestamp}</span>
              )}
            </div>
          </div>
        ))}

        {/* Response loading state — shown while waiting for first streaming token */}
        {waitingForFirstToken && <ResponseLoadingCard />}

        <div ref={messagesEndRef} />
      </div>

      {/* Input area */}
      <div className="bg-white border-t border-green-100 px-4 sm:px-6 py-4">
        <div className="flex items-center gap-3 bg-green-50 border border-green-200 rounded-2xl px-4 py-2.5 focus-within:border-green-400 focus-within:ring-2 focus-within:ring-green-100 transition-all">
          <Leaf size={16} className="text-green-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => {
              setInput(e.target.value);
              if (e.target.value) setDetectedLang(detectLanguage(e.target.value));
            }}
            onKeyDown={handleKeyDown}
            placeholder="আপনার ফসলের সমস্যা লিখুন বা মাইক্রোফোন ব্যবহার করুন..."
            className="flex-1 bg-transparent text-sm text-gray-800 placeholder:text-gray-400 outline-none"
            disabled={isLoading}
          />
          <div className="flex items-center gap-2">
            {/* STT microphone button */}
            <button
              onClick={handleVoiceToggle}
              disabled={isLoading}
              className={`p-1.5 rounded-lg transition-colors ${
                isListening
                  ? 'bg-red-100 text-red-500 animate-pulse' :'hover:bg-green-100 text-gray-400 hover:text-green-600'
              } disabled:opacity-50 disabled:cursor-not-allowed`}
              title={isListening ? 'ভয়েস বন্ধ করুন' : 'ভয়েসে কথা বলুন (বাংলা/English)'}
            >
              {isListening ? <MicOff size={16} /> : <Mic size={16} />}
            </button>
            <button
              onClick={() => sendMessage()}
              disabled={!input.trim() || isLoading}
              className={`p-1.5 rounded-lg transition-all ${
                input.trim() && !isLoading
                  ? 'bg-green-600 hover:bg-green-700 text-white active:scale-95' :'bg-gray-100 text-gray-300 cursor-not-allowed'
              }`}
              title="পাঠান"
            >
              <Send size={16} />
            </button>
          </div>
        </div>
        <p className="text-xs text-gray-400 text-center mt-2">
          AI পরামর্শ শুধুমাত্র সহায়তার জন্য। গুরুতর সমস্যায় স্থানীয় কৃষি বিশেষজ্ঞের পরামর্শ নিন।
        </p>
      </div>
    </div>
  );
}