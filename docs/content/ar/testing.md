---
title: "تشغيل الاختبارات وتوسعتها"
description: "اختر طبقة الاختبار المناسبة وميّز بين اختبارات الواجهة بمحاكاة API وتجربة التطبيق الفعلية."
section: "testing"
order: 10
---

## اختر اختبارًا يثبت موضع الخطر

تفصل غيل قواعد المعمارية واختبارات الوحدات وتكامل قاعدة البيانات واختبارات المتصفح. استخدم أصغر طبقة تثبت السلوك المعدل، ثم اختبر حد التكامل الذي تأثر. لا تعوّض إعادة مجموعة كبيرة غير مرتبطة غياب اختبار صلاحية أو ترحيل.

| المجموعة | ما تثبته | المتطلب الأساسي |
| --- | --- | --- |
| `Architecture.Tests` | الاعتمادات والعقود وقواعد البنية | حزمة .NET المطابقة |
| اختبارات الوحدات والإطار | المجال والتحقق والخدمات | SDK، وChromium لبعض اختبارات PDF |
| `Integration.Tests` | API والحفظ والمؤسسة والصلاحية | Docker وخدمات الاختبار |
| `Integration.Middleware.Tests` | الوسائط في مضيف مستقل قريب من الإنتاج | متطلبات التكامل |
| Playwright للواجهتين | رحلات المتصفح مع محاكاة مسارات API | Node وChromium |

## فحوصات الخادم المحددة

من جذر المستودع ابدأ بالمعمارية والوحدة المتأثرة:

```sh
dotnet test src/Tests/Architecture.Tests -c Release
dotnet test src/Tests/Catalog.Tests -c Release
```

تستخدم Fixture التكامل `WebApplicationFactory` وTestcontainers ومنها PostgreSQL وRustFS. شغّل Docker أولًا:

```sh
dotnet test src/Tests/Integration.Tests -c Release --filter FullyQualifiedName~Catalog
dotnet test src/Tests/Integration.Middleware.Tests -c Release
```

تقرأ Fixture الرئيسية `GN_TEST_POSTGRES_IMAGE` لفحص صورة قاعدة معينة، وإلا تستخدم القيمة الافتراضية المثبتة في المصدر. اعزل تجربة صورة جديدة عن بيانات التطوير الموجودة.

للفحص الكامل نفّذ `dotnet test src/GhaylStack.slnx -c Release` بعد تجهيز التبعيات. تتطلب حالات PDF المتصفح المطابق للبناء كما يوضح [دليل PDF](pdf.md). غياب حاوية أو متصفح سبب بيئي يجب تشخيصه، ولا يبرر إسقاط الاختبار بصمت.

## افحص واجهتَي الويب

لكل عميل ملف قفل وبناء وLint ومجموعة متصفح مستقلة:

```sh
npm ci --prefix clients/admin
npm ci --prefix clients/dashboard
npm --prefix clients/admin run lint
npm --prefix clients/admin run build
npm --prefix clients/dashboard run lint
npm --prefix clients/dashboard run build
npm exec --prefix clients/admin -- playwright install chromium
npm --prefix clients/admin run test:e2e
npm --prefix clients/dashboard run test:e2e
```

تشغّل إعدادات Playwright خادم Vite وتحاكي مسارات API. تثبت هذه الاختبارات سلوك العميل بصورة قابلة للتكرار، ولا تثبت قبول الخادم الحقيقي للطلب نفسه. افحص الدخول والرحلة المتأثرة على API يعمل فعليًا عندما تغير التكامل.

## أضف حالة تكشف الخلل

في الكتابة، افحص الاستجابة ثم اقرأ النتيجة المخزنة. أضف مدخلًا غير صالح وصلاحية ناقصة ومؤسسة أخرى والنطاق التنظيمي عند الحاجة. وفي معاملة Outbox، افتعل تراجعًا وافحص حالة سجل الأعمال والرسالة. وفي الترجمة، تحقق من النص العربي المرئي والاتجاه، لا من وجود ملف ترجمة فقط.

أعد استخدام Fixture ومساعدات المصادقة. أنشئ أسماء فريدة ونظّف سجلات المؤسسات المؤقتة، خصوصًا الاتصالات غير الصالحة التي تنشئها عمدًا. قد تتسبب البيانات المشتركة المعتمدة على ترتيب التنفيذ في فشل اختبار آخر لاحقًا.

## دوّن الدليل بدقة

سجل معرّف Git والأمر والبيئة والنتيجة والحالات الفاشلة أو المتجاوزة. افصل تغطية الخادم عن الويب والأجهزة. العدد التاريخي المنشور يخص تشغيله المسجل، ولا يثبت نسخة مختلفة.

يوضح [دليل CI](ci.md) البوابات والمخرجات. عند الفشل أصلح السبب وكرر الفحوصات المتأثرة، ولا تعتبر نجاح البناء دليلًا على اجتياز الاختبارات كلها.

## مراجع التنفيذ

- [Architecture guidance](https://github.com/GhaylStack/ghaylstack/blob/f9c552ffd44e75c12d00747af4a31c101bb4f512/src/Tests/README.md)
- [Integration factory](https://github.com/GhaylStack/ghaylstack/blob/f9c552ffd44e75c12d00747af4a31c101bb4f512/src/Tests/Integration.Tests/Infrastructure/FshWebApplicationFactory.cs)
- [Catalog integration example](https://github.com/GhaylStack/ghaylstack/blob/f9c552ffd44e75c12d00747af4a31c101bb4f512/src/Tests/Integration.Tests/Tests/Catalog/BrandsEndpointTests.cs)
- [Outbox atomicity checks](https://github.com/GhaylStack/ghaylstack/blob/f9c552ffd44e75c12d00747af4a31c101bb4f512/src/Tests/Integration.Tests/Tests/Eventing/OutboxAtomicityTests.cs)
- [Backend test workflow](https://github.com/GhaylStack/ghaylstack/blob/f9c552ffd44e75c12d00747af4a31c101bb4f512/.github/workflows/backend.yml)
- [Frontend test workflow](https://github.com/GhaylStack/ghaylstack/blob/f9c552ffd44e75c12d00747af4a31c101bb4f512/.github/workflows/frontend.yml)
