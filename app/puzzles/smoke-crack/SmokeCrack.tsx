// شرح عربي للمبتدئ — كسر الدخان: لعبة حل قصيرة تعتمد على قراءة الحالة وإرسال الاختيارات المطلوبة؛ راجع مكوّن اللعبة لتفاصيل الانتقال بين الحالات وشرط الفوز/الخسارة. مكوّن اللعبة/المنسق: يستقبل الإعدادات والمدخلات أو seed ونتائج الجولة، ويصل العرض بمحرك الحالة والمؤقت؛ راجع ثوابت المدة وعدد المراحل وممرات الفوز والخسارة هنا.
'use client';

import { useCallback, useEffect, useRef, useState, type ChangeEvent } from 'react';
import { Check, CheckCircle2, Clock3, RotateCcw, ShieldCheck, Wifi, X, Zap } from 'lucide-react';

type Difficulty = 'easy' | 'medium' | 'hard';
type Phase = 'setup' | 'playing' | 'won' | 'failed';
type FailureReason = 'wrong-key' | 'timeout' | null;

interface DifficultyConfig {
  label: string;
  seconds: number;
  minChars: number;
  maxChars: number;
  mac: string;
  ip: string;
  tag: string;
}

// Packaged SmokeCrack.js runtime values, with Easy extended to eight seconds.
const DIFFICULTIES: Record<Difficulty, DifficultyConfig> = {
  easy: {
    label: 'Easy',
    seconds: 8,
    minChars: 10,
    maxChars: 16,
    mac: '7c:89:3e:c8:cc:65',
    ip: '192.168.0.105',
    tag: 'ENTRY LEVEL',
  },
  medium: {
    label: 'Medium',
    seconds: 5,
    minChars: 14,
    maxChars: 18,
    mac: 'fb:d4:31:c:38:e8',
    ip: '192.168.0.205',
    tag: 'RAPID ENTRY',
  },
  hard: {
    label: 'Hard',
    seconds: 4,
    minChars: 16,
    maxChars: 20,
    mac: '71:21:e3:ea:f6:d0',
    ip: '192.168.0.179',
    tag: 'LOCKDOWN',
  },
};

const CHARACTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function createSequence(length: number): string[] {
  return Array.from({ length }, () => CHARACTERS[randomInt(0, CHARACTERS.length - 1)]);
}

