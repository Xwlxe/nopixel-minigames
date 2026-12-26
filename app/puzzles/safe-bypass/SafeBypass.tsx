// شرح عربي للمبتدئ — تجاوز الخزنة: لعبة فك قفل/تجاوز خزنة تعتمد على قراءة حالة اللوحة وإدخالات اللاعب؛ التقدم مشروط بتحقيق محاذاة/شرط المرحلة قبل انتهاء المؤقت. مكوّن اللعبة/المنسق: يستقبل الإعدادات والمدخلات أو seed ونتائج الجولة، ويصل العرض بمحرك الحالة والمؤقت؛ راجع ثوابت المدة وعدد المراحل وممرات الفوز والخسارة هنا.
'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import ReferenceGameFrame from '@/app/puzzles/ReferenceGameFrame';
import styles from '@/app/puzzles/ReferenceGames.module.css';

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
// عدّل هاتين القيمتين لتغيير طول التحدي والمهلة لكل حرف. ستة أحرف متتابعة وثانيتان لكل جولة.
const TOTAL_ROUNDS = 6;
const ROUND_TIME_MS = 2000;

type Phase = 'ready' | 'playing' | 'won' | 'lost';

function randomLetter(previous?: string) {
  const choices = LETTERS.filter((letter) => letter !== previous);
  return choices[Math.floor(Math.random() * choices.length)];
}

