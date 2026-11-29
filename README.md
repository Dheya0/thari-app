<div dir="rtl">

# ثَـري — THARI 🏛️

**نظام مالي هادئ وأنيق لإدارة الثروة الشخصية: محافظ متعددة، تدفقات نقدية، تسوية الديون، زكاة، وتقارير محاسبية احترافية — بمعمارية Local-First تحترم خصوصيتك بالكامل.**

<p>
  <img src="https://img.shields.io/badge/TypeScript-5.0-3178C6?logo=typescript&logoColor=white" alt="TypeScript">
  <img src="https://img.shields.io/badge/React-18.3-61DAFB?logo=react&logoColor=white" alt="React 18">
  <img src="https://img.shields.io/badge/Capacitor-8-119EFF?logo=capacitor&logoColor=white" alt="Capacitor 8">
  <img src="https://img.shields.io/badge/Vite-6-646CFF?logo=vite&logoColor=white" alt="Vite 6">
  <img src="https://img.shields.io/badge/License-MIT-green" alt="MIT License">
  <img src="https://img.shields.io/badge/Local--First-100%25%20Offline-D9B978" alt="Local-First">
</p>

---

## ✨ نظرة عامة

ثري تطبيق مالي شخصي عربي (RTL بالكامل) يعمل على **Android و iOS والويب (PWA)** ببنية واحدة عبر Capacitor. الفلسفة الأساسية: **بياناتك المالية تبقى على جهازك** — لا خوادم بعيدة، لا حسابات إلزامية، لا تتبع.

### المزايا الرئيسية

- 🏦 **محافظ متعددة وعملات متعددة** — أرصدة لحظية لكل محفظة مع مصفوفة عملات ومحوّل تقييم موحد.
- 📊 **لوحة تحكم تنفيذية** — مؤشرات مالية، Sankey للتدفقات النقدية، وتنبؤات تدفقات مستقبلية.
- 🧾 **دفتر أستاذ محاسبي** — قيود مدين/دائن، تسويات ديون، إيصالات QR، ومدفوعات دورية.
- 📈 **تقارير مؤسسية** — تقارير PDF/Excel/CSV بهوية موحدة وبصمة تحقق (Fingerprint).
- 🕌 **حاسبة زكاة** — حسابات شرعية للأصول والنصاب مع تتبع الالتزام.
- 🎯 **أهداف مالية وميزانيات** — تتبع إنجاز ومطابقة إنفاق فعلي مقابل مخطط.
- 🔐 **أمان متقدم** — تشفير AES-256-GCM (PBKDF2 ‏100k تكرار)، بصمة/وجه حيوي، وقفل تطبيق.
- 🌐 **ثلاث منصات من كود واحد** — Android و iOS و PWA عبر Capacitor 8.

---

## 🚀 التشغيل محلياً

**المتطلبات:** Node.js 22+ و npm

```bash
# 1. تثبيت الاعتماديات
npm install

# 2. تشغيل بيئة التطوير (خادم Vite + Express)
npm run dev

# 3. فتح التطبيق
# http://localhost:3000
```

### أوامر التطوير

| الأمر | الوظيفة |
|---|---|
| `npm run dev` | تشغيل بيئة التطوير (Vite + server.ts) |
| `npm run lint` | فحص TypeScript كامل (`tsc --noEmit`) |
| `npm test` | الاختبارات: رجعية + أمنية + Jest |
| `npm run build` | بناء إنتاج الويب + حزمة الخادم |
| `npm run build:android` | بناء ويب + مزامنة مشروع Android |
| `npm run build:ios` | بناء ويب + مزامنة مشروع iOS |
| `npm run cap:android` | فتح المشروع في Android Studio |
| `npm run cap:ios` | فتح المشروع في Xcode |

---

## 🏗️ البنية التقنية

```
├── App.tsx / index.tsx      # نقطة الدخول والتوجيه الرئيسي
├── components/              # مكوّنات React (لوحة، تقارير، نماذج، إشعارات)
├── services/                # منطق الأعمال (دفتر، أرصدة، تشفير، نسخ احتياطي، تقارير)
│   └── reports/             # توليد التقارير المالية (PDF/Excel/CSV/نصي)
├── utils/                   # أدوات مساعدة (تصدير، تنقية، توافق Excel عبر exceljs)
├── android/                 # مشروع Android الأصلي (Capacitor)
├── ios/                     # مشروع iOS الأصلي (Capacitor)
├── server.ts                # خادم Express للويب (Helmet + Rate-limit + CSP nonce)
├── scripts/                 # سكربتات اختبار (رجعي/أمني) وتجهيز النسخ
└── .github/workflows/       # بوابة CI: فحص + بناء + اختبارات + npm audit
```

### قرارات هندسية مهمة

- **Local-First**: كل البيانات في تخزين محلي مشفّر؛ الخادم يقدّم الويب فقط.
- **exceljs بدل xlsx**: مكتبة `xlsx 0.18.5` على npm مصابة بثغرات High/Critical (CVE-2023-30533، CVE-2024-22363)، لذا تم استبدالها بطبقة توافق على `exceljs` في `utils/excelCompat.ts` مع اختبار دخاني في `scripts/smoke_excel_compat.ts`.
- **R8/ProGuard مفعّل** في بناء Android الإنتاجي مع قواعد حفظ لجسر Capacitor (`android/app/proguard-rules.pro`).
- **التوقيع عبر متغيرات بيئة**: `KEYSTORE_PATH` / `KEYSTORE_PASSWORD` / `KEYSTORE_ALIAS` / `KEY_PASSWORD` (متوافقة مع أسماء Codemagic `CM_*`).
- **CSP بنون لكل طلب**: الخادم يولّد nonce لكل طلب ويربطه بالرأسية والوسوم؛ النشر الثابت يخدم HTML منظفاً بلا عناصر نائبة.

---

## 🤖 التكامل المستمر (CI)

كل دفعة إلى `main` تمر عبر [بوابة الأمن والجودة](.github/workflows/security.yml):

1. تثبيت صارم `npm ci`
2. فحص TypeScript (`npm run lint`)
3. بناء إنتاجي (`npm run build`)
4. الاختبارات الكاملة (`npm test`)
5. تدقيق أمني `npm audit --audit-level=high`

---

## 📦 النشر

تفاصيل النشر للأجهزة والبناء عبر Codemagic في [`release/RELEASE_MANIFEST.md`](release/RELEASE_MANIFEST.md) وقائمة فحص الأجهزة في [`docs/RELEASE_DEVICE_CHECKLIST.md`](docs/RELEASE_DEVICE_CHECKLIST.md).

> **ملاحظة النشر للمتاجر:** تطبيقات المالية تتطلب على Google Play و App Store سياسة خصوصية على رابط خارجي وتعبئة نموذج Data Safety قبل الرفع.

---

## 🤝 المساهمة

1. اعمل على فرع جديد (`feature/...` أو `fix/...`)
2. تأكد من نجاح `npm run lint` و `npm test` محلياً
3. افتح Pull Request — بوابة CI يجب أن تكون خضراء

## 📄 الرخصة

هذا المشروع مرخّص برخصة [MIT](LICENSE).

</div>
