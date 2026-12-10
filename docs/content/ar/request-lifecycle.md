---
title: "تتبّع طلبًا عبر API"
description: "تتبّع إنشاء علامة تجارية من طلب HTTP إلى التحقق والصلاحيات وحفظ البيانات."
section: "architecture"
order: 30
---

## ابدأ بطلب محدد

مسار إنشاء علامة تجارية هو `POST /api/v1/catalog/brands`. يطابق جسم الطلب العقد `CreateBrandCommand`: حقل `name` مطلوب، و`description` و`logoUrl` اختياريان. استخدم رمز دخول للمؤسسة المقصودة وحسابًا يملك `Permissions.Catalog.Brands.Create`.

هذا مثال لشكل طلب HTTP. استبدل عنوان الخادم والرمز بقيم بيئة التطوير؛ ليست القيم المعروضة بيانات دخول جاهزة:

```http
POST /api/v1/catalog/brands HTTP/1.1
Host: localhost:<api-port>
Authorization: Bearer <access-token>
Content-Type: application/json
Idempotency-Key: create-brand-training-001

{"name":"Training Supplies","description":"Development example"}
```

## ما الذي يحدث قبل المعالج؟

يشغّل API تحديد المؤسسة قبل سلسلة معالجة الطلب المشتركة. يتحدد سياق المستخدم المسجل من مطالبة المؤسسة في رمزه؛ إرسال ترويسة مختلفة لا ينقل مستخدم المؤسسة العادي إلى مؤسسة أخرى. تضبط سلسلة الويب معالجة الاستثناءات والترويسات المحوّلة وCORS وHTTPS والتوجيه والمصادقة واللغة ووسائط الوحدات وحدود الطلبات والحصص ثم التفويض. يبيّن `Web/Extensions.cs` ترتيبها.

تتطلب مجموعة Catalog تسجيل الدخول، ويضيف المسار صلاحية الإنشاء المحددة. لذلك نجاح المصادقة وحده لا يكفي. يجمع معالج الصلاحيات متطلبات مجموعة المسارات ومتطلبات العملية نفسها.

## من النقل إلى قواعد العمل

يرسل `CreateBrandEndpoint` الأمر عبر `IMediator`. تشغّل `ValidationBehavior` أدوات FluentValidation المسجلة قبل المعالج. يرفض Validator اسمًا فارغًا أو أطول من 128 حرفًا، ووصفًا أطول من 1024، ورابط شعار أطول من 512.

يستدعي `CreateBrandCommandHandler` الدالة `Brand.Create`، ويتأكد من عدم تكرار الاسم المختصر الناتج، ثم يضيف الكيان ويحفظ التغييرات. يؤدي التكرار إلى خطأ تعارض. يعيد المعالج المعرّف الجديد ويغلفه Endpoint في استجابة نجاح. هذه صيغة هذه الميزة، وليست افتراضًا عن جميع عمليات الإنشاء.

## حفظ البيانات وإعادة المحاولة

يضبط `CatalogDbContext` مخطط `catalog` ويرث عزل المؤسسة والحذف المنطقي من `BaseDbContext`. يطبق إعدادات الكيانات قبل استدعاء بناء النموذج الأساسي. لذلك تحدد المؤسسة الفعالة سياق الحفظ؛ لا يختارها العميل بحرية داخل جسم الطلب.

تفعّل العملية منع تكرار HTTP عبر مفتاح Idempotency. أعد استخدام المفتاح عند إعادة العملية المنطقية نفسها، واستخدم مفتاحًا جديدًا لإنشاء جديد مقصود. تخزين استجابة الإعادة لا يلغي التحقق من التكرار وقواعد المجال، وهو مختلف عن Inbox الخاص بمستهلكي الأحداث.

## التحقق وتشخيص الخلل

اختبر إنشاءً صحيحًا واسمًا فارغًا واسمًا مكررًا، ثم غياب الرمز وغياب الصلاحية ومحاولة قراءة النتيجة من مؤسسة أخرى. استخدم معلومات التتبع في الاستجابة للربط مع سجل الخادم.

| العرض | أول موضع للمراجعة |
| --- | --- |
| 404 لميزة جديدة | مطابقة المسار وتسجيل الوحدة |
| 401 | صلاحية الرمز ومخطط المصادقة |
| 403 | الصلاحية وحالة المؤسسة والنطاق التنظيمي عند اشتراطه |
| خطأ تحقق | شكل الأمر وقواعد Validator |
| تعارض | السجل الموجود أو حالة مفتاح Idempotency |
| جدول غير موجود | نتيجة المهاجر وتجميع الترحيلات |

تابع [إضافة ميزة](add-feature.md) و[الصلاحيات](authorization.md) و[التخزين](persistence.md).

## مراجع التنفيذ

- [HTTP pipeline](https://github.com/GhaylStack/ghaylstack/blob/e6727d445f762841a928725c0b85c7ac84850012/src/BuildingBlocks/Web/Extensions.cs)
- [Create brand endpoint](https://github.com/GhaylStack/ghaylstack/blob/e6727d445f762841a928725c0b85c7ac84850012/src/Modules/Catalog/Modules.Catalog/Features/v1/Brands/CreateBrand/CreateBrandEndpoint.cs)
- [Input validator](https://github.com/GhaylStack/ghaylstack/blob/e6727d445f762841a928725c0b85c7ac84850012/src/Modules/Catalog/Modules.Catalog/Features/v1/Brands/CreateBrand/CreateBrandCommandValidator.cs)
- [Business handler](https://github.com/GhaylStack/ghaylstack/blob/e6727d445f762841a928725c0b85c7ac84850012/src/Modules/Catalog/Modules.Catalog/Features/v1/Brands/CreateBrand/CreateBrandCommandHandler.cs)
- [Idempotency defaults](https://github.com/GhaylStack/ghaylstack/blob/e6727d445f762841a928725c0b85c7ac84850012/src/BuildingBlocks/Web/Idempotency/IdempotencyOptions.cs)
