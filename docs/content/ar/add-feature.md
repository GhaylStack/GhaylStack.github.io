---
title: "إضافة ميزة بمسار عمل متكامل"
description: "اتبع إنشاء العلامة التجارية نموذجًا فعليًا للعقد والتحقق والصلاحية والحفظ والاختبار."
section: "guides"
order: 10
---

## اختر الوحدة وميزة مرجعية مكتملة

ابدأ بالقدرة الموجودة قبل إنشاء وحدة جديدة. يستخدم هذا الدليل مسار `CreateBrand` المكتمل في Catalog حتى تقارن كل خطوة بالمصدر الحقيقي. حدد للميزة الجديدة مالكها ومدخلاتها واستجابتها وصلاحيتها وعلامة نجاحها قبل التعديل.

تكتمل الميزة عندما يتطابق سلوك API مع الاختبارات. المعالج الذي ينجح بناؤه دون مطابقة مسار، أو الزر الذي يظهر لكنه يرسل طلبًا غير مصرح به، لا يكملان العملية.

## عرّف العقد وقواعد المدخلات

يوجد العقد في `Modules.Catalog.Contracts/v1/Brands/CreateBrandCommand.cs`:

```csharp
public sealed record CreateBrandCommand(
    string Name,
    string? Description = null,
    string? LogoUrl = null) : ICommand<Guid>;
```

توجد أداة التحقق بجانب الميزة وترث `AbstractValidator<CreateBrandCommand>`. تشترط اسمًا غير فارغ بطول أقصاه 128، ووصفًا حتى 1024، ورابط شعار حتى 512. حدد في عمليتك أطوال الحقول والتركيبات غير الصالحة بدل تمرير بيانات غير محددة للتخزين.

أبقِ العقد بعيدًا عن سياق البيانات وتفاصيل HTTP. يسجل API بالفعل `ValidationBehavior`، ويسجل محمّل الوحدات Validators من التجميعات الممررة إليه. وجود Validator داخل تجميع غير مسجل لا يحمي الطلب.

## نفّذ قاعدة العمل في المعالج

ينفذ `CreateBrandCommandHandler` العقد `ICommandHandler<CreateBrandCommand, Guid>`. ينشئ `Brand` ويفحص تكرار الاسم المختصر ويرمي تعارضًا مترجمًا عند وجوده، ثم يضيف الكيان ويحفظ عبر `CatalogDbContext`.

استخدم في التعديل الجديد طرق الكيان وسياق وحدته. افحص الوصول التنظيمي إذا كان السجل مقيدًا بإدارة، وحافظ على تصفية المؤسسة. أضف معاملة صريحة عندما يجب أن تنجح كتابات متعددة معًا. اختر حدث المجال أو Outbox أو المهمة الخلفية لحاجة محددة، ولا تضفها تلقائيًا لكل عملية.

## طابق المسار واربط الصلاحية

توجد العملية داخل مجموعة Catalog ذات الإصدار والتفويض:

```csharp
return endpoints.MapPost("/brands",
        async (CreateBrandCommand command, IMediator mediator, CancellationToken ct) =>
            Results.Ok(await mediator.Send(command, ct)))
    .WithName("CreateBrand")
    .WithSummary("Create a brand")
    .RequirePermission(CatalogPermissions.Brands.Create)
    .WithIdempotency();
```

هذا جسم امتداد Endpoint الموجود. أضف استدعاء `group.Map...Endpoint()` المقابل إلى نوع تسجيل وحدتك؛ إنشاء الملف لا يربطه تلقائيًا. وسجّل أي صلاحية جديدة في سجل الوحدة. راجع [إضافة صلاحية](add-permission.md) قبل توزيعها على الأدوار.

إذا أضفت تجميع عقود أو تنفيذ جديدًا، حدّث تركيب Mediator. أما الميزة داخل تجميع مسجل فتستخدم التسجيل الموجود عادةً. لا تنشئ المعالج يدويًا لتجاوز سلسلة التحقق.

## أثبت الحفظ والرفض والعزل

توضح `BrandsEndpointTests` إنشاء العلامة عبر HTTP ثم قراءتها وفحص قيمها، إضافةً إلى التكرار والتحقق والحذف والاستعادة. أعد استخدام Fixture ومولدات البيانات الفريدة حتى لا تعتمد اختباراتك على ترتيب التنفيذ.

```sh
dotnet test src/Tests/Catalog.Tests -c Release
dotnet test src/Tests/Integration.Tests -c Release --filter FullyQualifiedName~BrandsEndpointTests
dotnet test src/Tests/Architecture.Tests -c Release
```

تحتاج اختبارات التكامل متطلبات Docker والمتصفح الموثقة. هذه أوامر فحص وليست ادعاءً بأن الإضافة التي ستكتبها اجتازتها.

غطِّ التنفيذ المسموح والمدخل الخاطئ وغياب الصلاحية والمؤسسة الأخرى وانتهاء النطاق عند استخدامه. افحص البيانات بعد الفشل إلى جانب استجابة HTTP. ثم أكمل عملية العميل والواجهة المترجمة وفق [إضافة صفحة](add-page.md).

## مراجع التنفيذ

- [Command contract](https://github.com/GhaylStack/ghaylstack/blob/b8990e533c7f44ed6600815cbd8f89303c225a0c/src/Modules/Catalog/Modules.Catalog.Contracts/v1/Brands/CreateBrandCommand.cs)
- [Validator](https://github.com/GhaylStack/ghaylstack/blob/b8990e533c7f44ed6600815cbd8f89303c225a0c/src/Modules/Catalog/Modules.Catalog/Features/v1/Brands/CreateBrand/CreateBrandCommandValidator.cs)
- [Handler](https://github.com/GhaylStack/ghaylstack/blob/b8990e533c7f44ed6600815cbd8f89303c225a0c/src/Modules/Catalog/Modules.Catalog/Features/v1/Brands/CreateBrand/CreateBrandCommandHandler.cs)
- [Endpoint](https://github.com/GhaylStack/ghaylstack/blob/b8990e533c7f44ed6600815cbd8f89303c225a0c/src/Modules/Catalog/Modules.Catalog/Features/v1/Brands/CreateBrand/CreateBrandEndpoint.cs)
- [Module mapping](https://github.com/GhaylStack/ghaylstack/blob/b8990e533c7f44ed6600815cbd8f89303c225a0c/src/Modules/Catalog/Modules.Catalog/CatalogModule.cs)
- [HTTP integration tests](https://github.com/GhaylStack/ghaylstack/blob/b8990e533c7f44ed6600815cbd8f89303c225a0c/src/Tests/Integration.Tests/Tests/Catalog/BrandsEndpointTests.cs)
