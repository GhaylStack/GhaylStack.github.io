---
title: "إضافة صلاحية وفرضها"
description: "سجّل الفعل واربطه بمسار API وتحقق من الدور والنطاق التنظيمي معًا."
section: "guides"
order: 30
---

## عرّف الفعل ومالكه

ابدأ بقدرة واحدة، مثل عرض أصل أو اعتماد طلب. سمِّ المورد والفعل بصورة متسقة. ينتج السجل الاسم `Permissions.<Resource>.<Action>`، بينما الوصف عنوان للعرض.

تستخدم Catalog مثلًا المورد `Catalog.Brands` والفعل `Create`. ضع الثوابت في مشروع عقود الوحدة حتى يتفق التنفيذ والمستهلكون على المعرّف. تغيير الاسم تغيير في سلوك منح الأدوار المخزنة، وليس مجرد تغيير عنوان.

## أضف التعريف وسجل القائمة

النمط الموجود في Catalog:

```csharp
public const string Resource = "Catalog.Brands";
public const string Create = $"Permissions.{Resource}.Create";
```

أضف التعريف داخل مجموعة `All` ليُستنتج النوع من المجموعة.

```csharp
new("Create Brands", ActionConstants.Create, Brands.Resource)
```

تستدعي `ConfigureServices` الدالة `PermissionConstants.Register(CatalogPermissions.All)`. حافظ في المورد الجديد على العلاقة بين الثابت والتعريف والتسجيل. قد يحمي ثابت غير مسجل المسار بصلاحية لا تظهر للمسؤول في السجل المتوقع لتعيينها.

تضم `IsBasic` الصلاحية إلى القائمة المستهدفة لدور Basic الأساسي، وتصنف `IsRoot` صلاحية مستوى المنصة. اخترهما بحسب الامتياز الحقيقي؛ لا تجعل تعديلًا أساسيًا لمجرد نجاح العرض التجريبي. تحتاج الأدوار المخصصة تعيينًا مقصودًا أيضًا.

## افرض الصلاحية في API

أضف `.RequirePermission(YourPermissions.Action)` إلى المسار ضمن إعداد التفويض الموجود. تتراكم متطلبات المجموعة والمسار. إذا اشترطت المجموعة A والعملية B، فاختبر حسابًا يملكهما وحسابات ينقصها كل شرط على حدة.

لا تستخدم سلسلة صلاحية فارغة، ولا تضف `AllowAnonymous` لتجاوز 403. راجع المؤسسة المصادق عليها وتسجيل السجل ومنح الدور. يرفض تنفيذ التفويض مجموعة المتطلبات الفارغة.

في السجل المقيد بإدارة، يمثل فحص صلاحية المسار الحد الأول فقط. افحص وحدته التنظيمية داخل المعالج أو خدمة الوصول باستخدام الفعل نفسه قبل قراءته أو تعديله.

## أضف النطاق التنظيمي عند الحاجة

نفذ `IOrganizationScopePermissions` لإعلان أسماء أفعال وحدتك القابلة للتقييد، وسجل المزود في DI. تستخدم Workflows النوع `WorkflowScopePermissions` وللتذاكر مزودها.

استخدم `IOrganizationAccess` لاتخاذ القرار الخاص بالوحدة التنظيمية. إعلان قابلية الفعل للنطاق لا ينشئ منحًا للمستخدمين. يحتاج المستخدم صلاحية الفعل ومنحة وحدة سارية، مع شمول الفروع إذا ضُبط صراحةً. يشرح [دليل الصلاحيات](authorization.md) الفرق.

## أكمل الواجهة وأثبت القاعدة

اربط حارس صفحة الواجهة أو زرها بالفعل نفسه، وأضف عنوانه باللغتين داخل نظام ترجمة العميل. وتأكد من رفض طلب API المباشر دون صلاحية. إخفاء الزر وحده لا يختبر التحكم بالوصول.

اختبر دورًا مخصصًا بالمنحة وبدونها، وجلسة قائمة بعد سحب المنحة، ومؤسسة أخرى، ومنحة نطاق منتهية عند الحاجة. تحقق من ظهور الصلاحية في السجل ومن سلوك مزامنة الأدوار الأساسية. راجع إبطال التخزين المؤقت إذا تأخر أثر تعديل المنح.

شغّل فحوصات المعمارية والتكامل المعنية. استخدم اختبارات تسجيل صلاحيات Catalog مرجعًا، ثم أضف حالات للعملية الفعلية بدل الاكتفاء بإثبات وجود الثابت.

## مراجع التنفيذ

- [Permission definition and registry](https://github.com/GhaylStack/ghaylstack/blob/f9c552ffd44e75c12d00747af4a31c101bb4f512/src/BuildingBlocks/Shared/Identity/PermissionConstants.cs)
- [Catalog permission pattern](https://github.com/GhaylStack/ghaylstack/blob/f9c552ffd44e75c12d00747af4a31c101bb4f512/src/Modules/Catalog/Modules.Catalog.Contracts/Authorization/CatalogPermissions.cs)
- [Cumulative permission handling](https://github.com/GhaylStack/ghaylstack/blob/f9c552ffd44e75c12d00747af4a31c101bb4f512/src/Modules/Identity/Modules.Identity/Authorization/RequiredPermissionAuthorizationHandler.cs)
- [Workflow scope provider](https://github.com/GhaylStack/ghaylstack/blob/f9c552ffd44e75c12d00747af4a31c101bb4f512/src/Modules/Workflows/Modules.Workflows/WorkflowsModule.cs)
- [Permission registration integration tests](https://github.com/GhaylStack/ghaylstack/blob/f9c552ffd44e75c12d00747af4a31c101bb4f512/src/Tests/Integration.Tests/Tests/Catalog/PermissionRegistrationTests.cs)
- [Role synchronization](https://github.com/GhaylStack/ghaylstack/blob/f9c552ffd44e75c12d00747af4a31c101bb4f512/src/Modules/Identity/Modules.Identity/Authorization/RolePermissionSyncer.cs)
