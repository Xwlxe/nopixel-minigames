// شرح عربي للمبتدئ — تفريغ رمز الإنذار: تحدي قراءة/إدخال تسلسل الرمز؛ حالة الجولة تتقدم مع المدخلات الصحيحة وتفشل عند الخطأ أو انتهاء المهلة. مكوّن اللعبة/المنسق: يستقبل الإعدادات والمدخلات أو seed ونتائج الجولة، ويصل العرض بمحرك الحالة والمؤقت؛ راجع ثوابت المدة وعدد المراحل وممرات الفوز والخسارة هنا.
'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import ReferenceGameFrame from '@/app/puzzles/ReferenceGameFrame';
import styles from '@/app/puzzles/ReferenceGames.module.css';

// غيّر الإعدادات هنا: ٧ خانات، ثلاث جولات، ثانيتان للحفظ، و١٥ ثانية للإدخال.
const CODE_LENGTH = 7;
const TOTAL_ROUNDS = 3;
const REVEAL_MS = 2000;
const ENTRY_TIME_MS = 15000;
const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

type Phase = 'ready' | 'showing' | 'input' | 'success' | 'won' | 'failed' | 'timeout';

function makeCode() {
  return Array.from({ length: CODE_LENGTH }, () => ALPHABET[Math.floor(Math.random() * ALPHABET.length)]).join('');
}

