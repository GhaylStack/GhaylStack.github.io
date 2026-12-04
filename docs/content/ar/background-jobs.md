---
title: "المهام الخلفية والجدولة"
description: "أرسل الأعمال للخلفية وحافظ على سياق المؤسسة وافحص تنفيذها في Hangfire."
section: "shared"
order: 20
---

## متى تستخدم مهمة خلفية؟

استخدمها للعمل الذي يمكن أن يكتمل بعد استجابة HTTP، مثل تهيئة مؤسسة. أبقِ العملية متزامنة إذا كان المستخدم يحتاج نتيجتها الحقيقية قبل المتابعة. نجاح الإرسال إلى الطابور يعني قبول المهمة، ولا يعني اكتمال العمل.

تسجل غيل Hangfire من لبنة Jobs. توفر `IJobService` الإرسال والجدولة والحذف وإعادة الطرح. أما العمل الدوري فيستخدم `IRecurringJobManager` من Hangfire، وهو مسار مختلف عن الإرسال مرة واحدة.

## تتبّع مثالًا موجودًا

ترسل `TenantProvisioningService` الدالة `TenantProvisioningJob.RunAsync` بمعرّف المؤسسة ومعرّف ارتباط. يسمح معرّف المهمة الناتج بمقارنة الطلب بسجل التنفيذ. هذا نمط الاستدعاء الموجود داخل الخدمة:

```csharp
_jobService.Enqueue<TenantProvisioningJob>(
    job => job.RunAsync(tenant.Id, correlationId, CancellationToken.None));
```

عند إنشاء مهمة خاصة بك، سجّل نوعها في DI ومرر معرّفات قابلة للتسلسل، ثم اجلب البيانات الحالية وقت التنفيذ. لا تمرر كيان EF متتبعًا أو خدمة مرتبطة بعمر الطلب داخل التعبير؛ قد يبدأ التنفيذ بعد انتهاء نطاق الطلب أو بعد نشر نسخة جديدة.

## حافظ على المؤسسة والمستخدم

يلتقط `FshJobFilter` سياق المؤسسة والمستخدم عند إنشاء المهمة من طلب HTTP، ويعيد `FshJobActivator` ضبطه في نطاق DI قبل إنشاء كائن المهمة. بذلك تصل سياقات البيانات وخدمات المستخدم إلى السياق الصحيح.

لا تحصل المهام المنشأة خارج HTTP على هذه القيم تلقائيًا. يجب على الماسح الدوري تحديد المؤسسة صراحةً أو المرور على المؤسسات وفق نمط الوحدة الموجود. لا تعتمد على متغير عام لتخمين المؤسسة. اختبر أن مهمة المؤسسة الأولى لا تغيّر سجلات الثانية.

## تعرّف على إعداد العمال

يستخدم التسجيل الحالي خمسة عمال وطابوري `default` و`email`، ونبضة اتصال كل 30 ثانية وفحص جدولة كل 30 ثانية. هذه قيم داخل كود التسجيل، وليست خيارات بيئة موثقة هنا.

يتبع مخزن المهام `DatabaseOptions`. وتحدد `HangfireOptions` مسار لوحة المراقبة واسمها وكلمة مرورها. المسار الافتراضي `/jobs`. يرفض التحقق عند الإقلاع اسمًا أقصر من ثلاثة أحرف وكلمة مرور أقصر من اثني عشر. ضع الاعتمادات الفعلية في آلية أسرار النشر واضبط الوصول للوحة وفق دورها التشغيلي.

## التشخيص والتحقق

افحص هل المهمة في الانتظار أم التنفيذ أم نجحت أم فشلت. إذا بقيت في الطابور، تحقق من وجود عامل يستمع إلى اسم الطابور واتصاله بالمخزن. وإذا فشلت بعد ترقية، راجع توقيع الدالة المسلسل وتبعياتها قبل إعادة تشغيلها مرارًا.

اجعل الأثر الخارجي يتحمل الإعادة: لا ينبغي أن تتسبب محاولة ثانية في خصم مالي مكرر أو إنشاء موافقة إضافية. استخدم معرّف أعمال ثابتًا وافحص الحالة السابقة. استخدم [الأحداث](eventing.md) عندما يكون الربط بمعاملة ورسالة تكامل دائمة هو المطلوب.

تحقق من التنفيذ الصحيح، والفشل المقصود ثم الإعادة، وعزل المؤسسة، والعمل بعد انتهاء الطلب الذي بدأ المهمة. افحص البيانات أو الرسالة الناتجة، ولا تكتفِ بحالة النجاح في اللوحة.

## مراجع التنفيذ

- [Job abstraction](https://github.com/GhaylStack/ghaylstack/blob/0c3f240225453a945dd9dab3c43df26d3a7fab2f/src/BuildingBlocks/Jobs/Services/IJobService.cs)
- [Hangfire registration](https://github.com/GhaylStack/ghaylstack/blob/0c3f240225453a945dd9dab3c43df26d3a7fab2f/src/BuildingBlocks/Jobs/Extensions.cs)
- [Tenant context capture](https://github.com/GhaylStack/ghaylstack/blob/0c3f240225453a945dd9dab3c43df26d3a7fab2f/src/BuildingBlocks/Jobs/FshJobFilter.cs)
- [Job activation](https://github.com/GhaylStack/ghaylstack/blob/0c3f240225453a945dd9dab3c43df26d3a7fab2f/src/BuildingBlocks/Jobs/FshJobActivator.cs)
- [Provisioning enqueue example](https://github.com/GhaylStack/ghaylstack/blob/0c3f240225453a945dd9dab3c43df26d3a7fab2f/src/Modules/Multitenancy/Modules.Multitenancy/Provisioning/TenantProvisioningService.cs)
