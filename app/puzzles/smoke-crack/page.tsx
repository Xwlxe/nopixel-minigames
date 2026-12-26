// شرح عربي للمبتدئ — كسر الدخان: لعبة حل قصيرة تعتمد على قراءة الحالة وإرسال الاختيارات المطلوبة؛ راجع مكوّن اللعبة لتفاصيل الانتقال بين الحالات وشرط الفوز/الخسارة. هذه الصفحة تربط واجهة اللعبة ببيانات الصفحة ومكوّن معلوماتها؛ لا تدير عادةً منطق الجولة مباشرة.
import type { Metadata, Viewport } from 'next';
import SmokeCrack from '@/app/puzzles/smoke-crack/SmokeCrack';
import PuzzleBackButton from '@/app/components/PuzzleBackButton';
import PuzzlePageWrapper from '@/app/puzzles/PuzzlePageWrapper';
import JsonLd from '@/app/components/JsonLd';
import { breadcrumbList } from '@/lib/structuredData';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: 'cover',
};

export const metadata: Metadata = {
  title: { absolute: 'SmokeCrack Minigame – NoPixel 4.0 & FiveM Practice' },
  description:
    'Practice the SmokeCrack timed alphanumeric sequence challenge in your browser. Choose a target profile, type the sequence accurately, and beat the countdown.',
  keywords: [
    'SmokeCrack minigame',
    'NoPixel SmokeCrack practice',
    'GTA RP sequence typing game',
    'FiveM hacking practice',
    'NoPixel 4.0 minigame',
  ],
  openGraph: {
    title: 'SmokeCrack Minigame - NoPixel 4.0 Practice',
    description:
      'Practice the timed SmokeCrack sequence challenge with three difficulty profiles. Free browser trainer.',
    url: 'https://nphacks.net/puzzles/smoke-crack',
  },
  alternates: {
    canonical: 'https://nphacks.net/puzzles/smoke-crack',
  },
};

export default function Page() {
  return (
    <>
      <JsonLd
        data={breadcrumbList([
          { name: 'Home', path: '/' },
          { name: 'SmokeCrack Minigame', path: '/puzzles/smoke-crack' },
        ])}
      />
      <PuzzlePageWrapper>
        <PuzzleBackButton />
        <SmokeCrack />
      </PuzzlePageWrapper>
    </>
  );
}
