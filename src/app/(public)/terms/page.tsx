import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "شروط الاستخدام",
  description: "شروط استخدام منصة ربيع القلوب.",
};

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <h1 className="text-2xl font-extrabold text-ink sm:text-3xl">شروط الاستخدام</h1>
      <p className="mt-2 text-sm text-muted">آخر تحديث: ديسمبر 2026</p>
      <div className="mt-8 space-y-6 text-sm leading-8 text-ink/90">
        <section>
          <h2 className="text-lg font-bold text-brand-deep">استخدام المنصة</h2>
          <p>تهدف منصة ربيع القلوب إلى تقديم محتوى تعليمي إسلامي مرتبط بالقرآن الكريم. يمكنك تصفح المحتوى المنشور، ومشاهدة الفيديوهات، وإنشاء حساب شخصي لحفظ تقدمك في التعلم.</p>
        </section>
        <section>
          <h2 className="text-lg font-bold text-brand-deep">الحسابات</h2>
          <p>أنت مسؤول عن الحفاظ على سرية بيانات الدخول الخاصة بك، وعن أي نشاط يتم عبر حسابك. لا يجوز إنشاء حسابات باسم شخص آخر أو استخدام المنصة لأغراض مخالفة للنظام العام.</p>
        </section>
        <section>
          <h2 className="text-lg font-bold text-brand-deep">المحتوى التعليمي</h2>
          <p>المحتوى المنشور على المنصة مخصص للتعلم والاستفادة. يُعرض الفيديو عبر مشغّل مضمّن داخل المنصة، ولا يجوز إعادة نشره أو استخدامه تجارياً دون إذن مالكيه.</p>
        </section>
        <section>
          <h2 className="text-lg font-bold text-brand-deep">التوفر والتعديل</h2>
          <p>قد يتم تعديل المحتوى أو إزالته أو تحديث وظائف المنصة لتحسين الخدمة. تسعى المنصة إلى توفير تجربة مستقرة دون ضمان انقطاع كامل عن الخدمة.</p>
        </section>
      </div>
    </div>
  );
}
