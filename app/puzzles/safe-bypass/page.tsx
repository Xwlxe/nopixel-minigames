// شرح عربي للمبتدئ — تجاوز الخزنة: لعبة فك قفل/تجاوز خزنة تعتمد على قراءة حالة اللوحة وإدخالات اللاعب؛ التقدم مشروط بتحقيق محاذاة/شرط المرحلة قبل انتهاء المؤقت. هذه الصفحة تربط واجهة اللعبة ببيانات الصفحة ومكوّن معلوماتها؛ لا تدير عادةً منطق الجولة مباشرة.
import type { Metadata } from 'next';
import SafeBypass from './SafeBypass';
import PuzzleBackButton from '@/app/components/PuzzleBackButton';
import PuzzlePageWrapper from '@/app/puzzles/PuzzlePageWrapper';

export const metadata: Metadata = {
  title: { absolute: 'Safe — Bypass | NoPixel 4.0 Practice' },
  description: 'Train the six-round Safe Bypass quick-time challenge in your browser.',
  alternates: { canonical: 'https://nphacks.net/puzzles/safe-bypass' },
};

export default function Page() {
  return <PuzzlePageWrapper><PuzzleBackButton /><SafeBypass /></PuzzlePageWrapper>;
}
