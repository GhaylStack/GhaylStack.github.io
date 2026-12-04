---
title: "إضافة صفحة إلى لوحة المستخدم"
description: "اربط صفحة React بالمسار والترجمة والتنقل والصلاحيات واستعلامات API، بالاستناد إلى شاشة التذاكر الموجودة."
section: "guides"
order: 40
---

## ابدأ بعقد ميزة موجودة

استخدم شاشة التذاكر في لوحة المستخدم نموذجًا متكاملًا لاتفاقيات المشروع. ملف الصفحة هو `src/pages/tickets/tickets.tsx`، وعميل البيانات المعرّف بالأنواع هو `src/api/tickets.ts`، ومسار القائمة هو `GET /api/v1/tickets`. جميع المسارات المحلية في هذا الدليل تبدأ من `clients/dashboard`.

للميزة الجديدة حدد عقد الخادم وصلاحيتها قبل بناء الشاشة. إذا لم توجد واجهة برمجية لها، نفّذها أولًا عبر [إضافة ميزة](add-feature.md). أعد استخدام دالة عميل البيانات المناسبة بدل كتابة عنوان مفترض داخل المكوّن.

## أنشئ المكوّن واستعلام البيانات

تصدّر الصفحات مكوّنًا مسمّى مثل `TicketsPage`. تستخدم شاشة التذاكر `useTranslation("tickets")` وReact Query ومكوّنات العنوان والتحميل والنتائج الفارغة والتنقل بين الصفحات من `@/components/list`.

يستخدم المثال المختصر التالي عقد `searchTickets` الموجود. ضعه داخل مكوّن، وعرّف `pageNumber` ضمن حالته، واستورد الدوال المستخدمة:

```tsx
const query = useQuery({
  queryKey: ["tickets", "list", { pageNumber }],
  queryFn: () => searchTickets({
    pageNumber,
    pageSize: 20,
    sortBy: "createdAtUtc",
    sortDir: "desc",
  }),
});
```

أدرج كل مرشح مؤثر في مفتاح الاستعلام. تؤخر الشاشة الكاملة البحث قليلًا بعد الكتابة، وتعيد الترقيم إلى الصفحة الأولى عند تغيير المرشحات، وتبقي النتائج السابقة أثناء التنقل. كما تبطل نتائج `["tickets"]` بعد الإنشاء الناجح. اتبع النمط نفسه في عمليات الكتابة، وخصص عرضًا لحالات التحميل والفراغ والنجاح والخطأ. استخدم `apiFetch` عبر ملف API للحفاظ على اتساق الطلبات.

## سجّل المسار ومساحة الترجمة

يستخدم `src/routes.tsx` الدالة `lazyNamed` لتحميل مكوّن الصفحة وكتالوجات ترجمتها معًا. تسجيل التذاكر الموجود هو:

```tsx
const TicketsPage = lazyNamed(
  () => import("@/pages/tickets/tickets"),
  "TicketsPage",
  ["tickets"],
);
```

ويظهر المسار داخل `ProtectedRoute` ثم `AppShell`:

```tsx
{ path: "tickets", element: withSuspense(<TicketsPage />) }
```

بدّل اسم المكوّن والاستيراد والمسار بما يخص صفحتك؛ لا تضف تسجيلًا مكررًا للتذاكر. أدرج أيضًا مساحات الترجمة التي تحتاجها المكوّنات الفرعية. يوضح تسجيل تفاصيل المنتجات، الذي يستخدم `["catalog", "files"]`، هذه العلاقة.

## أضف النصوص المترجمة

لمساحة ترجمة جديدة أنشئ ملفين متناظرين في `src/locales/en-US/<namespace>.json` و`src/locales/ar-OM/<namespace>.json`. أضف استيراد الملف الإنجليزي إلى `lazyCatalogs` في `src/i18n.ts`، ثم أدرج الاسم في `lazyNamed`. تكتشف الحزمة العربية ملفات JSON من خلال `src/locales/ar-OM.ts`.

