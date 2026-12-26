// شرح عربي للمبتدئ — تردد الخزنة: تحدي ضبط/تمييز التردد؛ مدخلات اللاعب تغيّر الحالة أو الاختيار، والفوز بتحقيق التردد المطلوب قبل نفاد الوقت. هذه الصفحة تربط واجهة اللعبة ببيانات الصفحة ومكوّن معلوماتها؛ لا تدير عادةً منطق الجولة مباشرة.
import type { Metadata } from 'next';
import SafeFrequency from './SafeFrequency';
import PuzzleBackButton from '@/app/components/PuzzleBackButton';
import PuzzlePageWrapper from '@/app/puzzles/PuzzlePageWrapper';

export const metadata: Metadata = {
  title: { absolute: 'Safe — Frequency | NoPixel 4.0 Practice' },
  description: 'Practice the Safe Frequency signal-matching minigame with keyboard controls and two rounds.',
  alternates: { canonical: 'https://nphacks.net/puzzles/safe-frequency' },
};

export default function Page() {
  return <PuzzlePageWrapper><PuzzleBackButton /><SafeFrequency /></PuzzlePageWrapper>;
}
