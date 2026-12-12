---
title: "إضافة وحدة أعمال"
description: "اربط العقود والتخزين وتسجيل المضيف والترحيلات حتى تعمل الوحدة من البداية إلى النهاية."
section: "guides"
order: 20
---

## حدد حدًا حقيقيًا للوحدة

أنشئ وحدة عندما تكون للقدرة قواعدها وبياناتها ودورة حياتها. وأضف ميزة داخل وحدة موجودة عندما تملك هي البيانات أصلًا. استخدم Catalog مرجعًا؛ فهي تضم العقود والكيانات والسياق والمهيئ والصلاحيات والمسارات واختبارات التكامل.

لو أردت قدرة افتراضية لإدارة الأصول Assets، فحدد ما تملكه وما تأخذه عبر عقود Identity وOrganizations وFiles. الأسماء التالية تخص وحدة جديدة ستنشئها؛ لا تعني أن غيل تتضمن وحدة Assets جاهزة.

## أنشئ المشروعين والمراجع

أنشئ `src/Modules/Assets/Modules.Assets.Contracts` و`src/Modules/Assets/Modules.Assets`. اتبع ملفات المشاريع الموجودة لضبط الإطار والحزم مركزيًا. اضبط أسماء التجميعات وRootNamespace على نمط `GhaylStack.Modules.Assets` مع لاحقة `.Contracts` للعقود.

أضف المشروعين إلى `src/GhaylStack.slnx`. تعتمد العقود على التجريدات المشتركة وتجريدات Mediator المطلوبة، ويعتمد التنفيذ على عقوده واللبنات التي يستخدمها. عند الحاجة لوحدة أخرى ارجع إلى Contracts الخاصة بها، ولا تختصر الطريق بالاعتماد على تنفيذها.

أضف مرجع التنفيذ إلى API وDbMigrator ومشاريع الاختبار المناسبة. وإذا كانت الوحدة تحفظ بيانات، أضف المرجع إلى `GhaylStack.Migrations.PostgreSQL` حتى ترى الترحيلات سياقها. تكتشف اختبارات المعمارية تجميعات `GhaylStack.Modules.*` الموجودة في مخرجاتها، لذلك أضف مرجع الوحدة إليها أيضًا.

## نفذ عملية واحدة قابلة للاستخدام

ابدأ بعقد وValidator وسلوك كيان ومعالج ومسار بإصدار قبل بناء عدد كبير من الشاشات. اتبع [إضافة ميزة](add-feature.md). أنشئ سياقًا يرث `BaseDbContext` وطبّق إعدادات الكيانات قبل بناء النموذج الأساسي، وسجل `IDbInitializer` للترحيل والتهيئة المقصودة.

ينفذ نوع تسجيل الوحدة `IModule` وتحمل التجميعة سمة تسجيل الوحدة بترتيب مختار بوضوح. تسجل `ConfigureServices` الصلاحيات والسياق والمهيئ والخدمات وفحص الصحة ومعالجات الأحداث المطلوبة. وتنشئ `MapEndpoints` مجموعة المسارات ذات الإصدار وتربط كل عملية. لا تضف Middleware خاصًا إلا لحاجة فعلية.

## حدّث موضعي تجميع التطبيق

| الموضع | التسجيل المطلوب |
| --- | --- |
| `Program.cs` الخاص بـAPI | إضافة التجميع إلى `moduleAssemblies` وعلامتي العقود والتنفيذ إلى Mediator |
| `Program.cs` الخاص بالمهاجر | إضافة الوحدة إلى قائمة الوحدات وتركيب Mediator لديه |
| نوع تسجيل الوحدة | تسجيل الخدمات وربط المسار الجديد |
| مشروع الترحيلات | مرجع التنفيذ وترحيلات السياق |
| مشروع اختبارات المعمارية | مرجع الوحدة حتى يشملها الاكتشاف |

مرجع المشروع وحده لا يكفي. قد يؤدي غياب تسجيل API إلى 404، وغياب Mediator إلى فشل إرسال الأمر، وغياب تسجيل المهاجر إلى بقاء الجداول مفقودة رغم نجاح ترحيلات الوحدات الأخرى.

أبقِ تسجيل Outbox المشترك في المضيف. سجّل مستهلكي أحداث وحدتك ولا تنشئ مالكًا ثانيًا للبنية المشتركة.

## أنشئ الترحيل وراجعه

اتبع [الترحيلات](migrations.md) بالسياق الجديد ومشروع PostgreSQL الموجود. راجع المخطط وأعمدة المؤسسة والمفاتيح والفهارس والعلاقات. طبق الترحيل على قاعدة تطوير جديدة وعلى قاعدة تمثل الترقية.

اجعل التهيئة مقصودة. لا يضيف مهيئ Catalog عينات تلقائية لكل مؤسسة؛ توجد بيانات العرض في مسار آخر. لا تملأ مؤسسات الإنتاج بأمثلة الدليل عبر كود إقلاع غير مشروط.

## اختبر الوحدة كمستهلك لها

ابنِ الحل وشغّل اختبارات المعمارية. شغّل المهاجر ثم API، ونفّذ العملية بحساب تجريبي مصرح، ثم اقرأ النتيجة المحفوظة. كرر بمدخلات غير صالحة وصلاحية ناقصة ومؤسسة أخرى، وأضف النطاق التنظيمي عند استخدامه.

أضف اختبار تكامل إلى Fixture الموجودة وافحص صحة قاعدة الوحدة. إذا كان التغيير في القالب، شغّل اختبار توليد تطبيق حتى تتأكد من وجود المشاريع والملفات الجديدة في الناتج. راجع [الاختبارات](testing.md) و[CI](ci.md) و[إضافة صلاحية](add-permission.md).

## مراجع التنفيذ

- [Module entry example](https://github.com/GhaylStack/ghaylstack/blob/f9c552ffd44e75c12d00747af4a31c101bb4f512/src/Modules/Catalog/Modules.Catalog/CatalogModule.cs)
- [API composition](https://github.com/GhaylStack/ghaylstack/blob/f9c552ffd44e75c12d00747af4a31c101bb4f512/src/Host/GhaylStack.Api/Program.cs)
- [Migrator composition](https://github.com/GhaylStack/ghaylstack/blob/f9c552ffd44e75c12d00747af4a31c101bb4f512/src/Host/GhaylStack.DbMigrator/Program.cs)
- [Migrations project references](https://github.com/GhaylStack/ghaylstack/blob/f9c552ffd44e75c12d00747af4a31c101bb4f512/src/Host/GhaylStack.Migrations.PostgreSQL/GhaylStack.Migrations.PostgreSQL.csproj)
- [Architecture module discovery](https://github.com/GhaylStack/ghaylstack/blob/f9c552ffd44e75c12d00747af4a31c101bb4f512/src/Tests/Architecture.Tests/ModuleAssemblyDiscovery.cs)
- [Template verification workflow](https://github.com/GhaylStack/ghaylstack/blob/f9c552ffd44e75c12d00747af4a31c101bb4f512/.github/workflows/template-smoke.yml)