ضع عناوين التنقل في كتالوج `common`؛ إذ يظهر هيكل التطبيق قبل تحميل كتالوجات الصفحات. ترجم الحقول والتحميل والنتائج الفارغة والأخطاء ورسائل نجاح الإجراءات، ولا تكتفِ بالعنوان. قد يرجع النص العربي المفقود إلى الإنجليزية؛ هذه معالجة للنقص وليست اكتمالًا لتعريب الشاشة. راجع [التعريب](localization.md) للاتجاه وتبديل اللغة.

## اربط التنقل بالصلاحيات

أضف بيانات الرابط في `src/components/layout/nav-data.ts`. يشترك تنقل سطح المكتب والتنقل الضيق في هذه البيانات؛ لا تنشئ رابطًا يدويًا ثانيًا في الشريط الجانبي. يوضح مدخل التذاكر شكل البيانات:

```tsx
{
  to: "/tickets",
  labelKey: "nav.tickets",
  icon: Ticket,
  perm: "Permissions.Tickets.View",
}
```

استخدم الصلاحية الفعلية التي يفرضها مسار الخادم. إخفاء الرابط يحسن الواجهة، بينما يضبط الخادم الوصول إلى البيانات. يستعيد `ProtectedRoute` الجلسة ويتحقق من تسجيل الدخول، لكنه لا يفرض صلاحية كل ميزة. انتظر اكتمال تحميل الصلاحيات قبل الاستعلامات والإجراءات المعتمدة عليها، وعالج فتح الرابط مباشرة أيضًا. التفاصيل في [التفويض والصلاحيات](authorization.md).

## تحقق من رحلة الاستخدام كاملة

شغّل `npm run build` و`npm run lint`؛ يتضمن البناء فحص TypeScript. تحقق من فتح الرابط مباشرة وإعادة التحميل، واللغتين، والتنقل على الشاشة الضيقة، ورفض الوصول، والنتائج الفارغة، وخطأ API. غيّر مرشحًا وتأكد من تغير الطلب ومفتاح الاستعلام معًا. وبعد نجاح الكتابة تحقق من تحديث القائمة المتأثرة.

استخدم إعداد `npm run test:e2e` الموجود لاختبارات السلوك المهمة. ظهور الصفحة وحده لا يغني عن التحقق من صلاحية API ورسالة الخطأ المترجمة. افحص استجابة الشبكة ورمز الخطأ الثابت عند تشخيص رفض الوصول؛ لا تبنِ الشروط على نص خطأ يتغير بتغير اللغة.

## مراجع التنفيذ

- [صفحة التذاكر الموجودة](https://github.com/GhaylStack/ghaylstack/blob/0c3f240225453a945dd9dab3c43df26d3a7fab2f/clients/dashboard/src/pages/tickets/tickets.tsx)
- [عميل API للتذاكر](https://github.com/GhaylStack/ghaylstack/blob/0c3f240225453a945dd9dab3c43df26d3a7fab2f/clients/dashboard/src/api/tickets.ts)
- [المسارات والتحميل المؤجل والترجمة](https://github.com/GhaylStack/ghaylstack/blob/0c3f240225453a945dd9dab3c43df26d3a7fab2f/clients/dashboard/src/routes.tsx)
- [تسجيل كتالوجات الترجمة وتحميلها](https://github.com/GhaylStack/ghaylstack/blob/0c3f240225453a945dd9dab3c43df26d3a7fab2f/clients/dashboard/src/i18n.ts)
- [بيانات التنقل ومرشحات الصلاحيات](https://github.com/GhaylStack/ghaylstack/blob/0c3f240225453a945dd9dab3c43df26d3a7fab2f/clients/dashboard/src/components/layout/nav-data.ts)
- [حماية المسار بتسجيل الدخول](https://github.com/GhaylStack/ghaylstack/blob/0c3f240225453a945dd9dab3c43df26d3a7fab2f/clients/dashboard/src/auth/protected-route.tsx)
- [عقد أخطاء API](https://github.com/GhaylStack/ghaylstack/blob/0c3f240225453a945dd9dab3c43df26d3a7fab2f/clients/dashboard/src/lib/api-client.ts)
- [أوامر البناء والفحص واختبارات المتصفح](https://github.com/GhaylStack/ghaylstack/blob/0c3f240225453a945dd9dab3c43df26d3a7fab2f/clients/dashboard/package.json)
