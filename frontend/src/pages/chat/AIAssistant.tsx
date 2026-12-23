import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  AlertTriangle,
  Bot,
  BriefcaseBusiness,
  Loader2,
  Send,
  Sparkles,
  Trash2,
  User,
} from "lucide-react";

import { useLanguage } from "../../i18n";
import { useAdvisory } from "../../context/AdvisoryContext";
import { sendChatMessageApi } from "../../services/advisoryApi";

interface ChatMsg {
  id: number;
  role: "user" | "assistant";
  content: string;
  model?: string;
}

const CHAT_STORAGE_KEY = "grambiz_chat_history_v1";

const QUICK_PROMPTS = {
  en: [
    "Which business model suits my available budget best?",
    "Explain my moratorium and quarterly repayment schedule simply.",
    "What should I verify in my village before starting?",
    "How do I estimate working capital accurately?",
  ],
  hi: [
    "मेरे उपलब्ध बजट के लिए कौन सा व्यवसाय मॉडल सबसे उपयुक्त है?",
    "मेरे मोरेटोरियम और तिमाही किस्त को सरल भाषा में समझाएँ।",
    "शुरू करने से पहले मुझे अपने गाँव में क्या सत्यापित करना चाहिए?",
    "मैं कार्यशील पूँजी का सही अनुमान कैसे लगाऊँ?",
  ],
  gu: [
    "મારા ઉપલબ્ધ બજેટ માટે કયું વ્યવસાય મોડેલ શ્રેષ્ઠ છે?",
    "મારા મોરેટોરિયમ અને ત્રિમાસિક હપ્તાને સરળ ભાષામાં સમજાવો.",
    "શરૂ કરતા પહેલાં મારે મારા ગામમાં શું ચકાસવું જોઈએ?",
    "હું કાર્યશીલ મૂડીનો સાચો અંદાજ કેવી રીતે લગાવું?",
  ],
};

const COPY = {
  en: {
    welcome:
      "Hello! I'm **GramBiz AI**. Ask me anything about rural business planning, local market verification, working capital, or your financial calculation in **English, Hindi, or Gujarati**.",
    placeholder: "Ask a question about your business plan...",
    send: "Send",
    clear: "Clear chat",
    contextAttached: "Active business context attached",
    noContext: "No analysis attached yet — run Business Analysis for tailored answers.",
    runAnalysis: "Start Analysis",
    thinking: "Thinking...",
    poweredBy: "Powered by Groq Conversational AI",
  },
  hi: {
    welcome:
      "नमस्ते! मैं **ग्रामबिज़ एआई** हूँ। मुझसे ग्रामीण व्यवसाय योजना, स्थानीय सत्यापन, कार्यशील पूँजी या अपनी वित्तीय गणना के बारे में **हिंदी, अंग्रेज़ी या गुजराती** में कुछ भी पूछें।",
    placeholder: "अपनी व्यवसाय योजना के बारे में प्रश्न पूछें...",
    send: "भेजें",
    clear: "चैट साफ़ करें",
    contextAttached: "सक्रिय व्यवसाय विवरण संलग्न है",
    noContext: "अभी कोई विश्लेषण संलग्न नहीं — व्यक्तिगत सलाह के लिए व्यवसाय विश्लेषण करें।",
    runAnalysis: "विश्लेषण शुरू करें",
    thinking: "सोच रहा हूँ...",
    poweredBy: "Groq संवादात्मक AI द्वारा संचालित",
  },
  gu: {
    welcome:
      "નમસ્તે! હું **ગ્રામબિઝ AI** છું. મને ગ્રામીણ વ્યવસાય આયોજન, સ્થાનિક ચકાસણી, કાર્યશીલ મૂડી અથવા તમારી નાણાકીય ગણતરી વિશે **ગુજરાતી, હિન્દી અથવા અંગ્રેજી** માં કંઈપણ પૂછો.",
    placeholder: "તમારી વ્યવસાય યોજના વિશે પ્રશ્ન પૂછો...",
    send: "મોકલો",
    clear: "ચેટ સાફ કરો",
    contextAttached: "સક્રિય વ્યવસાય વિગતો જોડાયેલી છે",
    noContext: "હજુ કોઈ વિશ્લેષણ જોડાયેલું નથી — વ્યક્તિગત સલાહ માટે વ્યવસાય વિશ્લેષણ કરો.",
    runAnalysis: "વિશ્લેષણ શરૂ કરો",
    thinking: "વિચારી રહ્યું છું...",
    poweredBy: "Groq સંવાદાત્મક AI દ્વારા સંચાલિત",
  },
};

