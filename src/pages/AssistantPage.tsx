import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Bot,
  CheckCircle2,
  ClipboardCheck,
  ExternalLink,
  History,
  MessageSquarePlus,
  Send,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  User,
} from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { formatVerifiedDate, isSafeHttpUrl } from '@/lib/utils';
import {
  askSchemeAssistant,
  createChatSession,
  fetchChatSessions,
  fetchSessionMessages,
} from '@/services/assistantService';
import { fetchSchemes } from '@/services/schemeService';
import type { ChatMessage, ChatSession, Scheme, UserProfile } from '@/types/scheme';

const SUGGESTED_QUESTIONS = {
  en: [
    'I am a farmer in Karnataka earning 1.5 lakh — which schemes can I get?',
    'Am I eligible for Gruha Lakshmi in Karnataka?',
    'What documents are required for Vidyasiri scholarship?',
    'How do I apply step by step for PM-KISAN?',
    'Tell me about Ayushman Bharat PM-JAY hospitalization coverage.',
    'What are the rules for Yuva Nidhi?',
  ],
  kn: [
    'ನಾನು ಕರ್ನಾಟಕದ ರೈತ, ನನಗೆ ಯಾವ ಯೋಜನೆ ಸಿಗುತ್ತದೆ?',
    'ಕರ್ನಾಟಕದಲ್ಲಿ ಗೃಹ ಲಕ್ಷ್ಮಿ ಯೋಜನೆಗೆ ಅರ್ಹತೆ ಏನು?',
    'ವಿದ್ಯಾಸಿರಿ ವಿದ್ಯಾರ್ಥಿವೇತನಕ್ಕೆ ಯಾವ ದಾಖಲೆಗಳು ಬೇಕು?',
    'ಪಿಎಂ-ಕಿಸಾನ್ ಅರ್ಜಿ ಸಲ್ಲಿಸುವುದು ಹೇಗೆ?',
    'ಆಯುಷ್ಮಾನ್ ಭಾರತ್ ಆರೋಗ್ಯ ಕರ್ನಾಟಕ ಚಿಕಿತ್ಸೆ ಬಗ್ಗೆ ತಿಳಿಸಿ.',
  ],
};

