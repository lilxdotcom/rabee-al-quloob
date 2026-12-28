import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "سياسة الخصوصية",
  description: "سياسة الخصوصية لمنصة ربيع القلوب.",
};

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <h1 className="text-2xl font-extrabold text-ink sm:text-3xl">سياسة الخصوصية</h1>
      <p className="mt-2 text-sm text-muted">آخر تحديث: ديسمبر 2026</p>
      <div className="mt-8 space-y-6 text-sm leading-8 text-ink/90">
        <section>
          <h2 className="text-lg font-bold text-brand-deep">البيانات التي نجمعها</h2>
          <p>عند إنشاء حساب في منصة ربيع القلوب، نحفظ البريد الإلكتروني والاسم الذي تقدمه، إضافةً إلى بيانات تقدمك في المشاهدة (موضع التشغيل، مدة المحتوى، حالة الإكمال، ووقت آخر مشاهدة) والسلاسل التي تتابعها.</p>
        </section>
        <section>
          <h2 className="text-lg font-bold text-brand-deep">كيف نستخدم البيانات</h2>
          <p>تُستخدم هذه البيانات لتقديم تجربة تعليمية متصلة: تسجيل دخولك، حفظ تقدمك، إظهار المحتوى الذي شاهدته أو لم تكمله، وحساب نسبة تقدمك في السلاسل. لا نبيع بياناتك ولا نشاركها مع أطراف خارجية لأغراض إعلانية.</p>
        </section>
        <section>
          <h2 className="text-lg font-bold text-brand-deep">التخزين والحماية</h2>
          <p>تُخزّن البيانات في قاعدة بيانات Supabase مع تفعيل سياسات أمان على مستوى الصفوف (RLS) بحيث لا يستطيع المستخدم الاطلاع على بيانات تقدم المستخدمين الآخرين أو تعديلها. تُدار الجلسات عبر ملفات تعريف الارتباط الآمنة.</p>
        </section>
        <section>
          <h2 className="text-lg font-bold text-brand-deep">ملفات تعريف الارتباط والخدمات الخارجية</h2>
          <p>نستخدم ملفات تعريف الارتباط اللازمة لتسجيل الدخول والحفاظ على جلستك. عند مشاهدة المحتوى، يتم تحميل مشغّل فيديو من يوتيوب داخل الصفحة، وقد تطبق عليه سياسة الخصوصية الخاصة بـ Google/YouTube.</p>
        </section>
        <section>
          <h2 className="text-lg font-bold text-brand-deep">حقوقك</h2>
          <p>يمكنك تحديث اسمك من صفحة ملفك الشخصي، أو طلب حذف حسابك وبياناتك المرتبطة به عبر وسيلة التواصل المنشورة في أسفل المنصة إن كانت متاحة.</p>
        </section>
      </div>
    </div>
  );
}