function loadSavedChat(): ChatMsg[] {
  try {
    const raw = sessionStorage.getItem(CHAT_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as ChatMsg[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function AIAssistant() {
  const { locale, t, formatINR } = useLanguage();
  const { businessProfile, financialAnalysis, categoryResearch, getChatContextSummary } = useAdvisory();

  const [messages, setMessages] = useState<ChatMsg[]>(loadSavedChat);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  const ui = COPY[locale];
  const chatContext = getChatContextSummary();

  useEffect(() => {
    try {
      sessionStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(messages.slice(-30)));
    } catch {
      // Ignore storage quota issues
    }
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const sendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || loading) return;

    setError(null);
    const userMsg: ChatMsg = { id: Date.now(), role: "user", content: trimmed };
    const nextHistory = [...messages, userMsg].slice(-30);
    setMessages(nextHistory);
    setInput("");
    setLoading(true);

    try {
      const response = await sendChatMessageApi({
        messages: nextHistory.map((m) => ({ role: m.role, content: m.content })),
        language: locale,
        business_context: chatContext,
      });
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          role: "assistant",
          content: response.content,
          model: response.model,
        },
      ]);
    } catch (err) {
      if (axios.isAxiosError(err)) {
        const detail = err.response?.data?.detail;
        setError(typeof detail === "string" ? detail : t.errors.networkError);
      } else {
        setError(t.errors.serverError);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  const handleClear = () => {
    setMessages([]);
    setError(null);
    sessionStorage.removeItem(CHAT_STORAGE_KEY);
  };

  return (
    <div className="flex flex-col gap-5 pb-6">
      {/* Header & Active Context Pill */}
      <div className="app-surface flex flex-wrap items-center justify-between gap-4 p-5 sm:p-6">
        <div className="flex items-start gap-3.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#E6EEE7] text-[#285943] dark:bg-[#22382D] dark:text-[#8FAF91]">
            <Bot size={22} />
          </div>
          <div>
            <h1 className="text-xl font-bold app-text-primary sm:text-2xl">
              {t.pageTitles.assistant.title}
            </h1>
            <p className="mt-0.5 text-xs app-text-secondary sm:text-sm">
              {ui.poweredBy} · {t.pageTitles.assistant.description}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleClear}
          className="app-button-secondary inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold"
        >
          <Trash2 size={14} />
          {ui.clear}
        </button>
      </div>

      {/* Context Banner */}
      <div
        className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-5 py-3 text-xs ${
          chatContext
            ? "border-[#8FAF91]/50 bg-[#EAF1EA] text-[#285943] dark:bg-[#213428] dark:text-[#A9C7AB]"
            : "app-border bg-[var(--surface-secondary)] app-text-secondary"
        }`}
      >
        <div className="flex items-center gap-2 font-medium">
          <BriefcaseBusiness size={15} className="shrink-0" />
          {chatContext ? (
            <span>
              <strong>{ui.contextAttached}:</strong>{" "}
              {categoryResearch?.category_name || businessProfile?.business_category || ""}
              {businessProfile?.village ? ` · ${businessProfile.village}, ${businessProfile.district}` : ""}
              {financialAnalysis ? ` · ${formatINR(financialAnalysis.financial_summary.project_cost)}` : ""}
            </span>
          ) : (
            <span>{ui.noContext}</span>
          )}
        </div>
        {!chatContext && (
          <Link to="/business-analysis" className="font-bold text-[#285943] underline dark:text-[#8FAF91]">
            {ui.runAnalysis}
          </Link>
        )}
      </div>

      {/* Chat Area */}
      <div className="app-surface flex min-h-[460px] flex-col overflow-hidden">
        <div className="flex-1 space-y-5 overflow-y-auto p-5 sm:p-7">
          {/* Welcome message */}
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#285943] text-white">
              <Sparkles size={16} />
            </div>
            <div className="max-w-3xl rounded-2xl border app-border bg-[var(--surface-secondary)] px-5 py-3.5 text-sm leading-7 app-text-primary">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>{ui.welcome}</ReactMarkdown>
            </div>
          </div>

          {/* Quick prompts when empty */}
          {messages.length === 0 && (
            <div className="grid grid-cols-1 gap-3 pl-0 sm:grid-cols-2 sm:pl-12">
              {QUICK_PROMPTS[locale].map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => void sendMessage(prompt)}
                  className="rounded-xl border app-border bg-[var(--surface)] px-4 py-3 text-left text-xs font-medium leading-5 app-text-secondary transition hover:border-[#285943] hover:text-[#285943]"
                >
                  {prompt}
                </button>
              ))}
            </div>
          )}

          {/* Conversation messages */}
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex items-start gap-3 ${msg.role === "user" ? "flex-row-reverse" : ""}`}
            >
              <div
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                  msg.role === "user"
                    ? "bg-[#C87952] text-white"
                    : "bg-[#285943] text-white"
                }`}
              >
                {msg.role === "user" ? <User size={16} /> : <Bot size={16} />}
              </div>
              <div
                className={`max-w-3xl rounded-2xl px-5 py-3.5 text-sm leading-7 ${
                  msg.role === "user"
                    ? "bg-[#285943] text-white"
                    : "border app-border bg-[var(--surface-secondary)] app-text-primary"
                }`}
              >
                {msg.role === "assistant" ? (
                  <div className="prose prose-sm max-w-none leading-7 app-text-primary dark:prose-invert">
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>{msg.content}</ReactMarkdown>
                    {msg.model && (
                      <p className="mt-2 border-t app-border pt-1.5 text-[10px] app-text-muted">
                        {msg.model}
                      </p>
                    )}
                  </div>
                ) : (
                  <p className="whitespace-pre-wrap">{msg.content}</p>
                )}
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex items-center gap-3 text-sm app-text-secondary">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#285943] text-white">
                <Loader2 size={16} className="animate-spin" />
              </div>
              <span>{ui.thinking}</span>
            </div>
          )}

          {error && (
            <div role="alert" className="flex items-start gap-2.5 rounded-xl border border-[#C87952]/50 bg-[#F7ECE5] p-4 text-xs leading-5 text-[#7D4123] dark:bg-[#382820] dark:text-[#E8B397]">
              <AlertTriangle size={16} className="mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        {/* Input bar */}
        <form onSubmit={handleSubmit} className="border-t app-border bg-[var(--surface)] p-4 sm:p-5">
          <div className="flex gap-3">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={ui.placeholder}
              disabled={loading}
              className="app-input min-w-0 flex-1 rounded-xl px-4 py-3 text-sm"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="app-button-primary inline-flex shrink-0 items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold disabled:opacity-50"
            >
              <Send size={16} />
              <span className="hidden sm:inline">{ui.send}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
