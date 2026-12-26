// شرح عربي للمبتدئ — نمط التسجيل: تحدي تذكر نمط متتابع ثم إعادة إدخاله؛ تتقدم الجولة عند مطابقة الخطوة الحالية وتفشل عند إدخال غير مطابق أو انتهاء الوقت. مكوّن اللعبة/المنسق: يستقبل الإعدادات والمدخلات أو seed ونتائج الجولة، ويصل العرض بمحرك الحالة والمؤقت؛ راجع ثوابت المدة وعدد المراحل وممرات الفوز والخسارة هنا.
'use client';

import { useCallback, useEffect, useState } from 'react';
import ReferenceGameFrame from '@/app/puzzles/ReferenceGameFrame';
import styles from '@/app/puzzles/ReferenceGames.module.css';

const CELL_COUNT = 16;
const TOTAL_STAGES = 3;
// عدّل مدة الحفظ وأعداد الخلايا هنا. يبدأ النمط بأربع خلايا ويزداد واحدة بكل مرحلة.
const REVEAL_MS = 2000;
const STAGE_LENGTHS = [4, 5, 6];

type Phase = 'ready' | 'showing' | 'input' | 'advance' | 'won' | 'failed';

function makePattern(stage: number) {
  const allCells = Array.from({ length: CELL_COUNT }, (_, index) => index);
  for (let index = allCells.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(Math.random() * (index + 1));
    [allCells[index], allCells[swap]] = [allCells[swap], allCells[index]];
  }
  return allCells.slice(0, STAGE_LENGTHS[stage - 1] ?? STAGE_LENGTHS[STAGE_LENGTHS.length - 1]);
}

