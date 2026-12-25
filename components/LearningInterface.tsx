import React, { useState, useEffect, useRef } from 'react';
import { Course, ChatMessage, ExperienceMode, CourseProgress, Theme } from '../types';
import { getAIResponse, generateSpeech } from '../services/geminiService';
import { NovaCourseIcon } from './NovaCourseIcon';

interface LearningInterfaceProps {
  course: Course;
  onExit: () => void;
  experienceMode: ExperienceMode;
  setExperienceMode: (mode: ExperienceMode) => void;
  theme: Theme;
  progress?: CourseProgress;
  onUpdateProgress: (courseId: string, next: CourseProgress) => void;
}

function decodeBase64(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer, data.byteOffset, Math.floor(data.byteLength / 2));
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

export const LearningInterface: React.FC<LearningInterfaceProps> = ({
  course,
  onExit,
  experienceMode,
  setExperienceMode,
  theme,
  progress,
  onUpdateProgress,
}) => {
  const modules = course.modules || [];
  const hasModules = modules.length > 0;
  const isLight = theme === 'light';
  const isPro = experienceMode === 'pro';

  const [activeModuleIndex, setActiveModuleIndex] = useState(0);
  const [beginnerStep, setBeginnerStep] = useState<'learn' | 'practice' | 'quiz'>('learn');
  const [mobilePane, setMobilePane] = useState<'syllabus' | 'lesson' | 'mentor'>('lesson');
  const [copiedPrompt, setCopiedPrompt] = useState(false);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isVoiceLoading, setIsVoiceLoading] = useState(false);
  const [playingIndex, setPlayingIndex] = useState<number | null>(null);
  const [autoPlay, setAutoPlay] = useState(!hasModules);
  const [voiceError, setVoiceError] = useState<string | null>(null);

  const scrollRef = useRef<HTMLDivElement>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const currentSourceRef = useRef<AudioBufferSourceNode | null>(null);
  const currentAudioElRef = useRef<HTMLAudioElement | null>(null);

  const activeModule = hasModules ? modules[Math.min(activeModuleIndex, modules.length - 1)] : null;
  const completedModules = progress?.completedModules || [];
  const quizScores = progress?.quizScores || {};
  const progressPct = hasModules ? Math.round((completedModules.length / modules.length) * 100) : 0;

  useEffect(() => {
    setActiveModuleIndex(0);
    setBeginnerStep('learn');
    setSelectedAnswers({});
    setQuizSubmitted(false);
  }, [course.id]);

  useEffect(() => {
    setBeginnerStep('learn');
    setSelectedAnswers({});
    setQuizSubmitted(false);
    setCopiedPrompt(false);
  }, [activeModuleIndex]);

  useEffect(() => {
    const modeLine = isPro
      ? `Mode Pro actif : je vais droit au but (architecture, checklists, pièges de production).`
      : `Mode Débutant actif : on avance étape par étape, sans jargon et à votre rythme.`;
    const moduleLine = activeModule ? ` Module actuel : « ${activeModule.title} ».` : '';
    const welcome = `Bonjour ! Je suis ${course.expertName} pour "${course.title}". ${modeLine}${moduleLine} Posez votre question ou collez votre exercice ici !`;
    setMessages([{ role: 'model', content: welcome }]);

    return () => {
      if (currentAudioElRef.current) {
        currentAudioElRef.current.pause();
        currentAudioElRef.current = null;
      }
      if (audioContextRef.current) {
        audioContextRef.current.close().catch(() => {});
        audioContextRef.current = null;
      }
    };
  }, [course.id, experienceMode, activeModule?.id]);

  useEffect(() => {
    const lastMessage = messages[messages.length - 1];
    if (autoPlay && lastMessage && lastMessage.role === 'model') {
      const timer = setTimeout(() => {
        speakMessage(lastMessage.content, messages.length - 1);
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [messages.length, autoPlay]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading, isVoiceLoading]);

  const stopAudio = () => {
    if (currentAudioElRef.current) {
      currentAudioElRef.current.pause();
      currentAudioElRef.current.currentTime = 0;
      currentAudioElRef.current = null;
    }
    if (currentSourceRef.current) {
      try {
        currentSourceRef.current.stop();
      } catch (e) {}
      currentSourceRef.current = null;
    }
    setPlayingIndex(null);
  };

  const speakMessage = async (text: string, index: number) => {
    if (playingIndex === index) {
      stopAudio();
      return;
    }

    stopAudio();
    setVoiceError(null);
    setIsVoiceLoading(true);

    try {
      const { data: base64Audio, mimeType } = await generateSpeech(text);
      const isRawPcm = /^audio\/(l16|pcm)/i.test(mimeType);

      if (!isRawPcm) {
        const audio = new Audio(`data:${mimeType};base64,${base64Audio}`);
        currentAudioElRef.current = audio;
        audio.onended = () => {
          currentAudioElRef.current = null;
          setPlayingIndex(null);
        };
        audio.onerror = () => {
          currentAudioElRef.current = null;
          setPlayingIndex(null);
          setVoiceError("Impossible de lire l'audio généré.");
        };
        setIsVoiceLoading(false);
        setPlayingIndex(index);
        try {
          await audio.play();
        } catch {
          setPlayingIndex(null);
          setVoiceError("Autoplay bloqué par le navigateur — cliquez sur 🔈 pour écouter.");
        }
        return;
      }

      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      }
      const audioData = decodeBase64(base64Audio);
      const audioBuffer = await decodeAudioData(audioData, audioContextRef.current, 24000, 1);
      const source = audioContextRef.current.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(audioContextRef.current.destination);

      setIsVoiceLoading(false);
      setPlayingIndex(index);
      source.onended = () => setPlayingIndex(null);
      currentSourceRef.current = source;
      source.start();
    } catch (error: any) {
      console.error("Playback error:", error);
      setIsVoiceLoading(false);
      setPlayingIndex(null);
      if (error?.code === 'RATE_LIMIT') {
        setVoiceError("Quota audio gratuit Gemini atteint (429). Patientez ~1 minute puis cliquez sur 🔈.");
      } else {
        setVoiceError("La génération vocale a échoué. Cliquez sur 🔈 pour réessayer.");
      }
    }
  };

  const sendPromptText = async (rawText: string) => {
    const userMsg = rawText.trim();
    if (!userMsg || isLoading) return;
    stopAudio();

    const nextHistory: ChatMessage[] = [...messages, { role: 'user', content: userMsg }];
    setMessages(nextHistory);
    setIsLoading(true);
    setMobilePane('mentor');

    try {
      const activeSummary = activeModule
        ? (isPro ? activeModule.pro.summary : activeModule.beginner.summary)
        : '';
      const response = await getAIResponse(course, nextHistory, userMsg, {
        experienceMode,
        activeModule: activeModule ? { title: activeModule.title, summary: activeSummary } : null,
      });
      setMessages(prev => [...prev, { role: 'model', content: response }]);
    } catch (error) {
      console.error("Chat error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;
    const text = input;
    setInput('');
    await sendPromptText(text);
  };

  const toggleModuleCompleted = (moduleId: string, forceComplete?: boolean) => {
    const alreadyDone = completedModules.includes(moduleId);
    const shouldBeDone = forceComplete !== undefined ? forceComplete : !alreadyDone;
    const nextCompleted = shouldBeDone
      ? Array.from(new Set([...completedModules, moduleId]))
      : completedModules.filter(id => id !== moduleId);
    onUpdateProgress(course.id, {
      completedModules: nextCompleted,
      quizScores,
    });
  };

  const handleSubmitQuiz = () => {
    if (!activeModule) return;
    setQuizSubmitted(true);
    let correct = 0;
    activeModule.quiz.forEach((q, idx) => {
      if (selectedAnswers[`${activeModule.id}-${idx}`] === q.correctIndex) {
        correct++;
      }
    });
    const pct = Math.round((correct / Math.max(1, activeModule.quiz.length)) * 100);
    const nextCompleted = pct >= 50
      ? Array.from(new Set([...completedModules, activeModule.id]))
      : completedModules;
    onUpdateProgress(course.id, {
      completedModules: nextCompleted,
      quizScores: { ...quizScores, [activeModule.id]: pct },
    });
  };

  const copyTemplate = async (template: string) => {
    try {
      await navigator.clipboard.writeText(template);
      setCopiedPrompt(true);
      setTimeout(() => setCopiedPrompt(false), 2000);
    } catch {
      setInput(template);
      setMobilePane('mentor');
    }
  };

  const surface = isLight
    ? 'bg-white/90 border-slate-200 text-slate-800'
    : 'bg-slate-900/60 border-white/10 text-slate-200';
  const mutedText = isLight ? 'text-slate-600' : 'text-slate-300';
  const subtleText = isLight ? 'text-slate-500' : 'text-slate-400';

  const renderQuizBlock = () => {
    if (!activeModule) return null;
    const allAnswered = activeModule.quiz.every((_, idx) => selectedAnswers[`${activeModule.id}-${idx}`] !== undefined);
    const score = quizScores[activeModule.id];

    return (
      <div className={`rounded-2xl border p-5 space-y-5 ${surface}`}>
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-base font-bold">Auto-évaluation ({activeModule.quiz.length} question{activeModule.quiz.length > 1 ? 's' : ''})</h3>
          {score !== undefined && (
            <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${score >= 50 ? 'bg-emerald-500/15 text-emerald-500' : 'bg-amber-500/15 text-amber-500'}`}>
              Dernier score : {score}%
            </span>
          )}
        </div>

        {activeModule.quiz.map((q, qIdx) => {
          const key = `${activeModule.id}-${qIdx}`;
          const chosen = selectedAnswers[key];
          return (
            <div key={key} className="space-y-2.5">
              <p className="text-sm font-semibold">{qIdx + 1}. {q.question}</p>
              <div className="space-y-2">
                {q.options.map((opt, optIdx) => {
                  const isChosen = chosen === optIdx;
                  const isCorrect = optIdx === q.correctIndex;
                  let btnStyle = isLight
                    ? 'border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-800'
                    : 'border-white/10 bg-white/5 hover:bg-white/10 text-slate-200';
                  if (quizSubmitted) {
                    if (isCorrect) btnStyle = 'border-emerald-500 bg-emerald-500/15 text-emerald-400 font-semibold';
                    else if (isChosen) btnStyle = 'border-red-500 bg-red-500/15 text-red-400';
                  } else if (isChosen) {
                    btnStyle = 'border-blue-500 bg-blue-500/15 text-blue-400 font-semibold';
                  }

                  return (
                    <button
                      key={optIdx}
                      type="button"
                      onClick={() => {
                        if (quizSubmitted) return;
                        setSelectedAnswers(prev => ({ ...prev, [key]: optIdx }));
                      }}
                      className={`w-full text-left px-4 py-2.5 rounded-xl border text-xs sm:text-sm transition-all ${btnStyle}`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
              {quizSubmitted && (
                <p className={`text-xs px-3 py-2 rounded-lg ${isLight ? 'bg-blue-50 text-blue-900' : 'bg-blue-950/50 text-blue-200'}`}>
                  💡 {q.explanation}
                </p>
              )}
            </div>
          );
        })}

        <div className="flex flex-wrap items-center gap-3 pt-2">
          {!quizSubmitted ? (
            <button
              type="button"
              disabled={!allAnswered}
              onClick={handleSubmitQuiz}
              className="px-5 py-2.5 rounded-xl nova-gradient-bg text-white text-xs font-bold disabled:opacity-40"
            >
              Valider mes réponses
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={() => {
                  setSelectedAnswers({});
                  setQuizSubmitted(false);
                }}
                className={`px-4 py-2 rounded-xl border text-xs font-bold ${isLight ? 'border-slate-300 text-slate-700' : 'border-white/15 text-slate-200'}`}
              >
                Refaire le quiz
              </button>
              {activeModuleIndex < modules.length - 1 && (
                <button
                  type="button"
                  onClick={() => setActiveModuleIndex(i => i + 1)}
                  className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-black"
                >
                  Module suivant →
                </button>
              )}
            </>
          )}
        </div>
      </div>
    );
  };

  const renderMentorChat = (compact?: boolean) => (
    <div className={`flex flex-col h-full min-h-0 ${compact ? '' : 'max-w-4xl mx-auto w-full'}`}>
      {compact && (
        <div className={`px-4 py-3 border-b flex items-center justify-between gap-2 ${isLight ? 'border-slate-200 bg-slate-50/80' : 'border-white/10 bg-slate-900/50'}`}>
          <div>
            <div className="text-xs font-bold">{course.expertName}</div>
            <div className={`text-[10px] ${subtleText}`}>
              {isPro ? 'Mentor IA · Mode Pro direct' : 'Mentor IA · Mode Débutant guidé'}
            </div>
          </div>
          {isPro && activeModule && (
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() => sendPromptText(`Donne-moi un cas réel de production lié à « ${activeModule.title} » et un mini-défi à résoudre.`)}
                className="px-2.5 py-1 rounded-lg bg-blue-600/20 border border-blue-500/30 text-blue-400 text-[10px] font-bold hover:bg-blue-600/30"
              >
                Cas prod
              </button>
              <button
                type="button"
                onClick={() => sendPromptText(`Je veux que tu audites mon travail sur « ${activeModule.title} ». Pose-moi 2 critères stricts d'évaluation.`)}
                className="px-2.5 py-1 rounded-lg bg-orange-500/20 border border-orange-500/30 text-orange-400 text-[10px] font-bold hover:bg-orange-500/30"
              >
                Auditer
              </button>
            </div>
          )}
        </div>
      )}

      <div ref={scrollRef} className={`flex-grow overflow-y-auto ${compact ? 'p-4 space-y-5' : 'p-6 space-y-8'} scroll-smooth`}>
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div
              className={`relative group ${compact ? 'max-w-[88%] rounded-2xl p-4 text-sm' : 'max-w-[85%] rounded-3xl p-6 text-base sm:text-lg'} shadow-lg transition-all ${
                msg.role === 'user'
                  ? 'bg-blue-600 text-white rounded-tr-none'
                  : isLight
                  ? 'bg-white border border-slate-200 text-slate-800 rounded-tl-none'
                  : 'glass-card border border-white/10 text-slate-200 rounded-tl-none'
              }`}
            >
              {msg.role === 'model' && (
                <button
                  onClick={() => speakMessage(msg.content, idx)}
                  aria-label={playingIndex === idx ? 'Arrêter la lecture' : 'Écouter ce message'}
                  title={playingIndex === idx ? 'Arrêter' : 'Écouter'}
                  className={`mt-2 sm:mt-0 ${compact ? 'float-right ml-2 w-8 h-8 text-xs' : 'absolute -right-14 top-2 w-10 h-10'} rounded-full bg-slate-800 border border-white/10 flex items-center justify-center transition-all ${
                    playingIndex === idx ? 'text-blue-400 scale-110 shadow-lg shadow-blue-500/30' : 'text-slate-300 opacity-90 hover:opacity-100 hover:text-blue-300'
                  }`}
                >
                  {playingIndex === idx ? '⏹' : '🔈'}
                </button>
              )}
              <div className="leading-relaxed">
                {msg.content.split('\n').map((line, i) => (
                  <p key={i} className={i > 0 ? 'mt-3' : ''}>{line}</p>
                ))}
              </div>
            </div>
          </div>
        ))}

        {(isLoading || isVoiceLoading) && (
          <div className="flex justify-start">
            <div className={`border p-4 rounded-2xl rounded-tl-none flex gap-3 items-center ${surface}`}>
              <div className="flex gap-1">
                <span className="w-2 h-2 bg-blue-400 rounded-full animate-bounce"></span>
                <span className="w-2 h-2 bg-blue-400 rounded-full animate-bounce [animation-delay:0.2s]"></span>
                <span className="w-2 h-2 bg-blue-400 rounded-full animate-bounce [animation-delay:0.4s]"></span>
              </div>
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em]">
                {isLoading ? 'Votre mentor réfléchit...' : 'Génération de la voix...'}
              </span>
            </div>
          </div>
        )}

        {voiceError && (
          <div className="flex justify-center">
            <div className="bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs px-4 py-2 rounded-xl">
              {voiceError}
            </div>
          </div>
        )}
      </div>

      <footer className={`${compact ? 'p-3' : 'p-6'} border-t ${isLight ? 'bg-white border-slate-200' : 'bg-[var(--bg)] border-white/10'}`}>
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder={isPro ? 'Collez votre prompt ou question technique...' : 'Posez une question à votre mentor...'}
            className={`flex-grow rounded-xl px-4 ${compact ? 'py-3 text-sm' : 'py-4 text-base'} border focus:outline-none focus:border-blue-500 transition-all ${
              isLight
                ? 'bg-slate-50 border-slate-300 text-slate-900 placeholder:text-slate-400'
                : 'bg-slate-800/40 border-slate-700/60 text-white placeholder:text-slate-500'
            }`}
          />
          <button
            onClick={handleSend}
            disabled={isLoading || !input.trim()}
            className={`${compact ? 'px-4 py-3 text-xs' : 'px-8 py-4 text-sm'} nova-gradient-bg rounded-xl font-black text-white hover:scale-[1.02] transition-all disabled:opacity-50`}
          >
            ENVOYER
          </button>
        </div>
      </footer>
    </div>
  );

  return (
    <div className="fixed inset-0 z-[60] bg-[var(--bg)] flex flex-col">
      {/* Header commun */}
      <header className="glass-card px-4 sm:px-6 py-3 flex items-center justify-between gap-3 border-b border-[var(--border)] shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={onExit}
            aria-label="Quitter le cours"
            className="w-9 h-9 rounded-full bg-slate-800 flex items-center justify-center hover:bg-slate-700 transition-colors text-white font-bold shrink-0"
          >
            ✕
          </button>
          <div className="w-9 h-9 rounded-xl bg-slate-900/70 border border-white/10 flex items-center justify-center shrink-0">
            <NovaCourseIcon category={course.category} size={28} />
          </div>
          <div className="min-w-0">
            <h2 className="text-xs sm:text-sm font-bold text-[var(--text)] truncate">{course.title}</h2>
            <div className="flex items-center gap-2">
              <span className={`w-1.5 h-1.5 rounded-full ${playingIndex !== null ? 'bg-green-500 animate-ping' : 'bg-blue-500'}`}></span>
              <span className="text-[10px] uppercase font-bold text-slate-500 truncate">
                {hasModules ? `${completedModules.length}/${modules.length} modules · ${progressPct}%` : (playingIndex !== null ? 'Lecture en cours...' : 'Session interactive')}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {/* Sélecteur Débutant / Pro directement dans l'interface */}
          <div
            role="group"
            aria-label="Mode d'apprentissage"
            className={`flex p-1 rounded-lg border ${isLight ? 'bg-slate-200/80 border-slate-300' : 'bg-slate-900/80 border-white/10'}`}
          >
            <button
              type="button"
              onClick={() => setExperienceMode('beginner')}
              className={`px-2.5 py-1 rounded-md text-[10px] font-bold transition-all ${
                !isPro ? 'bg-emerald-500 text-slate-950' : subtleText
              }`}
            >
              🌱 Débutant
            </button>
            <button
              type="button"
              onClick={() => setExperienceMode('pro')}
              className={`px-2.5 py-1 rounded-md text-[10px] font-bold transition-all ${
                isPro ? 'bg-blue-600 text-white' : subtleText
              }`}
            >
              ⚡ Pro
            </button>
          </div>

          <button
            onClick={() => {
              const newAuto = !autoPlay;
              setAutoPlay(newAuto);
              if (!newAuto) stopAudio();
            }}
            title={autoPlay ? 'Audio automatique activé' : 'Audio automatique désactivé'}
            className={`flex items-center gap-2 px-3 py-2 rounded-xl border transition-all ${
              autoPlay ? 'bg-blue-600/20 border-blue-500/40 text-blue-400' : 'bg-slate-800/70 border-white/10 text-slate-400'
            }`}
          >
            <span className="text-[10px] font-black uppercase tracking-wider hidden md:inline">
              {autoPlay ? 'Auto Audio' : 'Audio Manuel'}
            </span>
            <span className="text-base">{autoPlay ? '🔊' : '🔇'}</span>
          </button>
        </div>
      </header>

      {/* Onglets mobiles si cours structuré */}
      {hasModules && (
        <div className={`lg:hidden grid grid-cols-3 border-b ${isLight ? 'border-slate-200 bg-white' : 'border-white/10 bg-slate-950/60'} shrink-0`}>
          <button
            type="button"
            onClick={() => setMobilePane('syllabus')}
            className={`py-2.5 text-xs font-bold border-b-2 ${mobilePane === 'syllabus' ? 'border-blue-500 text-blue-500' : 'border-transparent text-slate-500'}`}
          >
            Programme ({progressPct}%)
          </button>
          <button
            type="button"
            onClick={() => setMobilePane('lesson')}
            className={`py-2.5 text-xs font-bold border-b-2 ${mobilePane === 'lesson' ? 'border-blue-500 text-blue-500' : 'border-transparent text-slate-500'}`}
          >
            Leçon
          </button>
          <button
            type="button"
            onClick={() => setMobilePane('mentor')}
            className={`py-2.5 text-xs font-bold border-b-2 ${mobilePane === 'mentor' ? 'border-blue-500 text-blue-500' : 'border-transparent text-slate-500'}`}
          >
            Mentor IA
          </button>
        </div>
      )}

      {/* Corps : soit espace guidé 3 colonnes, soit chat classique */}
      {!hasModules ? (
        <div className="flex-grow min-h-0 flex flex-col">
          {renderMentorChat(false)}
        </div>
      ) : (
        <div className="flex-grow min-h-0 flex overflow-hidden">
          {/* Colonne 1 : Sidebar Programme */}
          <aside
            className={`${mobilePane === 'syllabus' ? 'flex' : 'hidden'} lg:flex flex-col w-full lg:w-72 shrink-0 border-r ${
              isLight ? 'border-slate-200 bg-slate-50/80' : 'border-white/10 bg-slate-950/40'
            } overflow-y-auto p-4 space-y-4`}
          >
            <div>
              <div className="flex items-center justify-between text-xs font-bold mb-2">
                <span>Progression</span>
                <span className="text-emerald-500">{progressPct}%</span>
              </div>
              <div className={`w-full h-2 rounded-full overflow-hidden ${isLight ? 'bg-slate-200' : 'bg-white/10'}`}>
                <div className="h-full nova-gradient-bg transition-all duration-300" style={{ width: `${progressPct}%` }} />
              </div>
            </div>

            <div className="space-y-1.5">
              {modules.map((mod, idx) => {
                const isActive = idx === activeModuleIndex;
                const isDone = completedModules.includes(mod.id);
                return (
                  <button
                    key={mod.id}
                    type="button"
                    onClick={() => {
                      setActiveModuleIndex(idx);
                      setMobilePane('lesson');
                    }}
                    className={`w-full text-left p-3 rounded-xl border transition-all flex items-start gap-2.5 ${
                      isActive
                        ? 'border-blue-500/60 bg-blue-500/15'
                        : isLight
                        ? 'border-slate-200 bg-white hover:bg-slate-100'
                        : 'border-white/5 bg-white/5 hover:bg-white/10'
                    }`}
                  >
                    <span
                      className={`mt-0.5 w-5 h-5 rounded-full text-[10px] font-black flex items-center justify-center shrink-0 ${
                        isDone
                          ? 'bg-emerald-500 text-slate-950'
                          : isActive
                          ? 'bg-blue-500 text-white'
                          : isLight
                          ? 'bg-slate-200 text-slate-600'
                          : 'bg-white/10 text-slate-400'
                      }`}
                    >
                      {isDone ? '✓' : idx + 1}
                    </span>
                    <div className="min-w-0">
                      <div className="text-xs font-bold leading-snug">{mod.title}</div>
                      <div className={`text-[10px] mt-0.5 ${subtleText}`}>
                        ~{mod.durationMin} min{quizScores[mod.id] !== undefined ? ` · Quiz ${quizScores[mod.id]}%` : ''}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </aside>

          {/* Colonne 2 : Leçon adaptée au mode Débutant ou Pro */}
          <section
            className={`${mobilePane === 'lesson' ? 'flex' : 'hidden'} lg:flex flex-col flex-grow min-w-0 overflow-y-auto p-5 sm:p-8`}
          >
            {activeModule && (
              <div className="max-w-3xl mx-auto w-full space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <span className={`inline-block text-[10px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full mb-2 ${
                      isPro ? 'bg-blue-500/15 text-blue-400 border border-blue-500/30' : 'bg-emerald-500/15 text-emerald-500 border border-emerald-500/30'
                    }`}>
                      {isPro ? '⚡ Vue Pro · Opérationnelle' : '🌱 Vue Débutant · Pas à pas'} · ~{activeModule.durationMin} min
                    </span>
                    <h1 className="text-xl sm:text-2xl font-black tracking-tight">{activeModule.title}</h1>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleModuleCompleted(activeModule.id)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-all ${
                      completedModules.includes(activeModule.id)
                        ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-500'
                        : isLight
                        ? 'border-slate-300 text-slate-700 hover:bg-slate-100'
                        : 'border-white/15 text-slate-300 hover:bg-white/10'
                    }`}
                  >
                    {completedModules.includes(activeModule.id) ? '✓ Module terminé' : 'Marquer terminé'}
                  </button>
                </div>

                {!isPro ? (
                  /* ==================== INTERFACE DÉBUTANT (PAS À PAS) ==================== */
                  <>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { key: 'learn' as const, label: '1. Comprendre' },
                        { key: 'practice' as const, label: '2. Atelier guidé' },
                        { key: 'quiz' as const, label: '3. Mini-Quiz' },
                      ].map(tab => (
                        <button
                          key={tab.key}
                          type="button"
                          onClick={() => setBeginnerStep(tab.key)}
                          className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition-all ${
                            beginnerStep === tab.key
                              ? 'bg-emerald-500 text-slate-950 border-emerald-500 shadow-sm'
                              : isLight
                              ? 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                              : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                          }`}
                        >
                          {tab.label}
                        </button>
                      ))}
                    </div>

                    {beginnerStep === 'learn' && (
                      <div className="space-y-4">
                        <div className={`rounded-2xl border p-5 space-y-3 ${surface}`}>
                          <h3 className="text-sm font-bold uppercase tracking-wider text-emerald-500">L'essentiel en clair</h3>
                          <p className={`text-sm sm:text-base leading-relaxed ${mutedText}`}>{activeModule.beginner.summary}</p>
                        </div>

                        <div className={`rounded-2xl border p-5 ${isLight ? 'bg-amber-50 border-amber-200 text-amber-950' : 'bg-amber-500/10 border-amber-500/25 text-amber-200'}`}>
                          <div className="text-xs font-black uppercase tracking-wider mb-1">💡 Analogie simple</div>
                          <p className="text-sm leading-relaxed">{activeModule.beginner.analogy}</p>
                        </div>

                        <div className={`rounded-2xl border p-5 space-y-2.5 ${surface}`}>
                          <h3 className="text-sm font-bold">À retenir</h3>
                          <ul className="space-y-2 text-sm">
                            {activeModule.beginner.keyPoints.map((pt, i) => (
                              <li key={i} className="flex items-start gap-2.5">
                                <span className="text-emerald-500 font-bold">✓</span>
                                <span className={mutedText}>{pt}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div className="flex justify-end">
                          <button
                            type="button"
                            onClick={() => setBeginnerStep('practice')}
                            className="px-6 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs sm:text-sm"
                          >
                            Passer à l'atelier guidé →
                          </button>
                        </div>
                      </div>
                    )}

                    {beginnerStep === 'practice' && (
                      <div className="space-y-4">
                        <div className={`rounded-2xl border p-5 space-y-3 ${surface}`}>
                          <h3 className="text-sm font-bold uppercase tracking-wider text-blue-500">🛠️ Exercice pratique</h3>
                          <p className={`text-sm leading-relaxed ${mutedText}`}>{activeModule.beginner.exercise}</p>
                        </div>

                        <div className={`rounded-2xl border p-5 space-y-3 ${surface}`}>
                          <div className="flex items-center justify-between gap-2">
                            <h3 className="text-sm font-bold">Modèle prêt à copier</h3>
                            <div className="flex gap-2">
                              <button
                                type="button"
                                onClick={() => copyTemplate(activeModule.beginner.promptTemplate)}
                                className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold"
                              >
                                {copiedPrompt ? '✓ Copié !' : 'Copier'}
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setInput(activeModule.beginner.promptTemplate);
                                  setMobilePane('mentor');
                                }}
                                className="px-3 py-1.5 rounded-lg bg-emerald-500/20 border border-emerald-500/40 text-emerald-500 text-xs font-bold"
                              >
                                Tester avec le Mentor →
                              </button>
                            </div>
                          </div>
                          <pre className={`text-xs font-mono whitespace-pre-wrap rounded-xl p-4 border ${isLight ? 'bg-slate-50 border-slate-200 text-slate-800' : 'bg-black/40 border-white/10 text-slate-200'}`}>
                            {activeModule.beginner.promptTemplate}
                          </pre>
                        </div>

                        <div className="flex justify-between">
                          <button type="button" onClick={() => setBeginnerStep('learn')} className={`text-xs font-bold ${subtleText}`}>
                            ← Retour à la leçon
                          </button>
                          <button
                            type="button"
                            onClick={() => setBeginnerStep('quiz')}
                            className="px-6 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs sm:text-sm"
                          >
                            Passer au mini-quiz →
                          </button>
                        </div>
                      </div>
                    )}

                    {beginnerStep === 'quiz' && renderQuizBlock()}
                  </>
                ) : (
                  /* ==================== INTERFACE PRO (OPÉRATIONNELLE) ==================== */
                  <div className="space-y-5">
                    <div className={`rounded-2xl border p-5 space-y-2 ${surface}`}>
                      <h3 className="text-xs font-black uppercase tracking-widest text-blue-400">Synthèse technique</h3>
                      <p className={`text-sm leading-relaxed ${mutedText}`}>{activeModule.pro.summary}</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className={`rounded-2xl border p-5 space-y-2.5 ${surface}`}>
                        <h3 className="text-xs font-black uppercase tracking-widest text-emerald-400">✓ Checklist Prod</h3>
                        <ul className="space-y-2 text-xs sm:text-sm">
                          {activeModule.pro.checklist.map((item, i) => (
                            <li key={i} className="flex items-start gap-2">
                              <span className="text-emerald-400 font-bold">▸</span>
                              <span className={mutedText}>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div className={`rounded-2xl border p-5 space-y-2.5 ${surface}`}>
                        <h3 className="text-xs font-black uppercase tracking-widest text-orange-400">⚠️ Pièges Prod</h3>
                        <ul className="space-y-2 text-xs sm:text-sm">
                          {activeModule.pro.prodPitfalls.map((item, i) => (
                            <li key={i} className="flex items-start gap-2">
                              <span className="text-orange-400 font-bold">!</span>
                              <span className={mutedText}>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    <div className={`rounded-2xl border p-5 space-y-3 ${surface}`}>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="text-xs font-black uppercase tracking-widest text-blue-400">Atelier & Template Prod</h3>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => copyTemplate(activeModule.pro.promptTemplate)}
                            className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold"
                          >
                            {copiedPrompt ? '✓ Copié' : 'Copier template'}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setInput(activeModule.pro.promptTemplate);
                              setMobilePane('mentor');
                            }}
                            className="px-3 py-1.5 rounded-lg bg-white/10 border border-white/15 text-xs font-bold"
                          >
                            Charger dans le Mentor →
                          </button>
                        </div>
                      </div>
                      <p className={`text-xs sm:text-sm ${mutedText}`}>{activeModule.pro.exercise}</p>
                      <pre className={`text-xs font-mono whitespace-pre-wrap rounded-xl p-4 border ${isLight ? 'bg-slate-50 border-slate-200 text-slate-800' : 'bg-black/40 border-white/10 text-slate-200'}`}>
                        {activeModule.pro.promptTemplate}
                      </pre>
                    </div>

                    {renderQuizBlock()}
                  </div>
                )}
              </div>
            )}
          </section>

          {/* Colonne 3 : Mentor IA contextualisé */}
          <aside
            className={`${mobilePane === 'mentor' ? 'flex' : 'hidden'} lg:flex flex-col w-full lg:w-[370px] xl:w-[420px] shrink-0 border-l ${
              isLight ? 'border-slate-200 bg-slate-50/50' : 'border-white/10 bg-slate-950/30'
            } min-h-0`}
          >
            {renderMentorChat(true)}
          </aside>
        </div>
      )}
    </div>
  );
};