export default function SmokeCrack() {
  const [difficulty, setDifficulty] = useState<Difficulty>('easy');
  const [activeDifficulty, setActiveDifficulty] = useState<Difficulty>('easy');
  const [phase, setPhase] = useState<Phase>('setup');
  const [sequence, setSequence] = useState<string[]>([]);
  const [typedInput, setTypedInput] = useState('');
  const [cursor, setCursor] = useState(0);
  const [wrongIndex, setWrongIndex] = useState<number | null>(null);
  const [remainingMs, setRemainingMs] = useState(0);
  const [failureReason, setFailureReason] = useState<FailureReason>(null);

  const phaseRef = useRef<Phase>('setup');
  const sequenceRef = useRef<string[]>([]);
  const typedInputRef = useRef('');
  const cursorRef = useRef(0);
  const deadlineRef = useRef(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const setGamePhase = useCallback((nextPhase: Phase) => {
    phaseRef.current = nextPhase;
    setPhase(nextPhase);
  }, []);

  const finishRound = useCallback(
    (result: 'won' | 'failed', reason: FailureReason) => {
      if (phaseRef.current !== 'playing') return;
      setFailureReason(reason);
      setGamePhase(result);
    },
    [setGamePhase],
  );

  const startRound = useCallback(
    (selectedDifficulty: Difficulty) => {
      const config = DIFFICULTIES[selectedDifficulty];
      const nextSequence = createSequence(randomInt(config.minChars, config.maxChars));
      const now = Date.now();

      sequenceRef.current = nextSequence;
      typedInputRef.current = '';
      cursorRef.current = 0;
      deadlineRef.current = now + config.seconds * 1000;

      setActiveDifficulty(selectedDifficulty);
      setSequence(nextSequence);
      setTypedInput('');
      setCursor(0);
      setWrongIndex(null);
      setFailureReason(null);
      setRemainingMs(config.seconds * 1000);
      setGamePhase('playing');
      window.setTimeout(() => inputRef.current?.focus(), 0);
    },
    [setGamePhase],
  );

  const returnToSetup = useCallback(() => {
    setGamePhase('setup');
    setSequence([]);
    sequenceRef.current = [];
    typedInputRef.current = '';
    cursorRef.current = 0;
    setTypedInput('');
    setCursor(0);
    setWrongIndex(null);
    setFailureReason(null);
    setRemainingMs(0);
  }, [setGamePhase]);

  const handleInputChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      if (phaseRef.current !== 'playing') return;

      const entered = event.currentTarget.value.toUpperCase().replace(/[^A-Z0-9]/g, '');
      const previous = typedInputRef.current;
      if (entered.length < previous.length || !entered.startsWith(previous)) {
        setTypedInput(previous);
        return;
      }

      let nextTyped = previous;
      for (const character of entered.slice(previous.length)) {
        if (Date.now() >= deadlineRef.current) {
          setRemainingMs(0);
          finishRound('failed', 'timeout');
          return;
        }

        if (character !== sequenceRef.current[cursorRef.current]) {
          nextTyped += character;
          typedInputRef.current = nextTyped;
          setTypedInput(nextTyped);
          setWrongIndex(cursorRef.current);
          finishRound('failed', 'wrong-key');
          return;
        }

        nextTyped += character;
        typedInputRef.current = nextTyped;
        cursorRef.current += 1;
        setCursor(cursorRef.current);

        if (cursorRef.current === sequenceRef.current.length) {
          setTypedInput(nextTyped);
          finishRound('won', null);
          return;
        }
      }

      typedInputRef.current = nextTyped;
      setTypedInput(nextTyped);
    },
    [finishRound],
  );

  useEffect(() => {
    if (phase !== 'playing') return;

    const updateTimer = () => {
      const nextRemaining = Math.max(0, deadlineRef.current - Date.now());
      setRemainingMs(nextRemaining);
      if (nextRemaining <= 0) finishRound('failed', 'timeout');
    };

    updateTimer();
    const interval = window.setInterval(updateTimer, 40);
    return () => window.clearInterval(interval);
  }, [phase, finishRound]);

  const activeConfig = DIFFICULTIES[activeDifficulty];
  const timerPercent = activeConfig.seconds > 0
    ? Math.min(100, Math.max(0, (remainingMs / (activeConfig.seconds * 1000)) * 100))
    : 0;

  return (
    <main className="w-full max-w-4xl px-2 sm:px-4 py-4 sm:py-8 text-slate-100">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center gap-2 rounded-full border border-[#54FFA4]/25 bg-[#0F1B21]/80 px-3 py-1.5 text-xs font-mono tracking-[0.18em] text-[#54FFA4]">
          <Wifi className="h-4 w-4" aria-hidden="true" />
          SMOKECRACK / PRACTICE SIM
        </div>
        <span className="inline-flex items-center gap-1.5 text-[11px] font-mono tracking-wider text-slate-500">
          <ShieldCheck className="h-3.5 w-3.5 text-[#54FFA4]/75" aria-hidden="true" />
          SIMULATION ONLY · NO NETWORK CONNECTION
        </span>
      </div>

      <header className="mb-6 text-center sm:mb-8">
        <h1 className="font-mono text-3xl font-black tracking-[0.16em] text-white sm:text-5xl">
          SMOKE<span className="text-[#54FFA4]">CRACK</span>
        </h1>
        <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-slate-400 sm:text-base">
          Match the displayed alphanumeric sequence before the timer expires. One incorrect character ends the attempt.
        </p>
      </header>

      <section className="relative overflow-hidden rounded-2xl border border-[#54FFA4]/20 bg-[#071116]/95 shadow-2xl shadow-black/40">
        <div className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-[#54FFA4]/70 to-transparent" />
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/5 bg-[#0B171C]/90 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2 font-mono text-xs tracking-[0.16em] text-slate-300 sm:text-sm">
            <span className="h-2 w-2 rounded-full bg-[#54FFA4] shadow-[0_0_10px_#54FFA4]" />
            {phase === 'setup' ? 'ACCESS POINT SELECTOR' : 'SEQUENCE AUTHENTICATION'}
          </div>
          <span className="rounded border border-[#54FFA4]/20 px-2 py-1 text-[10px] font-mono tracking-wider text-[#54FFA4]/80">
            {phase === 'setup' ? 'READY' : phase === 'playing' ? 'LIVE' : phase === 'won' ? 'ACCEPTED' : 'REJECTED'}
          </span>
        </div>

        {phase === 'setup' ? (
          <div className="p-4 sm:p-6">
            <div className="mb-4 flex items-end justify-between gap-3">
              <div>
                <h2 className="font-mono text-lg font-bold text-white sm:text-xl">Select a target profile</h2>
                <p className="mt-1 text-xs text-slate-500">Each profile sets the sequence length and time limit.</p>
              </div>
              <Zap className="mb-1 h-5 w-5 shrink-0 text-[#54FFA4]" aria-hidden="true" />
            </div>

            <div role="group" aria-label="Difficulty profile" className="grid grid-cols-1 gap-3 md:grid-cols-3">
              {(Object.keys(DIFFICULTIES) as Difficulty[]).map((key) => {
                const option = DIFFICULTIES[key];
                const selected = difficulty === key;
                return (
                  <button
                    key={key}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setDifficulty(key)}
                    className={`group rounded-xl border p-4 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#54FFA4] ${
                      selected
                        ? 'border-[#54FFA4]/80 bg-[#54FFA4]/[0.07] shadow-[0_0_24px_rgba(84,255,164,0.08)]'
                        : 'border-white/10 bg-[#0A151A] hover:border-[#54FFA4]/40 hover:bg-[#0D1B20]'
                    }`}
                  >
                    <div className="mb-3 flex items-center justify-between gap-2">
                      <span className={`font-mono text-sm font-bold tracking-wider ${selected ? 'text-[#54FFA4]' : 'text-slate-200'}`}>
                        {option.label.toUpperCase()}
                      </span>
                      <span className="text-[9px] font-mono tracking-[0.15em] text-slate-500">{option.tag}</span>
                    </div>
                    <div className="space-y-2 text-[11px] font-mono text-slate-400">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-slate-600">MAC</span>
                        <span className="truncate text-slate-300">{option.mac}</span>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-slate-600">IP</span>
                        <span className="text-slate-300">{option.ip}</span>
                      </div>
                    </div>
                    <div className="mt-4 flex items-center justify-between border-t border-white/5 pt-3 text-xs">
                      <span className="text-slate-400">{option.minChars}–{option.maxChars} chars</span>
                      <span className="text-[#54FFA4]">{option.seconds}s</span>
                    </div>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => startRound(difficulty)}
              className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#54FFA4] px-5 py-3.5 font-mono text-sm font-black tracking-[0.18em] text-[#071116] transition hover:bg-[#79FFB8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#071116]"
            >
              <Wifi className="h-4 w-4" aria-hidden="true" />
              START PRACTICE
            </button>
          </div>
        ) : (
          <div className="p-4 sm:p-6">
            <div className="mb-5 flex items-center justify-between gap-3">
              <div>
                <p className="font-mono text-[10px] tracking-[0.18em] text-slate-500">ACTIVE PROFILE</p>
                <p className="mt-1 font-mono text-sm font-bold text-[#54FFA4]">{activeConfig.label.toUpperCase()} · {sequence.length} CHARACTERS</p>
              </div>
              <div className="flex items-center gap-2 rounded-lg border border-white/10 bg-[#0B171C] px-3 py-2 font-mono">
                <Clock3 className={`h-4 w-4 ${phase === 'playing' && remainingMs < 1500 ? 'text-red-400' : 'text-[#54FFA4]'}`} aria-hidden="true" />
                <span className={`text-sm font-bold tabular-nums ${phase === 'playing' && remainingMs < 1500 ? 'text-red-300' : 'text-slate-100'}`}>
                  {Math.max(0, Math.ceil(remainingMs / 1000))}s
                </span>
              </div>
            </div>

            <div className="mb-5 h-1.5 overflow-hidden rounded-full bg-white/5" aria-label="Time remaining">
              <div
                className={`h-full rounded-full transition-[width] duration-100 ${phase === 'failed' ? 'bg-red-400' : 'bg-[#54FFA4]'}`}
                style={{ width: `${timerPercent}%` }}
              />
            </div>

            <div
              className="mb-5 grid grid-cols-5 gap-2 sm:grid-cols-8 md:grid-cols-10"
              aria-label="Sequence to enter"
            >
              {sequence.map((character, index) => {
                const completed = index < cursor;
                const error = phase === 'failed' && failureReason === 'wrong-key' && wrongIndex === index;
                const current = phase === 'playing' && index === cursor;
                return (
                  <div
                    key={`${index}-${character}`}
                    className={`flex aspect-square items-center justify-center rounded-lg border font-mono text-base font-bold transition-colors sm:text-lg ${
                      error
                        ? 'border-red-400 bg-red-400/15 text-red-300'
                        : completed || (phase === 'won' && index < sequence.length)
                          ? 'border-[#54FFA4]/60 bg-[#54FFA4]/15 text-[#79FFB8]'
                          : current
                            ? 'border-[#54FFA4] bg-[#54FFA4]/[0.08] text-white shadow-[0_0_16px_rgba(84,255,164,0.13)]'
                            : 'border-white/10 bg-[#0B171C] text-slate-300'
                    }`}
                  >
                    {character}
                  </div>
                );
              })}
            </div>

            <label htmlFor="smoke-crack-input" className="mb-2 block font-mono text-[10px] tracking-[0.18em] text-slate-500">
              TYPE THE SEQUENCE
            </label>
            <input
              ref={inputRef}
              id="smoke-crack-input"
              type="text"
              inputMode="text"
              autoCapitalize="characters"
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              maxLength={sequence.length}
              readOnly={phase !== 'playing'}
              value={typedInput}
              onChange={handleInputChange}
              onPaste={(event) => event.preventDefault()}
              aria-label="Type the displayed alphanumeric sequence"
              aria-invalid={phase === 'failed' && failureReason === 'wrong-key'}
              className={`w-full rounded-xl border bg-[#03090C] px-4 py-3 text-center font-mono text-lg tracking-[0.3em] text-white outline-none transition placeholder:text-slate-700 focus:border-[#54FFA4]/70 focus:ring-2 focus:ring-[#54FFA4]/15 sm:text-xl ${
                phase === 'failed' && failureReason === 'wrong-key' ? 'border-red-400/70' : 'border-white/10'
              }`}
              placeholder={phase === 'playing' ? 'TAP HERE, THEN TYPE' : 'ROUND COMPLETE'}
            />
            <p className="mt-2 min-h-5 text-center text-xs text-slate-500" aria-live="polite">
              {phase === 'playing'
                ? `${cursor} / ${sequence.length} entered · a wrong character or timeout ends the round`
                : phase === 'won'
                  ? 'Sequence accepted. Clean run.'
                  : failureReason === 'timeout'
                    ? 'Time expired. Try the profile again.'
                    : 'Incorrect character. Try the profile again.'}
            </p>

            {phase !== 'playing' && (
              <div role="status" aria-live="polite" className={`mt-4 rounded-xl border p-4 ${phase === 'won' ? 'border-[#54FFA4]/30 bg-[#54FFA4]/[0.06]' : 'border-red-400/25 bg-red-400/[0.06]'}`}>
                <div className="flex items-center gap-3">
                  {phase === 'won' ? (
                    <CheckCircle2 className="h-6 w-6 shrink-0 text-[#54FFA4]" aria-hidden="true" />
                  ) : (
                    <X className="h-6 w-6 shrink-0 text-red-300" aria-hidden="true" />
                  )}
                  <div>
                    <p className={`font-mono text-sm font-bold tracking-wider ${phase === 'won' ? 'text-[#54FFA4]' : 'text-red-300'}`}>
                      {phase === 'won' ? 'SEQUENCE ACCEPTED' : 'ACCESS DENIED'}
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      {phase === 'won' ? 'All characters entered correctly.' : failureReason === 'timeout' ? 'The countdown reached zero.' : 'One incorrect character ended the attempt.'}
                    </p>
                  </div>
                </div>
                <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => startRound(activeDifficulty)}
                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#54FFA4] px-4 py-2.5 font-mono text-xs font-bold tracking-wider text-[#071116] transition hover:bg-[#79FFB8]"
                  >
                    <RotateCcw className="h-4 w-4" aria-hidden="true" />
                    TRY AGAIN
                  </button>
                  <button
                    type="button"
                    onClick={returnToSetup}
                    className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/10 bg-white/[0.03] px-4 py-2.5 font-mono text-xs font-bold tracking-wider text-slate-300 transition hover:border-[#54FFA4]/40 hover:text-white"
                  >
                    <Check className="h-4 w-4" aria-hidden="true" />
                    CHANGE PROFILE
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </section>

      <p className="mx-auto mt-4 flex max-w-2xl items-start justify-center gap-2 text-center text-[11px] leading-relaxed text-slate-500">
        <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#54FFA4]/70" aria-hidden="true" />
        This is a browser-only practice game. The displayed MAC and IP values are presets; nothing connects to a real device or network.
      </p>
    </main>
  );
}
