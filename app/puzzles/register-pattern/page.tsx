// شرح عربي للمبتدئ — نمط التسجيل: تحدي تذكر نمط متتابع ثم إعادة إدخاله؛ تتقدم الجولة عند مطابقة الخطوة الحالية وتفشل عند إدخال غير مطابق أو انتهاء الوقت. هذه الصفحة تربط واجهة اللعبة ببيانات الصفحة ومكوّن معلوماتها؛ لا تدير عادةً منطق الجولة مباشرة.
import type { Metadata } from 'next';
import RegisterPattern from './RegisterPattern';
import PuzzleBackButton from '@/app/components/PuzzleBackButton';
import PuzzlePageWrapper from '@/app/puzzles/PuzzlePageWrapper';

export const metadata: Metadata = {
  title: { absolute: 'Register — Pattern | NoPixel 4.0 Practice' },
  description: 'Practice the Register Pattern memory game on a four-by-four grid across three stages.',
  alternates: { canonical: 'https://nphacks.net/puzzles/register-pattern' },
};

export default function Page() {
  return <PuzzlePageWrapper><PuzzleBackButton /><RegisterPattern /></PuzzlePageWrapper>;
}
