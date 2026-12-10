---
title: "التخزين واستعلامات المؤسسة"
description: "استخدم سياقات الوحدات والتصفية والترحيلات مع الحفاظ على عزل البيانات والمعاملات."
section: "shared"
order: 10
---

## ابدأ بسياق الوحدة المالكة

تملك كل وحدة أعمال سياق EF Core الخاص بها. يعرّض `CatalogDbContext` العلامات والفئات والمنتجات ويستخدم مخطط `catalog`. وللهيكل التنظيمي وبقية الوحدات سياقاتها. حدد مالك الكيان قبل تعديل الاستعلام أو الترحيل؛ وجود الجداول في قاعدة فعلية واحدة لا يجعلها عقدًا عامًا بين الوحدات.

تعتمد البيئة المحلية الموزعة على PostgreSQL. تحتوي مساعدات التخزين أيضًا فروعًا لـSQL Server، لكن وجودها وحده لا يثبت قبول جميع الوحدات والترحيلات ومسارات التشغيل الحالية عليه. اتبع إعداد PostgreSQL المقدم في المستودع لمسار التشغيل الموثق.

## حافظ على قواعد بناء النموذج

يرث `BaseDbContext` سياق Finbuckle الداعم للمؤسسات. ويضيف تصفية الحذف المنطقي المسماة ويطبق عزل المؤسسة افتراضيًا، إلا على كيان ينفذ `IGlobalEntity`. يجب أن يطبق سياق الوحدة إعدادات الكيانات أولًا ويستدعي `base.OnModelCreating(modelBuilder)` أخيرًا.

يوضح Catalog الترتيب:

```csharp
modelBuilder.HasDefaultSchema(Schema);
modelBuilder.ApplyConfigurationsFromAssembly(typeof(CatalogDbContext).Assembly);
base.OnModelCreating(modelBuilder);
```

هذا جسم بناء النموذج الموجود، وليس تعريف سياق كامل. يؤثر الترتيب في الكيانات التابعة التي تظهر من العلاقات. تعريف كيان عام قرار وصول للبيانات يحتاج فحوصات صلاحيات وعزل مناسبة.

## استخدم الاتصال ووحدة العمل المسجلين

سجّل السياق عبر `AddHeroDbContext<TContext>` بدل إنشاء اتصالات خاصة داخل المعالج. يستخدم التخزين مزود اتصال لكل نطاق DI، مما يسمح للسياقات ذات سلسلة الاتصال نفسها بمشاركة الاتصال والمعاملة.

يمر اتصال المؤسسة المخصص عبر المزود نفسه. يفيد ذلك عندما يجب حفظ عملية الأعمال ورسالة Outbox معًا. لا تنشئ دعوتان متتاليتان لـ`SaveChangesAsync` معاملة مشتركة تلقائيًا؛ استخدم آلية المعاملات الموجودة واختبر التراجع.

في القراءة، اختر الحقول التي تحتاجها الاستجابة واستخدم `AsNoTracking` عندما لا يتبع القراءة تعديل. نفّذ ترقيم الصفحات في القاعدة. وعند تجاوز تصفية لعرض المحذوفات أو لأداة تشغيلية، راجع التصفية المعطلة بدقة وأبقِ قيود المؤسسة والصلاحية فعالة.

## غيّر البنية من خلال المهاجر

توجد تغييرات البنية في مشروع الترحيلات ويطبقها `GhaylStack.DbMigrator`. تسجل الوحدة `IDbInitializer`؛ يطبق Catalog الترحيلات المعلقة، ولا يضيف بيانات نموذجية تلقائيًا لكل مؤسسة. بيانات العرض التجريبية يملكها `seed-demo`.

اتبع [ترحيلات قاعدة البيانات](migrations.md) لأوامر الإنشاء والتطبيق. راجع أثر SQL على قاعدة موجودة، خصوصًا الأعمدة المطلوبة والتفرّد والحذف. لا تكشف قاعدة تطوير جديدة جميع مشكلات الترقية.

## تحقق من السلوك المهم

اختبر السجل من مؤسستين، وقارن القائمة العادية بقائمة المحذوفات. إذا تأثر الاتصال المخصص فاختبره إلى جانب القاعدة المشتركة. وفي معاملة تتضمن حدثًا، افتعل فشلًا مضبوطًا قبل الالتزام وتأكد من عدم بقاء سجل الأعمال أو رسالة Outbox. اختبر ترتيب الاستعلام وترقيمه ببيانات تتجاوز صفحة واحدة.

ابحث عن الجداول المفقودة في سجل المهاجر، وعن السجلات الغائبة في سياق المؤسسة والتصفية، وعن تعارض الكتابة في قيود الكيان. يكمل [دليل الأحداث](eventing.md) شرح التسليم الدائم المرتبط بالحفظ.

## مراجع التنفيذ

- [Base context](https://github.com/GhaylStack/ghaylstack/blob/d6db87f010eb9bbe80ce5b0cb218b1adc243a595/src/BuildingBlocks/Persistence/Context/BaseDbContext.cs)
- [Catalog model](https://github.com/GhaylStack/ghaylstack/blob/d6db87f010eb9bbe80ce5b0cb218b1adc243a595/src/Modules/Catalog/Modules.Catalog/Data/CatalogDbContext.cs)
- [Scoped connection provider](https://github.com/GhaylStack/ghaylstack/blob/d6db87f010eb9bbe80ce5b0cb218b1adc243a595/src/BuildingBlocks/Persistence/ScopedDbConnectionProvider.cs)
- [Database configuration](https://github.com/GhaylStack/ghaylstack/blob/d6db87f010eb9bbe80ce5b0cb218b1adc243a595/src/BuildingBlocks/Persistence/OptionsBuilderExtensions.cs)
- [Catalog initializer](https://github.com/GhaylStack/ghaylstack/blob/d6db87f010eb9bbe80ce5b0cb218b1adc243a595/src/Modules/Catalog/Modules.Catalog/Data/CatalogDbInitializer.cs)
