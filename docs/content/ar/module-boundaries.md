---
title: "حدود الوحدات والعقود"
description: "نظّم الاعتماد بين الوحدات واستخدم فحوصات المعمارية عند توسيع المنصة."
section: "architecture"
order: 20
---

## افصل العقد العام عن التنفيذ

تتكوّن الوحدة عادةً من `Modules.<Name>.Contracts` و`Modules.<Name>`. يضم الأول الأوامر والاستعلامات وDTOs وواجهات الخدمات وأسماء الصلاحيات التي يجوز للآخرين استخدامها. ويضم الثاني المعالجات والكيانات وإعدادات البيانات وتسجيل مسارات API.

توضح Catalog هذا الفصل: يعتمد مشروع عقودها على تجريدات Mediator والعقود المشتركة. ويعتمد التنفيذ على التخزين والويب وعقوده وعقود Files. تستخدم صلاحيات صور المنتجات الواجهة `IFileAccessPolicy` من عقود الملفات، دون الاعتماد على سياق بيانات Files الداخلي.

## أين تضع الاعتماد؟

| الحاجة | الاعتماد المناسب | تجنّب |
| --- | --- | --- |
| طلب عملية أو بيانات من وحدة أخرى | عقد منشور تملكه الوحدة | استدعاء معالجها الداخلي مباشرةً |
| الاستجابة لحدث أعمال | عقد الحدث ومعالج التكامل | قراءة جدول خاص بالوحدة الأخرى |
| حفظ كيانات الوحدة | سياق البيانات الخاص بها | إضافة كيانات لا تخص الهوية إلى Identity |
| إعادة استخدام قدرة مشتركة | لبنة الإطار المناسبة | تكرار البريد أو التخزين المؤقت أو تحديد المؤسسة |
| تجميع التطبيق | نوع تسجيل الوحدة داخل المضيف | اتخاذ قرارات الأعمال في `Program.cs` |

العقد المشترك وعد للمستهلكين. عند تغيير حقل في DTO أو أمر، راجع الواجهتين والوحدات التي تستخدمه. وينطبق ذلك على الحدث؛ قد تبقى رسائل قديمة في الطابور بعد نشر نسخة جديدة.

## اجمع أجزاء الميزة معًا

توجد الميزات داخل `Features/v1/<Area>/<Operation>`. يجمع مجلد إنشاء علامة تجارية في Catalog ملفات Endpoint وValidator وHandler، ويبقى الأمر داخل Contracts. افتح هذه الملفات معًا لتفهم العملية كاملة بدل البحث عن سلوكها في خدمات عامة متباعدة.

تضبط كيانات المجال قواعد الأعمال، وتقدم أدوات التحقق أخطاء واضحة للمدخلات، ويحدد Endpoint سلوك HTTP. وصول الطلب أولًا إلى Endpoint لا يجعله الموضع المناسب لكل قاعدة عمل.

## سجّل الوحدة بوضوح

تكشف `IModule` الدالتين `ConfigureServices` و`MapEndpoints`، إضافةً إلى `ConfigureMiddleware` الاختيارية. وتحدد السمة `FshModule` على مستوى التجميع نوع الوحدة وترتيبها. هذه أسماء موجودة في الكود الحالي ويجب استخدام الأنواع الفعلية عند التوسعة.

يمرر المضيف قائمة تجميعات صريحة إلى `AddModules`. يقرأ المحمّل سمات التسجيل، ويسجل Validators، ثم ينفذ إعداد الخدمات بحسب الترتيب. تأتي مطابقة المسارات لاحقًا. لذلك قد ينجح البناء مع بقاء ميزة غير قابلة للوصول إن غابت نقطة التسجيل.

## اجعل فحص المعمارية جزءًا من المراجعة

شغّل الاختبارات المحددة بعد إضافة مراجع المشاريع:

```sh
dotnet test src/Tests/Architecture.Tests -c Release
```

راجع `ModuleArchitectureTests` و`ContractsPurityTests` و`BuildingBlocksIndependenceTests` و`CircularReferenceTests` عند الفشل. أصلح الاعتماد بدل تجاوز القاعدة لمجرد تسهيل البناء. توجد أيضًا فحوصات للتسمية والمسارات وعزل المؤسسات؛ تحدد رسالة الفشل الشرط المعني.

اسأل في المراجعة: هل يمكن فهم الميزة من عقدها ووحدتها؟ هل يستطيع المستهلك استخدامها دون الارتباط بالتنفيذ الداخلي؟ وهل تبقى بياناتها ضمن المؤسسة الصحيحة؟ يكمّل دليل [إضافة وحدة](add-module.md) خطوات التسجيل والترحيل والتحقق.

## مراجع التنفيذ

- [Module contract](https://github.com/GhaylStack/ghaylstack/blob/f46ca14700a1e87a8edc99824a01825b878041b1/src/BuildingBlocks/Web/Modules/IModule.cs)
- [Module discovery](https://github.com/GhaylStack/ghaylstack/blob/f46ca14700a1e87a8edc99824a01825b878041b1/src/BuildingBlocks/Web/Modules/ModuleLoader.cs)
- [Catalog project references](https://github.com/GhaylStack/ghaylstack/blob/f46ca14700a1e87a8edc99824a01825b878041b1/src/Modules/Catalog/Modules.Catalog/Modules.Catalog.csproj)
- [Contracts purity tests](https://github.com/GhaylStack/ghaylstack/blob/f46ca14700a1e87a8edc99824a01825b878041b1/src/Tests/Architecture.Tests/ContractsPurityTests.cs)
- [Dependency rules](https://github.com/GhaylStack/ghaylstack/blob/f46ca14700a1e87a8edc99824a01825b878041b1/src/Tests/Architecture.Tests/ModuleArchitectureTests.cs)
