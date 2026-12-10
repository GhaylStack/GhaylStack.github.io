---
title: "ترحيل قاعدة البيانات"
description: "نفّذ تغييرات المخطط عبر DbMigrator، وانقل البيانات القائمة مع خطة استعادة واضحة."
section: "operations"
order: 3
---

## افصل الترحيل عن إقلاع API

يعمل DbMigrator كتطبيق طرفي ينفذ مهمته ثم ينتهي. يعالج سجل المستأجرين أولًا، ثم يمر على المستأجرين المحددين ويستدعي مهيئات الوحدات لترحيل البيانات أو تهيئتها. لا يغني تشغيل API عن هذه الخطوة.

اضبط `DatabaseOptions__ConnectionString` لقاعدة البيانات المقصودة بحساب يملك صلاحيات تغيير المخطط المطلوبة. قيمة `DatabaseOptions__Provider` هي `POSTGRESQL`، وتجميعة ترحيلات المصدر `GhaylStack.Migrations.PostgreSQL`. تستخدم التطبيقات المولدة اسمها الخاص. تحقق من قاعدة البيانات والدور المطبوعين في السجل قبل المتابعة.

## اختر العملية المقصودة

| الأمر أو الخيار | السلوك |
| --- | --- |
| `apply` | ترحيل السجل ثم المستأجرين المحددين |
| `apply --seed` | تنفيذ تهيئة كل مستأجر بعد الترحيل |
| `apply --tenant acme` | حصر مرور المستأجرين مع استمرار معالجة السجل |
| `apply --catalog-only` | تجاوز المرور على المستأجرين |
| `seed` | تهيئة المستأجرين بعد معالجة السجل |
| `seed-demo` | مستأجرون وبيانات عرض خاصة بالتطوير |
| `list-pending` | فحص ترحيلات السجل دون تطبيقها |

يسرد `list-pending` الحالي ترحيلات سجل المستأجرين المعلقة، ويطبع ملاحظة عامة لكل مستأجر؛ لا يسرد كل ترحيلات الوحدات. ويتوقع سجلًا مهيأ يمكن قراءته. لذلك لا تعتبره تقرير اختلاف شاملًا لمخطط قاعدة جديدة فارغة.

## طبّق وتحقق

بعد ضبط الهدف، نفّذ من جذر المصدر:

```sh
dotnet run --project src/Host/GhaylStack.DbMigrator -- apply
dotnet run --project src/Host/GhaylStack.DbMigrator -- list-pending
```

في تثبيت مهيأ سابقًا، افحص `list-pending` قبل التغيير أيضًا. ينتظر المهاجر PostgreSQL ويحجز قفلًا استشاريًا لتنسيق عمليات الترحيل التي تشترك في هدف القفل. يخرج النجاح بالرمز 0 ورسالة إتمام، والفشل بالرمز 1 مع الاستثناء. إذا لم يطابق مرشح المستأجر أي سجل، يذكر ذلك في السجل؛ راجعه حتى لو عاد الأمر بنجاح.

تحقق بعده من تغييرات الوحدات والعمليات المتأثرة. خلو قائمة ترحيلات السجل وحده لا يثبت نجاح جميع إجراءات العمل.

## أنشئ ترحيلًا أثناء التطوير

بعد تعديل النموذج، استعد أداة EF المثبتة وابنِ الحل قبل توليد الترحيل. يستخدم المثال اسم تغيير في Catalog؛ اختر اسمًا يصف تعديلك الحقيقي:

```sh
dotnet tool restore
dotnet build src/GhaylStack.slnx -c Release
dotnet ef migrations add AddProductReference --project src/Host/GhaylStack.Migrations.PostgreSQL --startup-project src/Host/GhaylStack.Api --context CatalogDbContext --output-dir Catalog
```

راجع العمليات المولدة ولقطة النموذج قبل التطبيق على قاعدة مؤقتة. اختبر الميزة وحدود المستأجرين. يوضح [دليل البيانات](persistence.md) قواعد نماذج التخزين.

## انقل تثبيتًا قائمًا

تنشئ بادئة AppHost الجديدة أحجامًا جديدة ولا تنقل القديمة. سجل إصدارات القواعد والأدوار والإضافات والترميز وإعداد ICU، وأوقف الكتابة وأنشئ نسخة منطقية قابلة للاستعادة مع تخزين الملفات ومادة المفاتيح المرتبطة.

استعد البيانات إلى هدف منفصل متوافق. لا تربط مجلد بيانات إصدار رئيسي أقدم مباشرة بـPostgreSQL 18.7. افحص ترتيب النصوص ونتائج بحث المحادثات، ثم نفّذ الترحيل دون بيانات العرض. تحقق من أعداد المستأجرين والصلاحيات والمرفقات قبل تحويل الزيارات. الرجوع لإصدار التطبيق لا يعكس المخطط تلقائيًا ولا يدمج الكتابات التي حدثت بعد الانتقال.

## المصادر

[تنفيذ المهاجر](https://github.com/GhaylStack/ghaylstack/blob/d6db87f010eb9bbe80ce5b0cb218b1adc243a595/src/Host/GhaylStack.DbMigrator/Program.cs)، و[محلل الأوامر](https://github.com/GhaylStack/ghaylstack/blob/d6db87f010eb9bbe80ce5b0cb218b1adc243a595/src/Host/GhaylStack.DbMigrator/MigratorCommand.cs)، و[إصدار أداة EF](https://github.com/GhaylStack/ghaylstack/blob/d6db87f010eb9bbe80ce5b0cb218b1adc243a595/.config/dotnet-tools.json)، و[دليل صورة البيانات](https://github.com/GhaylStack/ghaylstack/blob/d6db87f010eb9bbe80ce5b0cb218b1adc243a595/deploy/docker/postgres/README.md).
