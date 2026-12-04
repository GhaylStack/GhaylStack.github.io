---
title: "المؤسسات وتهيئة مساحات العمل"
description: "أنشئ مساحة مستقلة وتابع تهيئتها وأدر تفعيلها وصلاحيتها وهويتها البصرية."
section: "modules"
order: 20
---

## مؤسسة مستقلة أم وحدة تنظيمية؟

تمثّل المؤسسة، أو `Tenant`، مساحة عمل تُدار بصورة مستقلة. أما الأقسام والفروع فتُنشأ داخلها باستخدام [وحدة الهيكل التنظيمي](organizations.md). أنشئ مؤسسة جديدة عندما تحتاج إلى حدّ مستقل لمساحة العمل؛ وأنشئ وحدة تنظيمية عندما تريد ترتيب أقسام المؤسسة نفسها.

تبدأ مسارات إدارة المؤسسات من `/api/v1/tenants`. تسجّل المنصة صلاحيات الإنشاء والتعديل مثل `Permissions.Tenants.Create` و`Permissions.Tenants.Update` ضمن صلاحيات إدارة المنصة. أما عرض مظهر المؤسسة وتعديله فلهما صلاحيات داخل سياق المؤسسة.

## إنشاء مساحة العمل ومتابعة تهيئتها

يستقبل الإنشاء معرّف المؤسسة واسمها وبريد المسؤول وكلمة مروره الأولية، إضافة إلى سلسلة اتصال واسم جهة إصدار ومفتاح خطة اختيارية. ابدأ من لوحة Admin لفهم العملية، وراجع `CreateTenantCommand` عند بناء عميل للواجهة البرمجية.

يتحقق المعالج أولًا من خطة الاشتراك ومدتها. ثم ينشئ المؤسسة بفترة صلاحية، ويحفظ كلمة المرور الأولية مؤقتًا لخطوة تهيئة المسؤول في الخلفية، ويبدأ التجهيز، ويرسل حدث الاشتراك عبر صندوق الأحداث الصادرة.

تتضمن الاستجابة معرّف المؤسسة ومعرّف ارتباط التهيئة وحالتها. قبول طلب الإنشاء لا يعني اكتمال التجهيز. تابع `GET /api/v1/tenants/{tenantId}/provisioning` وافحص نتيجة التهيئة قبل توجيه المستخدمين للدخول. توجد إعادة المحاولة في `POST /api/v1/tenants/{tenantId}/provisioning/retry`.

## إدارة دورة المؤسسة

| العملية | المسار بعد `/api/v1/tenants` | الصلاحية |
| --- | --- | --- |
| عرض الحالة | `GET /{id}/status` | `Permissions.Tenants.View` |
| تغيير التفعيل | `POST /{id}/activation` | `Permissions.Tenants.Update` |
| التجديد | `POST /{id}/renew` | `Permissions.Tenants.UpgradeSubscription` |
| تعديل الصلاحية الزمنية | `POST /{id}/adjust-validity` | `Permissions.Tenants.UpgradeSubscription` |
| عرض المظهر الحالي | `GET /theme` | `Permissions.Tenants.ViewTheme` |
| حفظ المظهر أو إعادته | `PUT /theme` و`POST /theme/reset` | `Permissions.Tenants.UpdateTheme` |

التفعيل وفترة الاشتراك إعدادان منفصلان. تعمل مهمة `tenant-expiry-scan` يوميًا عند الساعة 02:00 بالتوقيت العالمي، وتقيّم اقتراب الانتهاء وفترة السماح والانتهاء. تعالج وحدة [الفوترة](billing.md) أحداث الاشتراك وما يرتبط بها من فواتير.

## تخصيص هوية المؤسسة

افتح إعدادات المظهر واحفظ الشعار والأيقونة وقيم المظهر الفاتح والداكن التي يدعمها `TenantThemeDto`. تخزّن الخدمة إعدادات المؤسسة وتبطل نسختها المؤقتة عند التحديث. استخدم إعادة الضبط للعودة إلى المظهر الافتراضي بدل حذف سجلات الهوية يدويًا.

تحقق من النتيجة في Dashboard، ثم افتح مؤسسة ثانية في ملف متصفح مختلف. ينبغي أن تحتفظ كل مساحة بهويتها. تستمد التقارير شعار المؤسسة الحالي من الرفع المسموح المرتبط بإعداداتها؛ ولا تجلب صورة خارجية عشوائية لتستخدمها شعارًا للتقرير.

## التحقق وتشخيص المشكلات

إذا فشل الإنشاء قبل بدء التهيئة، افحص مفتاح الخطة وحقول المسؤول المطلوبة. وإذا بقي التجهيز غير مكتمل، استخدم معرّف الارتباط للوصول إلى سجلات الترحيل وتهيئة البيانات. تحقق أيضًا من وصول الخادم إلى سلسلة الاتصال المخصصة إن استخدمتها.

إذا تعذّر دخول مؤسسة موجودة، راجع التفعيل وفترة الصلاحية وحالة الحساب قبل التفكير في إعادة إنشائها. وإذا ظهر شعار غير صحيح، افحص المؤسسة النشطة واستجابة المظهر ثم حالة الواجهة. راجع [الإعدادات](configuration.md) و[ترحيل البيانات](migrations.md) قبل تعديل اتصال قاعدة بيانات قائمة.

## مراجع التنفيذ

- [عقد إنشاء المؤسسة](https://github.com/GhaylStack/ghaylstack/blob/0c3f240225453a945dd9dab3c43df26d3a7fab2f/src/Modules/Multitenancy/Modules.Multitenancy.Contracts/v1/CreateTenant/CreateTenantCommand.cs)
- [تسلسل الإنشاء والتهيئة](https://github.com/GhaylStack/ghaylstack/blob/0c3f240225453a945dd9dab3c43df26d3a7fab2f/src/Modules/Multitenancy/Modules.Multitenancy/Features/v1/CreateTenant/CreateTenantCommandHandler.cs)
- [المسارات ومهمة الصلاحية](https://github.com/GhaylStack/ghaylstack/blob/0c3f240225453a945dd9dab3c43df26d3a7fab2f/src/Modules/Multitenancy/Modules.Multitenancy/MultitenancyModule.cs)
- [حفظ الهوية والتخزين المؤقت](https://github.com/GhaylStack/ghaylstack/blob/0c3f240225453a945dd9dab3c43df26d3a7fab2f/src/Modules/Multitenancy/Modules.Multitenancy/Services/TenantThemeService.cs)
