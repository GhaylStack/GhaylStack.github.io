---
title: "الصلاحيات والنطاق التنظيمي"
description: "افصل بين إثبات الهوية وصلاحية الفعل والإدارات التي يجوز للمستخدم العمل عليها."
section: "security"
order: 20
---

## ثلاث أسئلة مختلفة

تثبت المصادقة هوية المتصل. وتحدد الصلاحية الفعل الذي يجوز له تنفيذه. ويحدد النطاق التنظيمي الوحدات التي يصل إليها ذلك الفعل. قد يسجل مستخدم دخوله ويملك صلاحية تذاكر، لكنه لا يملك الوصول إلى الإدارة المالكة لتذكرة معينة.

يشكل عزل المؤسسة حدًا إضافيًا؛ تعمل المنحة التنظيمية داخل مؤسستها. لا تنقل صلاحية فرع رئيسي المستخدم إلى مؤسسة أخرى، ولا تمنحه العضوية في إدارة كل الصلاحيات عليها تلقائيًا.

## خذ اسم الصلاحية من مالكها

تتبع الأسماء الصيغة `Permissions.<Resource>.<Action>`. تعرّف Catalog مثلًا `Permissions.Catalog.Brands.Create`، ويستخدم المسار `RequirePermission(CatalogPermissions.Brands.Create)`. وتسجل كل وحدة تعريفات `FshPermission` عبر `PermissionConstants.Register`.

يضيف الامتداد المشترك بيانات الصلاحية، وتفحصها سياسة Identity التي ضُبطت كسياسة افتراضية واحتياطية. يقرأ المعالج متطلبات مجموعة المسارات والمسار نفسه ويشترط مجموعها. أي إن وجود عدة صلاحيات مطلوبة يعني امتلاكها جميعًا، لا واحدة فقط.

إعلان مسار مجهول صراحةً يتجاوز حد المصادقة الاعتيادي. راجع هذا الاستثناء عند إضافة مسار؛ لا تفترض أن `RequirePermission` يعوّض تعمد إعلان المسار مجهولًا.

## افحص النطاق داخل العملية

تسجل الوحدات الأفعال القابلة للتقييد التنظيمي عبر `IOrganizationScopePermissions`. وتسمح `IOrganizationAccess` للميزة بفحص وحدة تنظيمية لصلاحية بعينها. تسجل Workflows وTickets مزودي النطاق الخاصين بهما.

يتحقق `OrganizationAccess` من المؤسسة الفعالة والمستخدم وصلاحية الفعل. للمنحة بداية ونهاية اختيارية وخيار شمول الفروع. يجتاز الاستعلام التكراري الوحدات التابعة عندما تسمح المنحة بذلك، ويستبعد المنح الملغاة والمنتهية. منح العرض على الإدارة الأم لا يمنح التعديل على فروعها.

تمنح `OrganizationsPermissions.AccessAll` رؤية واسعة للوحدات في المسارات المعنية. وتضيف العمليات التي تشترط مسؤول المؤسسة فحص دور Admin مفعّل. لا تختصر هذه الفحوصات المختلفة في قيمة منطقية واحدة داخل الواجهة.

## راجع الأدوار والمجموعات

تحسب خدمات الهوية صلاحيات المستخدم الفعالة مع سلوك الأدوار وأدوار المجموعات. وتزامن أدوار Admin وBasic الأساسية مع سجل الصلاحيات المسجل. أما الدور المخصص فيحتاج تعيينًا مقصودًا؛ إضافة ثابت جديد لا تعني امتلاك الأدوار المخصصة الموجودة له.

ترتبط تغييرات الصلاحيات بالتخزين المؤقت أيضًا. استخدم مسارات التعديل والإبطال الموجودة، واختبر بحساب مسجل دخوله قبل التغيير. راجع [التخزين المؤقت](caching.md) لمدد النسخ المحلية في التشغيل متعدد الخوادم.

## تحقق بمصفوفة واضحة

| المتصل | صلاحية الفعل | المنحة التنظيمية | النتيجة الواجب فحصها |
| --- | --- | --- | --- |
| مجهول | لا توجد | لا توجد | رفض المصادقة |
| مستخدم مسجل | مفقودة | موجودة | رفض الفعل |
| مستخدم مسجل | موجودة | مفقودة | رفض العملية المقيدة بالنطاق |
| مستخدم مسجل | موجودة | للوحدة الصحيحة | السماح باستكمال قواعد العملية |
| مستخدم مسجل | موجودة | منتهية أو ملغاة | رفض النطاق |
| مستخدم مؤسسة أخرى | موجودة فيها | وحدة مشابهة فيها | منع العبور بين المؤسسات |

كرر الفحوصات على القائمة والتفاصيل والتعديل والتصدير. إخفاء عنصر القائمة يحسن الاستخدام، لكنه لا يثبت تفويض الخادم. تابع [إضافة صلاحية](add-permission.md) و[الهيكل التنظيمي](organizations.md).

## مراجع التنفيذ

- [Required permission metadata](https://github.com/GhaylStack/ghaylstack/blob/e9641636f591ae10d983db847f6fe73fd10736d5/src/BuildingBlocks/Shared/Identity/Authorization/EndpointExtensions.cs)
- [Default and fallback policies](https://github.com/GhaylStack/ghaylstack/blob/e9641636f591ae10d983db847f6fe73fd10736d5/src/Modules/Identity/Modules.Identity/Authorization/Jwt/JwtAuthenticationExtensions.cs)
- [Permission evaluation](https://github.com/GhaylStack/ghaylstack/blob/e9641636f591ae10d983db847f6fe73fd10736d5/src/Modules/Identity/Modules.Identity/Authorization/RequiredPermissionAuthorizationHandler.cs)
- [Organizational scope](https://github.com/GhaylStack/ghaylstack/blob/e9641636f591ae10d983db847f6fe73fd10736d5/src/Modules/Organizations/Modules.Organizations/Authorization/OrganizationAccess.cs)
- [Scope opt-in contract](https://github.com/GhaylStack/ghaylstack/blob/e9641636f591ae10d983db847f6fe73fd10736d5/src/Modules/Organizations/Modules.Organizations.Contracts/IOrganizationScopePermissions.cs)
- [Built-in role synchronization](https://github.com/GhaylStack/ghaylstack/blob/e9641636f591ae10d983db847f6fe73fd10736d5/src/Modules/Identity/Modules.Identity/Authorization/RolePermissionSyncer.cs)
