// شرح عربي للمبتدئ — تفريغ رمز الإنذار: تحدي قراءة/إدخال تسلسل الرمز؛ حالة الجولة تتقدم مع المدخلات الصحيحة وتفشل عند الخطأ أو انتهاء المهلة. هذه الصفحة تربط واجهة اللعبة ببيانات الصفحة ومكوّن معلوماتها؛ لا تدير عادةً منطق الجولة مباشرة.
import type { Metadata } from 'next';
import AlarmCodeDump from './AlarmCodeDump';
import PuzzleBackButton from '@/app/components/PuzzleBackButton';
import PuzzlePageWrapper from '@/app/puzzles/PuzzlePageWrapper';

export const metadata: Metadata = {
  title: { absolute: 'Alarm — Code Dump | NoPixel 4.0 Practice' },
  description: 'Practice memorizing and entering seven-character access codes across three rounds.',
  alternates: { canonical: 'https://nphacks.net/puzzles/alarm-code-dump' },
};

export default function Page() {
  return <PuzzlePageWrapper><PuzzleBackButton /><AlarmCodeDump /></PuzzlePageWrapper>;
}