export default function RegisterPattern() {
  const [phase, setPhase] = useState<Phase>('ready');
  const [stage, setStage] = useState(1);
  const [pattern, setPattern] = useState<number[]>([]);
  const [selected, setSelected] = useState<number[]>([]);
  const [message, setMessage] = useState('Memorize the lit cells, then click the same cells.');

  const beginGame = useCallback(() => {
    setStage(1);
    setPattern(makePattern(1));
    setSelected([]);
    setPhase('showing');
    setMessage('Remember the squares…');
  }, []);

  useEffect(() => {
    if (phase !== 'showing') return;
    const timer = window.setTimeout(() => {
      setPhase('input');
      setMessage('Click the same squares. You may select them in any order.');
    }, REVEAL_MS);
    return () => window.clearTimeout(timer);
  }, [phase, stage, pattern]);

  useEffect(() => {
    if (phase !== 'advance') return;
    const timer = window.setTimeout(() => {
      const nextStage = stage + 1;
      setStage(nextStage);
      setPattern(makePattern(nextStage));
      setSelected([]);
      setPhase('showing');
      setMessage(`Stage ${nextStage} of ${TOTAL_STAGES} — remember the squares…`);
    }, 850);
    return () => window.clearTimeout(timer);
  }, [phase, stage]);

  const chooseCell = (index: number) => {
    if (phase !== 'input' || selected.includes(index)) return;
    const nextSelected = [...selected, index];
    setSelected(nextSelected);
    if (!pattern.includes(index)) {
      setPhase('failed');
      setMessage('Wrong square. Register failed — restart to try again.');
      return;
    }
    if (nextSelected.length === pattern.length) {
      if (stage >= TOTAL_STAGES) {
        setPhase('won');
        setMessage('All 3 stages complete. Register unlocked.');
      } else {
        setPhase('advance');
        setMessage(`Stage ${stage} complete. Loading the next pattern…`);
      }
    } else {
      setMessage(`Stage ${stage} of ${TOTAL_STAGES} — ${nextSelected.length} of ${pattern.length} selected.`);
    }
  };

  const phaseName = phase === 'ready' ? 'STANDBY'
    : phase === 'showing' ? 'REMEMBER'
      : phase === 'input' ? 'REPEAT'
        : phase === 'advance' || phase === 'won' ? 'REGISTERED' : 'FAILED';
  const isDone = phase === 'won';

  return (
    <ReferenceGameFrame title="Register — Pattern" subtitle="Memorize the lit cells, then select those same cells on the grid.">
      <section className={`${styles.panel} ${styles.patternPanel}`} aria-label="Register Pattern memory game">
        <div className={styles.topline}>
          <div><p className={styles.eyebrow}>MEMORY REGISTER</p><h2 className={styles.heading}>Pattern Recall</h2></div>
          <div className={styles.roundBadge} aria-label="Round 1 of 1"><span className={styles.roundLabel}>ROUND</span>1 / 1</div>
        </div>

        <div className={styles.statusBox}>
          <span className={styles.statusDot} aria-hidden="true" />
          <div><p className={styles.statusTitle}>{phaseName} · STAGE {stage} / {TOTAL_STAGES}</p><p className={styles.statusText}>{phase === 'ready' ? 'Study the pattern, then select every lit cell.' : phase === 'showing' ? 'Remember the orange squares…' : phase === 'input' ? `Click the same squares: ${selected.length} of ${pattern.length} selected.` : phase === 'advance' ? 'Correct. Preparing the next stage…' : phase === 'won' ? 'All three stages complete.' : 'Incorrect square. Start again to replay.'}</p></div>
        </div>

        <div className={styles.patternBoard} role="group" aria-label="4 by 4 pattern grid">
          {Array.from({ length: CELL_COUNT }, (_, index) => {
            const isLit = phase === 'showing' && pattern.includes(index);
            const isSelected = selected.includes(index);
            const revealAnswer = phase === 'failed' && pattern.includes(index);
            return <button
              key={index}
              type="button"
              className={`${styles.cell} ${phase === 'input' ? styles.cellClickable : ''} ${isLit || revealAnswer ? styles.cellLit : ''} ${isSelected && pattern.includes(index) ? styles.cellSelected : ''} ${isSelected && !pattern.includes(index) ? styles.cellWrong : ''}`}
              aria-label={`Row ${Math.floor(index / 4) + 1}, column ${(index % 4) + 1}${isLit ? ', lit' : isSelected ? ', selected' : ''}`}
              aria-pressed={isSelected}
              onClick={() => chooseCell(index)}
              disabled={phase !== 'input' || isSelected}
            ><span className={styles.cellNumber}>{String(index + 1).padStart(2, '0')}</span></button>;
          })}
        </div>

        <div className={styles.patternFooter}>
          <div className={styles.patternProgress}>
            <span className={styles.patternProgressLabel}>STAGE {stage} / {TOTAL_STAGES}</span>
            <span className={styles.patternProgressValue}>{phase === 'ready' ? '—' : `${Math.min(selected.filter((cell) => pattern.includes(cell)).length, pattern.length)} / ${pattern.length}`}</span>
            <span className={styles.stageBar} aria-label={`${stage - (isDone ? 0 : 1)} of ${TOTAL_STAGES} stages complete`}>
              {Array.from({ length: TOTAL_STAGES }, (_, index) => <span key={index} className={`${styles.stageSegment} ${index < (isDone ? TOTAL_STAGES : stage - 1) ? styles.stageSegmentDone : ''}`} />)}
            </span>
          </div>
          {(phase === 'ready' || phase === 'failed' || phase === 'won') && <button type="button" className={styles.actionButton} onClick={beginGame}>{phase === 'ready' ? 'START GAME' : 'PLAY AGAIN'}</button>}
          {(phase === 'showing' || phase === 'input' || phase === 'advance') && <button type="button" className={styles.secondaryButton} onClick={beginGame}>RESTART</button>}
        </div>
        <p className={`${styles.message} ${phase === 'won' ? styles.messageSuccess : phase === 'failed' ? styles.messageError : ''}`} role="status" aria-live="polite">{message}</p>
        <p className={styles.note}>3 stages · 4 × 4 grid · each stage adds one square · 2 seconds to memorize</p>
      </section>
    </ReferenceGameFrame>
  );
}
