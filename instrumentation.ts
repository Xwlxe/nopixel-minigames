// نقطة تهيئة Next.js التي تحمل إعداد مراقبة Sentry المطابق لبيئة التشغيل: Node على الخادم أو Edge للحافة.
// الفصل حسب بيئة التشغيل يمنع تحميل تهيئة غير مناسبة؛ لا يغير دورة الطلب ولا يعرض أسرارًا.
// Loads the Sentry server/edge init for the matching runtime. Requires
// experimental.instrumentationHook in next.config.mjs on Next 14.
export async function register() {
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    await import('./sentry.server.config');
  }
  if (process.env.NEXT_RUNTIME === 'edge') {
    await import('./sentry.edge.config');
  }
}
