---
title: "الإصدارات والترقية"
description: "حدد الإصدارات الموثقة وافهم أدلة التحقق وخطط لتحديث تثبيت قائم."
section: "reference"
order: 2
---

## الفرق بين المعاينة والإصدار المنشور

تعتمد معاينة 1.1.0 على [هذه المراجعة من المصدر](https://github.com/GhaylStack/ghaylstack/commit/e9641636f591ae10d983db847f6fe73fd10736d5). لتجربتها اتبع [خطوات تشغيل المصدر](quickstart.md). تضيف المعاينة الأمر `g run` لمشاريع Aspire، ويُستخدم رقمها حاليًا للحزم المبنية محليًا للاختبار.

الإصدار المنشور على [GitHub](https://github.com/GhaylStack/ghaylstack/releases/tag/v1.0.2) وعلى NuGet لكل من [الأداة](https://www.nuget.org/packages/GhaylStack.CLI/1.0.2) و[القالب](https://www.nuget.org/packages/GhaylStack.NET.StarterKit/1.0.2) هو **1.0.2**. استخدم أوامر التثبيت أدناه للحصول عليه. تبقى ملفات المشاريع المولّدة سابقًا كما هي عند تحديث الأداة.

## اعتماديات المعاينة

| المكوّن | إصدار المعاينة |
| --- | --- |
| .NET SDK | 11.0.101 (`latestPatch`) |
| EF Core | 11.0.1 |
| Aspire AppHost | 17.0.1 |

## افهم النطاق المستقر

يشمل الإصدار الخادم وAdmin وDashboard وقالب المشاريع. عميل الهاتف الاختياري تجريبي. استند قبول Android السابق إلى محاكي x86_64، ولا يثبت اختبار الإصدار الحالي على أجهزة فعلية.

تتضمن فحوص الإصدار اختبارات آلية للهاتف وتصدير حزم Android وiOS. تحتاج الأجهزة الفعلية ومحاكي iOS ووصول الإشعارات والتطبيق مغلق إلى تحقق مستقل. راجع [Android](mobile-android.md) و[iOS](mobile-ios.md) لمساري التجهيز المختلفين.

تحتاج طباعة PDF بيئة تسمح بـChromium المعزول. وخدمة الطباعة الخاصة خيار نشر تجريبي لم يتحقق على AWS. تؤثر هذه الحدود في قرار التثبيت نفسه، وينبغي مراجعتها مع متطلبات التشغيل.

## اقرأ النتيجة مع مراجعتها

في مراجعة المعاينة المرتبطة أعلاه، تحقّق [اختبار Linux](https://github.com/GhaylStack/ghaylstack/actions/runs/48620265409/job/149416287395) من استجابة الواجهتين وتسجيل الدخول بحسابات تجريبية عبر API واستعادة قاعدة بيانات مؤقتة وإيقاف التشغيل. ثبّت [اختبار Windows](https://github.com/GhaylStack/ghaylstack/actions/runs/48620265209/job/149416287159) حزمًا مبنية محليًا وجرّب توليد المشاريع. بنى كل اختبار حزمه الخاصة. عند تغيير بيئة التثبيت أعد [الاختبارات](testing.md) و[التحقق المستمر](ci.md).

## حدّث الأدوات بصورة مقصودة

```sh
g info
dotnet tool update --global GhaylStack.CLI --version 1.0.2
dotnet new install GhaylStack.NET.StarterKit@1.0.2
```

تفحص الأوامر الأدوات أو تختار الإصدارات الموثقة. أما `g update` فيطلب أحدث CLI وقالب متاحين وقت تنفيذه. لا تدمج أي من الطريقتين التغييرات في ملفات تطبيق مولد سابقًا أو في قاعدة بياناته.

للتطبيق القائم، قارن التغييرات المتعلقة به، واحتفظ بميزات عملك، وحدّث التبعيات كتغيير متناسق. أنشئ مشروعًا مؤقتًا جديدًا إذا احتجت فحص مخرجات القالب الجديدة.

## حدّث التثبيت مع خطة استعادة

سجل المراجعتين القديمة والجديدة والصور والإعدادات وتغييرات المخطط والإجراءات اليدوية. اختبر نسخة معزولة من بيانات تمثل الاستخدام. احتفظ بإعدادات سجل الصور والمنطقة وأسماء الصور في Terraform ما لم تقصد نقلها؛ ينبه سجل التغييرات إلى تعديل افتراضياتها.

اختبر النسخ والاستعادة، ونفّذ DbMigrator قبل API المطابقة، ثم تحقق من الدخول والصلاحيات والملفات والبريد والتقارير. احتفظ بنقطة رجوع واحسب أثر الكتابات التي حدثت بعد الانتقال. الرجوع إلى صورة سابقة لا يعكس ترحيل قاعدة البيانات تلقائيًا.

## المصادر

[سجل التغييرات](https://github.com/GhaylStack/ghaylstack/blob/e9641636f591ae10d983db847f6fe73fd10736d5/CHANGELOG.md)، و[خصائص الإصدار](https://github.com/GhaylStack/ghaylstack/blob/e9641636f591ae10d983db847f6fe73fd10736d5/src/Directory.Build.props)، و[حزمة القالب](https://github.com/GhaylStack/ghaylstack/blob/e9641636f591ae10d983db847f6fe73fd10736d5/templates/GhaylStack.NET.StarterKit.csproj)، و[حزمة CLI](https://github.com/GhaylStack/ghaylstack/blob/e9641636f591ae10d983db847f6fe73fd10736d5/src/Tools/CLI/GhaylStack.CLI.csproj)، و[نتائج التحقق المسجلة](https://github.com/GhaylStack/ghaylstack/blob/e9641636f591ae10d983db847f6fe73fd10736d5/README.md)، و[حدود الإصدار](https://github.com/GhaylStack/ghaylstack/blob/e9641636f591ae10d983db847f6fe73fd10736d5/KNOWN-LIMITATIONS.md).