export default function SafeBypass() {
  const [phase, setPhase] = useState<Phase>('ready');
  const [round, setRound] = useState(1);
  const [target, setTarget] = useState('');
  const [remaining, setRemaining] = useState(ROUND_TIME_MS);
  const [message, setMessage] = useState('Start the bypass, then press each matching letter before the ring closes.');
  const deadlineRef = useRef(0);
  const phaseRef = useRef<Phase>('ready');
  const roundRef = useRef(1);
  const targetRef = useRef('');

  const fail = useCallback((text: string) => {
    if (phaseRef.current !== 'playing') return;
    phaseRef.current = 'lost';
    setPhase('lost');
    setMessage(text);
  }, []);

  const start = useCallback(() => {
    const firstLetter = randomLetter();
    phaseRef.current = 'playing';
    roundRef.current = 1;
    targetRef.current = firstLetter;
    deadlineRef.current = Date.now() + ROUND_TIME_MS;
    setPhase('playing');
    setRound(1);
    setTarget(firstLetter);
    setRemaining(ROUND_TIME_MS);
    setMessage(`Round 1 of ${TOTAL_ROUNDS} — press the matching letter.`);
  }, []);

  const pressLetter = useCallback((letter: string) => {
    if (phaseRef.current !== 'playing') return;
    if (Date.now() >= deadlineRef.current) {
      fail('Time ran out. The bypass was interrupted.');
      return;
    }
    if (letter !== targetRef.current) {
      fail(`Wrong key — ${targetRef.current} was required. Bypass failed.`);
      return;
    }
    if (roundRef.current >= TOTAL_ROUNDS) {
      phaseRef.current = 'won';
      setPhase('won');
      setRemaining(0);
      setMessage(`All ${TOTAL_ROUNDS} keys matched. Bypass complete.`);
      return;
    }
    const nextRound = roundRef.current + 1;
    const nextLetter = randomLetter(targetRef.current);
    roundRef.current = nextRound;
    targetRef.current = nextLetter;
    deadlineRef.current = Date.now() + ROUND_TIME_MS;
    setRound(nextRound);
    setTarget(nextLetter);
    setRemaining(ROUND_TIME_MS);
    setMessage(`Good. Round ${nextRound} of ${TOTAL_ROUNDS} — keep going.`);
  }, [fail]);

  useEffect(() => {
    const tick = () => {
      if (phaseRef.current !== 'playing') return;
      const left = Math.max(0, deadlineRef.current - Date.now());
      setRemaining(left);
      if (left === 0) fail('Time ran out. The bypass was interrupted.');
    };
    const interval = window.setInterval(tick, 35);
    document.addEventListener('visibilitychange', tick);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener('visibilitychange', tick);
    };
  }, [fail]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (phaseRef.current !== 'playing' || event.repeat || event.altKey || event.ctrlKey || event.metaKey) return;
      const key = event.key.toUpperCase();
      if (LETTERS.includes(key)) {
        event.preventDefault();
        pressLetter(key);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [pressLetter]);

  const fraction = phase === 'playing' ? Math.max(0, remaining / ROUND_TIME_MS) : 1;
  const timeText = `${(remaining / 1000).toFixed(1)}s`;
  const completedRounds = phase === 'won' ? TOTAL_ROUNDS : Math.max(0, round - 1);

  return (
    <ReferenceGameFrame title="Safe — Bypass" subtitle="React fast. Enter the displayed key before the lock closes.">
      <section className={`${styles.panel} ${styles.bypassPanel}`} aria-label="Safe Bypass reaction game">
        <div className={styles.topline}>
          <p className={styles.eyebrow}>BYPASS PROTOCOL</p>
          <div className={styles.roundBadge} aria-label={`Round ${phase === 'won' ? TOTAL_ROUNDS : round} of ${TOTAL_ROUNDS}`}><span className={styles.roundLabel}>ROUND</span>{phase === 'won' ? TOTAL_ROUNDS : round} / {TOTAL_ROUNDS}</div>
        </div>

        <div className={styles.lockWrap} aria-live="off">
          <svg className={styles.ringSvg} viewBox="0 0 200 200" aria-hidden="true">
            <circle className={styles.ringTrack} cx="100" cy="100" r="88" />
            <circle className={styles.ringFill} cx="100" cy="100" r="88" pathLength="100" strokeDasharray="100" strokeDashoffset={100 - fraction * 100} />
          </svg>
          <div className={styles.lockCenter}>
            {phase === 'playing' ? <><span className={styles.pressLabel}>PRESS</span><span className={styles.largeKey} aria-label={`Press ${target}`}>{target}</span><span className={styles.lockClock}>{timeText}</span></> : <><span className={styles.lockSymbol} aria-hidden="true">{phase === 'won' ? '✓' : phase === 'lost' ? '×' : '⌁'}</span><span className={styles.pressLabel}>{phase === 'won' ? 'UNLOCKED' : phase === 'lost' ? 'LOCKED' : 'READY'}</span></>}
          </div>
        </div>

        <p className={`${styles.message} ${phase === 'won' ? styles.messageSuccess : phase === 'lost' ? styles.messageError : ''}`} role="status" aria-live="polite">
          {message}
        </p>

        {phase === 'playing' ? <div className={styles.keyGrid} aria-label="On-screen letter keys">
          {LETTERS.map((letter) => <button key={letter} className={`${styles.keyButton} ${letter === target ? styles.targetKey : ''}`} type="button" onClick={() => pressLetter(letter)} aria-label={`Press ${letter}`}>
            {letter}
          </button>)}
        </div> : <div className={styles.actions}><button type="button" className={styles.actionButton} onClick={start}>{phase === 'ready' ? 'START BYPASS' : 'TRY AGAIN'} →</button></div>}

        <div className={styles.progressSegments} aria-label={`Progress: ${completedRounds} of ${TOTAL_ROUNDS} keys`}>
          {Array.from({ length: TOTAL_ROUNDS }, (_, index) => <span key={index} className={`${styles.segment} ${index < completedRounds ? styles.segmentDone : ''}`} />)}
        </div>
        <p className={styles.hint}><span className={styles.hintKey}>A–Z</span> Use your keyboard or tap the letter buttons · {ROUND_TIME_MS / 1000} seconds per key · {TOTAL_ROUNDS} rounds</p>
      </section>
    </ReferenceGameFrame>
  );
}