export default function AlarmCodeDump() {
  const [phase, setPhase] = useState<Phase>('ready');
  const [round, setRound] = useState(1);
  const [code, setCode] = useState('');
  const [answer, setAnswer] = useState('');
  const [errorIndex, setErrorIndex] = useState<number | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(ENTRY_TIME_MS / 1000);
  const [message, setMessage] = useState('Memorize the access code, then type it before the timer expires.');
  const inputRef = useRef<HTMLInputElement>(null);
  const deadlineRef = useRef(0);

  const beginRound = useCallback((roundNumber: number) => {
    setRound(roundNumber);
    setCode(makeCode());
    setAnswer('');
    setErrorIndex(null);
    setMessage('Memorize the access code…');
    setPhase('showing');
  }, []);

  const start = useCallback(() => beginRound(1), [beginRound]);

  useEffect(() => {
    if (phase !== 'showing') return;
    const timer = window.setTimeout(() => {
      deadlineRef.current = Date.now() + ENTRY_TIME_MS;
      setSecondsLeft(ENTRY_TIME_MS / 1000);
      setPhase('input');
      setMessage('Code hidden. Type each matching character before the clock runs out.');
    }, REVEAL_MS);
    return () => window.clearTimeout(timer);
  }, [phase, round]);

  useEffect(() => {
    if (phase !== 'input') return;
    const focusTimer = window.setTimeout(() => inputRef.current?.focus(), 0);
    const interval = window.setInterval(() => {
      const left = Math.max(0, deadlineRef.current - Date.now());
      setSecondsLeft(Math.ceil(left / 1000));
      if (left <= 0) {
        setPhase('timeout');
        setMessage('Time ran out. The alarm was not bypassed.');
      }
    }, 90);
    return () => {
      window.clearTimeout(focusTimer);
      window.clearInterval(interval);
    };
  }, [phase]);

  useEffect(() => {
    if (phase !== 'success') return;
    const timer = window.setTimeout(() => {
      if (round < TOTAL_ROUNDS) beginRound(round + 1);
      else {
        setPhase('won');
        setMessage('All three access codes matched. Alarm bypassed.');
      }
    }, 850);
    return () => window.clearTimeout(timer);
  }, [beginRound, phase, round]);

  const handleAnswer = (value: string) => {
    if (phase !== 'input') return;
    if (Date.now() >= deadlineRef.current) {
      setPhase('timeout');
      setMessage('Time ran out. The alarm was not bypassed.');
      return;
    }

    const normalized = value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, CODE_LENGTH);
    if (normalized.length < answer.length) {
      setAnswer(normalized);
      setErrorIndex(null);
      setMessage(`${normalized.length} of ${CODE_LENGTH} characters entered.`);
      return;
    }

    for (let index = answer.length; index < normalized.length; index += 1) {
      if (normalized[index] !== code[index]) {
        setAnswer(normalized.slice(0, index + 1));
        setErrorIndex(index);
        setPhase('failed');
        setMessage(`Incorrect character at position ${index + 1}. Restart the code dump to try again.`);
        return;
      }
    }

    setAnswer(normalized);
    setErrorIndex(null);
    if (normalized.length === CODE_LENGTH) {
      setPhase('success');
      setMessage('Correct code. Preparing the next round…');
    } else {
      setMessage(`${normalized.length} of ${CODE_LENGTH} characters entered.`);
    }
  };

  const visibleChars = phase === 'showing' ? code : answer;
  const showCode = phase === 'showing';
  const isFinished = phase === 'failed' || phase === 'timeout' || phase === 'won';
  const completedRounds = phase === 'won' ? TOTAL_ROUNDS : Math.max(0, round - 1);

  return (
    <ReferenceGameFrame title="Alarm — Code Dump" subtitle="Memorize the access code, then type it before the alarm timer expires.">
      <section className={`${styles.panel} ${styles.codePanel}`} aria-label="Alarm Code Dump memory game">
        <div className={styles.topline}>
          <div><p className={styles.eyebrow}>SECURITY TERMINAL</p><p className={styles.statusText}>ROUND {round} / {TOTAL_ROUNDS}</p></div>
          {phase === 'input' && <div className={`${styles.timerBadge} ${secondsLeft <= 5 ? styles.timerUrgent : ''}`} aria-label={`${secondsLeft} seconds remaining`}>00:{String(secondsLeft).padStart(2, '0')}</div>}
          {phase !== 'input' && <div className={styles.roundBadge}><span className={styles.roundLabel}>CODE</span>{CODE_LENGTH} CHARS</div>}
        </div>

        <div className={styles.codeDisplay} onClick={() => phase === 'input' && inputRef.current?.focus()}>
          <p className={styles.codeDisplayLabel}>{phase === 'showing' ? 'MEMORIZE THE CODE' : phase === 'input' ? 'CODE HIDDEN · TYPE NOW' : phase === 'success' || phase === 'won' ? 'ACCESS GRANTED' : phase === 'failed' || phase === 'timeout' ? 'ACCESS DENIED' : 'READY TO DUMP'}</p>
          <div className={styles.codeChars} aria-label={showCode ? `Code: ${code.split('').join(' ')}` : `${answer.length} of ${CODE_LENGTH} characters entered`}>
            {Array.from({ length: CODE_LENGTH }, (_, index) => {
              const currentChar = visibleChars[index];
              const goodChar = (phase === 'input' || phase === 'success' || phase === 'won') && index < answer.length && index !== errorIndex;
              const badChar = index === errorIndex;
              const activeSlot = phase === 'input' && index === answer.length;
              return <span key={index} className={`${styles.codeChar} ${goodChar ? styles.codeCharCorrect : ''} ${badChar ? styles.codeCharError : ''} ${activeSlot ? styles.codeCharCurrent : ''}`} aria-hidden="true">
                {currentChar || (phase === 'input' ? '•' : '·')}
              </span>;
            })}
          </div>
          {phase === 'input' && <>
            <label htmlFor="alarm-code-answer" className="sr-only">Type the seven-character alarm code</label>
            <input
              ref={inputRef}
              id="alarm-code-answer"
              className={styles.proxyInput}
              type="text"
              value={answer}
              onChange={(event) => handleAnswer(event.target.value)}
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
              maxLength={CODE_LENGTH}
              inputMode="text"
              aria-label="Type the seven-character alarm code"
            />
          </>}
        </div>

        <p className={`${styles.message} ${phase === 'success' || phase === 'won' ? styles.messageSuccess : phase === 'failed' || phase === 'timeout' ? styles.messageError : ''}`} role="status" aria-live="polite">{message}</p>

        <div className={styles.progressSegments} aria-label={`Progress: ${completedRounds} of ${TOTAL_ROUNDS} rounds`}>
          {Array.from({ length: TOTAL_ROUNDS }, (_, index) => <span key={index} className={`${styles.segment} ${index < completedRounds ? styles.segmentDone : ''}`} />)}
        </div>

        <div className={styles.actions}>
          {phase === 'ready' && <button type="button" className={styles.actionButton} onClick={start}>START CODE DUMP</button>}
          {isFinished && <button type="button" className={styles.actionButton} onClick={start}>RESTART FROM ROUND 1</button>}
        </div>
        <p className={styles.note}>Letters and numbers · 3 rounds · 7 characters each · 2 seconds to memorize · 15 seconds to enter</p>
      </section>
    </ReferenceGameFrame>
  );
}