function renderInlineFormatting(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={idx} className="font-semibold text-primary">
          {part.slice(2, -2)}
        </strong>
      );
    }
    const linkMatch = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part);
    if (linkMatch && isSafeHttpUrl(linkMatch[2])) {
      return (
        <a
          key={idx}
          href={linkMatch[2]}
          target="_blank"
          rel="noopener noreferrer"
          className="font-medium text-teal underline hover:text-primary"
        >
          {linkMatch[1]}
        </a>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

function FormattedAssistantMessage({ content }: { content: string }) {
  const lines = content.split('\n');
  return (
    <div className="space-y-1.5">
      {lines.map((line, idx) => {
        const trimmed = line.trim();
        if (!trimmed) return <div key={idx} className="h-1" />;
        if (trimmed.startsWith('### ')) {
          return (
            <h4 key={idx} className="pt-1.5 text-sm font-bold text-primary">
              {renderInlineFormatting(trimmed.slice(4))}
            </h4>
          );
        }
        if (trimmed.startsWith('• ') || trimmed.startsWith('- ')) {
          return (
            <div key={idx} className="flex items-start gap-2 pl-1">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-teal" />
              <span>{renderInlineFormatting(trimmed.slice(2))}</span>
            </div>
          );
        }
        return <p key={idx}>{renderInlineFormatting(trimmed)}</p>;
      })}
    </div>
  );
}

export function AssistantPage() {
  const { language, t } = useLanguage();
  const { user, profile, saveProfile } = useAuth();

  const [searchParams, setSearchParams] = useSearchParams();
  const [schemes, setSchemes] = useState<Scheme[]>([]);
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string | undefined>(undefined);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [liveContext, setLiveContext] = useState<Partial<UserProfile>>({});
  const [savedContextNotice, setSavedContextNotice] = useState(false);
  const chatEndRef = useRef<HTMLDivElement | null>(null);
  const initialQueryHandled = useRef(false);

  useEffect(() => {
    if (profile) setLiveContext(profile);
  }, [profile]);

  useEffect(() => {
    fetchSchemes(false)
      .then((loaded) => {
        setSchemes(loaded);
        const initialQ = searchParams.get('q');
        if (initialQ && !initialQueryHandled.current) {
          initialQueryHandled.current = true;
          setSearchParams({}, { replace: true });
          void sendQuestion(initialQ);
        }
      })
      .catch(() => setSchemes([]));
    if (user?.id && user.id !== 'local-guest') {
      fetchChatSessions(user.id)
        .then(setSessions)
        .catch(() => setSessions([]));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [messages, sending]);

  const activeContextSummary = useMemo(() => {
    const items: string[] = [];
    if (liveContext.state) items.push(liveContext.state);
    if (liveContext.gender) items.push(liveContext.gender === 'female' ? 'Woman' : liveContext.gender);
    if (liveContext.is_farmer) items.push('Farmer');
    if (liveContext.is_student) items.push('Student');
    if (liveContext.bpl_card_holder) items.push('BPL');
    if (liveContext.income_range) items.push(`Income: ${liveContext.income_range}`);
    return items;
  }, [liveContext]);

  const handleLoadSession = async (sessionId: string) => {
    setActiveSessionId(sessionId);
    const msgs = await fetchSessionMessages(sessionId);
    setMessages(msgs);
  };

  const handleNewChat = () => {
    setActiveSessionId(undefined);
    setMessages([]);
  };

  const sendQuestion = async (questionText: string, overrideContext?: Partial<UserProfile>) => {
    const trimmed = questionText.trim();
    if (!trimmed || sending) return;

    const effectiveContext = overrideContext ? { ...liveContext, ...overrideContext } : liveContext;

    const lastAssistantWithCitations = [...messages]
      .reverse()
      .find((m) => m.role === 'assistant' && m.citations && m.citations.length > 0);
    const contextSlugs = lastAssistantWithCitations?.citations?.map((c) => c.schemeSlug) || [];

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: trimmed,
      language,
      createdAt: new Date().toISOString(),
    };

    const nextHistory = [...messages, userMsg].slice(-6).map((m) => ({
      role: m.role,
      content: m.content,
    }));

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setSending(true);

    try {
      let currentSessionId = activeSessionId;
      if (!currentSessionId && user?.id && user.id !== 'local-guest') {
        const createdId = await createChatSession(trimmed, language, user.id);
        if (createdId) {
          currentSessionId = createdId;
          setActiveSessionId(createdId);
          fetchChatSessions(user.id).then(setSessions);
        }
      }

      const reply = await askSchemeAssistant({
        query: trimmed,
        language,
        sessionId: currentSessionId,
        profile: effectiveContext,
        availableSchemes: schemes,
        history: nextHistory,
        contextSlugs,
      });

      if (reply.extractedProfilePatch) {
        setLiveContext((prev) => ({ ...prev, ...reply.extractedProfilePatch }));
      }

      const assistantMsg: ChatMessage = {
        id: `asst-${Date.now()}`,
        role: 'assistant',
        content: reply.answer,
        language: reply.language,
        intent: reply.intent,
        citations: reply.citations,
        followUpQuestions: reply.followUpQuestions,
        contextActions: reply.contextActions,
        extractedProfilePatch: reply.extractedProfilePatch,
        unverifiedNotice: reply.unverifiedNotice,
        createdAt: new Date().toISOString(),
      };

      setMessages((prev) => [...prev, assistantMsg]);
    } finally {
      setSending(false);
    }
  };

  const handleApplyContextChip = async (patch: Partial<UserProfile>) => {
    const updated = { ...liveContext, ...patch };
    setLiveContext(updated);
    await saveProfile(updated).catch(() => null);

    // Re-evaluate the last user question with the newly supplied context
    const lastUserMsg = [...messages].reverse().find((m) => m.role === 'user');
    if (lastUserMsg) {
      await sendQuestion(lastUserMsg.content, updated);
    }
  };

  const handleSaveExtractedProfile = async (patch: Partial<UserProfile>) => {
    const updated = { ...liveContext, ...patch };
    setLiveContext(updated);
    await saveProfile(updated);
    setSavedContextNotice(true);
    setTimeout(() => setSavedContextNotice(false), 3000);
  };

  return (
    <div className="container py-8 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-primary">{t('assistantTitle')}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{t('assistantSubtitle')}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="outline" size="sm">
            <Link to="/profile">
              <SlidersHorizontal className="h-4 w-4" />
              <span>{language === 'kn' ? 'ಪ್ರೊಫೈಲ್ ಸೆಟ್ಟಿಂಗ್‌ಗಳು' : 'Profile Context'}</span>
            </Link>
          </Button>
          <Button type="button" variant="outline" size="sm" onClick={handleNewChat}>
            <MessageSquarePlus className="h-4 w-4" />
            <span>{t('assistantNewChat')}</span>
          </Button>
        </div>
      </div>

      {/* Live Citizen Context & Evidence Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-teal/30 bg-teal-soft/40 p-3.5 text-xs text-foreground">
        <div className="flex items-start gap-2.5">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-teal" />
          <span>{t('assistantDisclaimer')}</span>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="font-semibold text-primary">
            {language === 'kn' ? 'ನಿಮ್ಮ ಸಂದರ್ಭ:' : 'Context:'}
          </span>
          {activeContextSummary.length === 0 ? (
            <Badge variant="outline">{language === 'kn' ? 'ಸಾಮಾನ್ಯ' : 'General (No filters)'}</Badge>
          ) : (
            <>
              {activeContextSummary.map((item) => (
                <Badge key={item} variant="teal">
                  {item}
                </Badge>
              ))}
              <button
                type="button"
                onClick={() => setLiveContext(profile || {})}
                className="text-[11px] font-medium text-muted-foreground underline hover:text-primary"
              >
                {language === 'kn' ? 'ಮರುಹೊಂದಿಸಿ' : 'Reset'}
              </button>
            </>
          )}
        </div>
      </div>

      {savedContextNotice && (
        <div role="status" className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-xs font-medium text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>
            {language === 'kn'
              ? 'ನಿಮ್ಮ ಪ್ರೊಫೈಲ್ ವಿವರಗಳನ್ನು ಉಳಿಸಲಾಗಿದೆ!'
              : 'Detected citizen details saved to your profile!'}
          </span>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-4">
        {/* Sidebar: Suggested Prompts & Conversation History */}
        <div className="space-y-4 lg:col-span-1">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-1.5 text-sm">
                <Sparkles className="h-4 w-4 text-teal" />
                <span>{language === 'kn' ? 'ತ್ವರಿತ ಪ್ರಶ್ನೆಗಳು' : 'Try Asking'}</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {SUGGESTED_QUESTIONS[language].map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => void sendQuestion(q)}
                  className="w-full rounded-lg border border-border bg-secondary/30 p-2.5 text-left text-xs font-medium text-foreground transition-colors hover:border-teal/50 hover:bg-teal-soft/30"
                >
                  {q}
                </button>
              ))}
            </CardContent>
          </Card>

          {user && user.id !== 'local-guest' && (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-1.5 text-sm">
                  <History className="h-4 w-4 text-primary" />
                  <span>{language === 'kn' ? 'ಸಂಭಾಷಣೆ ಇತಿಹಾಸ' : 'Conversation History'}</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-1.5">
                {sessions.length === 0 ? (
                  <p className="text-xs text-muted-foreground">No saved chats yet.</p>
                ) : (
                  sessions.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => void handleLoadSession(s.id)}
                      className={`w-full truncate rounded-md px-2.5 py-2 text-left text-xs ${
                        activeSessionId === s.id
                          ? 'bg-primary/10 font-semibold text-primary'
                          : 'text-muted-foreground hover:bg-secondary'
                      }`}
                    >
                      {s.title}
                    </button>
                  ))
                )}
              </CardContent>
            </Card>
          )}
        </div>

        {/* Main Conversational Panel */}
        <Card className="flex min-h-[560px] flex-col justify-between lg:col-span-3">
          <div className="flex-1 space-y-4 overflow-y-auto p-5">
            {messages.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center py-12 text-center space-y-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-soft text-teal">
                  <Bot className="h-6 w-6" />
                </div>
                <h2 className="text-base font-bold text-primary">
                  {language === 'kn'
                    ? 'ನಮಸ್ಕಾರ! ಸ್ಕೀಮ್‌ಸಾರಥಿ AI ಸಹಾಯಕಕ್ಕೆ ಸ್ವಾಗತ'
                    : 'Ask SchemeSarathi AI about Central & Karnataka Schemes'}
                </h2>
                <p className="max-w-lg text-xs leading-relaxed text-muted-foreground">
                  {language === 'kn'
                    ? 'ನಿಮ್ಮ ಪರಿಸ್ಥಿತಿಯನ್ನು ತಿಳಿಸಿ (ಉದಾ: "ನಾನು ಕರ್ನಾಟಕದ ರೈತ") ಅಥವಾ ಯೋಜನೆಯ ಅರ್ಹತೆ, ದಾಖಲೆಗಳು ಮತ್ತು ಅರ್ಜಿ ಹಂತಗಳ ಬಗ್ಗೆ ಕೇಳಿ.'
                    : 'Describe your situation naturally (e.g., "I am a student in Karnataka with income under 2 lakh") or ask about eligibility, documents, issuing offices, and step-by-step application guides.'}
                </p>
              </div>
            ) : (
              messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  {msg.role === 'assistant' && (
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                      <Bot className="h-4 w-4" />
                    </div>
                  )}

                  <div
                    className={`max-w-[88%] rounded-2xl p-4 text-sm leading-relaxed ${
                      msg.role === 'user'
                        ? 'bg-primary text-primary-foreground'
                        : 'border border-border bg-secondary/35 text-foreground'
                    }`}
                  >
                    {msg.role === 'assistant' ? (
                      <FormattedAssistantMessage content={msg.content} />
                    ) : (
                      <div className="whitespace-pre-wrap">{msg.content}</div>
                    )}

                    {msg.extractedProfilePatch && (
                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-teal/25 bg-card p-2.5 text-xs">
                        <span className="text-muted-foreground">
                          {language === 'kn'
                            ? 'ನಿಮ್ಮ ಪ್ರಶ್ನೆಯಿಂದ ಗುರುತಿಸಿದ ವಿವರಗಳನ್ನು ಪ್ರೊಫೈಲ್‌ಗೆ ಉಳಿಸಬೇಕೇ?'
                            : 'Save details understood from your message to your profile?'}
                        </span>
                        <Button
                          type="button"
                          size="sm"
                          variant="teal"
                          onClick={() => void handleSaveExtractedProfile(msg.extractedProfilePatch!)}
                        >
                          {language === 'kn' ? 'ಪ್ರೊಫೈಲ್‌ಗೆ ಉಳಿಸಿ' : 'Save to Profile'}
                        </Button>
                      </div>
                    )}

                    {msg.unverifiedNotice && (
                      <div className="mt-3 flex items-start gap-2 rounded-lg border border-amber-200 bg-saffron-soft p-2.5 text-xs text-amber-900">
                        <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                        <span>{msg.unverifiedNotice}</span>
                      </div>
                    )}

                    {msg.citations && msg.citations.length > 0 && (
                      <div className="mt-3 space-y-2 border-t border-border/70 pt-3">
                        <p className="text-[11px] font-bold uppercase tracking-wide text-primary">
                          {language === 'kn' ? 'ಅಧಿಕೃತ ಮೂಲಗಳು ಮತ್ತು ಮುಂದಿನ ಕ್ರಮಗಳು' : 'Official Sources & Next Actions'}
                        </p>
                        <div className="grid gap-2 sm:grid-cols-2">
                          {msg.citations.map((cit) => (
                            <div
                              key={cit.schemeSlug}
                              className="flex flex-col justify-between gap-2 rounded-xl border border-border bg-card p-3 text-xs"
                            >
                              <div className="flex items-start justify-between gap-2">
                                <Link
                                  to={`/schemes/${cit.schemeSlug}`}
                                  className="font-bold text-primary hover:underline"
                                >
                                  {cit.schemeTitle}
                                </Link>
                                <Badge variant="outline" className="shrink-0 text-[10px]">
                                  {formatVerifiedDate(cit.lastVerifiedAt, language)}
                                </Badge>
                              </div>
                              <div className="flex flex-wrap gap-1.5">
                                <Button asChild size="sm" variant="outline" className="h-7 px-2 text-[11px]">
                                  <Link to={`/schemes/${cit.schemeSlug}#checklist`}>
                                    <ClipboardCheck className="h-3 w-3" />
                                    <span>{language === 'kn' ? 'ದಾಖಲೆ ಪಟ್ಟಿ' : 'Checklist'}</span>
                                  </Link>
                                </Button>
                                <Button asChild size="sm" variant="outline" className="h-7 px-2 text-[11px]">
                                  <Link to={`/schemes/${cit.schemeSlug}#eligibility`}>
                                    <span>{language === 'kn' ? 'ಅರ್ಹತೆ' : 'Eligibility'}</span>
                                  </Link>
                                </Button>
                                {isSafeHttpUrl(cit.url) && (
                                  <Button asChild size="sm" variant="teal" className="h-7 px-2 text-[11px]">
                                    <a href={cit.url} target="_blank" rel="noopener noreferrer">
                                      <span>{language === 'kn' ? 'ಪೋರ್ಟಲ್' : 'Portal'}</span>
                                      <ExternalLink className="h-3 w-3" />
                                    </a>
                                  </Button>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Interactive Context Action Chips */}
                    {msg.contextActions && msg.contextActions.length > 0 && (
                      <div className="mt-3 space-y-1.5">
                        <p className="text-[11px] font-semibold text-muted-foreground">
                          {language === 'kn'
                            ? 'ನಿಖರ ಅರ್ಹತೆಗಾಗಿ ನಿಮ್ಮ ವಿವರ ಸೇರಿಸಿ (ತಕ್ಷಣ ನವೀಕರಣಗೊಳ್ಳುತ್ತದೆ):'
                            : 'Add your context (updates assessment immediately):'}
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {msg.contextActions.map((act) => (
                            <button
                              key={act.id}
                              type="button"
                              onClick={() => void handleApplyContextChip(act.patch)}
                              className="rounded-full border border-primary/30 bg-card px-2.5 py-1 text-xs font-semibold text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
                            >
                              {act.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Direct One-Click Follow-Up Questions */}
                    {msg.followUpQuestions && msg.followUpQuestions.length > 0 && (
                      <div className="mt-3 space-y-1.5">
                        <p className="text-[11px] font-semibold text-muted-foreground">
                          {language === 'kn' ? 'ಮುಂದೆ ಕೇಳಿ:' : 'Ask follow-up:'}
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {msg.followUpQuestions.map((fq) => (
                            <button
                              key={fq}
                              type="button"
                              onClick={() => void sendQuestion(fq)}
                              className="rounded-full border border-teal/30 bg-card px-2.5 py-1 text-xs font-medium text-teal hover:bg-teal-soft/40"
                            >
                              {fq}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {msg.role === 'user' && (
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-teal text-white">
                      <User className="h-4 w-4" />
                    </div>
                  )}
                </div>
              ))
            )}
            {sending && (
              <div className="text-xs font-medium text-muted-foreground">
                {language === 'kn' ? 'ಪರಿಶೀಲಿಸಿದ ದಾಖಲೆಗಳನ್ನು ವಿಶ್ಲೇಷಿಸಲಾಗುತ್ತಿದೆ...' : 'Analyzing verified schemes & eligibility rules...'}
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void sendQuestion(input);
            }}
            className="flex gap-2 border-t border-border p-4"
          >
            <Input
              id="assistant-query-input"
              name="assistantQuery"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t('assistantPlaceholder')}
              aria-label={t('assistantPlaceholder')}
              maxLength={1000}
            />
            <Button type="submit" disabled={sending || !input.trim()}>
              <Send className="h-4 w-4" />
              <span className="hidden sm:inline">{t('assistantSend')}</span>
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
