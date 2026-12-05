---
title: "المصادقة ورموز الدخول"
description: "استخدم مسارات الرموز الفعلية وافهم اختيار المؤسسة وتحديث الدخول وحدود الواجهات."
section: "security"
order: 10
---

## حدّد المؤسسة والواجهة

تستخدم واجهة API مصادقة Bearer التي تضبطها Identity. الدخول مرتبط بالمؤسسة. يدخل مستخدم المؤسسة إلى Dashboard، بينما يستخدم مسؤول Root لوحة Admin. يفحص مسار إصدار الرموز الترويسة الموجودة `X-FSH-App`؛ يُرفض طلب يحمل `dashboard` مع `tenant: root` بالرمز 403.

اسم الترويسة معرّف تكامل موجود في المصدر، وليس مفتاح ترجمة أو سرًا. استخدم تكامل الواجهات الحالي، ولا تغير اسمه في طرف واحد فتتعطل الجهة الأخرى.

## إصدار الرموز بالعقد الفعلي

أرسل `POST /api/v1/identity/token/issue` مع ترويسة `tenant` وجسم JSON يتضمن `email` و`password`، وحقل `twoFactorCode` عند الحاجة. هذا شكل الطلب، ويجب استبدال القيم بحساب التطوير وعنوان API لديك:

```http
POST /api/v1/identity/token/issue HTTP/1.1
Host: localhost:<api-port>
tenant: acme
X-FSH-App: dashboard
Content-Type: application/json

{"email":"<development-user>","password":"<password>"}
```

يتضمن عقد النجاح `accessToken` و`refreshToken` و`accessTokenExpiresAt` و`refreshTokenExpiresAt`. تستخدم الطلبات المحمية التالية `Authorization: Bearer <access-token>`. وتتقدم مطالبة المؤسسة في الرمز الموثق على ترويسة المؤسسة للمستخدم العادي.

يسجل المعالج الدخول في التدقيق، ويصدر الرمز ويحفظ معلومات التحديث ويحاول إنشاء سجل جلسة. يُسجل فشل تتبع الجلسة ولا يفشل الدخول الصحيح بسببه وحده؛ لذلك لا تثبت استجابة الرموز أن جدول الجلسات سليم.

## تحديث الدخول

يقبل `POST /api/v1/identity/token/refresh` الحقل `refreshToken` وحقل `token` الاختياري لرمز الوصول. يتحقق المعالج من رمز التحديث وحالة الجلسة، ويقارن هوية رمز الوصول عند تقديمه. يدوّر التحديث الناجح رمز التحديث ويحدّث بصمته في الجلسة.

استبدل الزوج السابق بالزوج الجديد وفق تدفق المصادقة الموجود في العميل. تجنب تنفيذ تحديثات متزامنة تستمر في استخدام رمز قديم. عند تشخيص الخروج، ميّز بين انتهاء رمز الوصول ورفض رمز التحديث وإلغاء الجلسة.

## إعداد جهة الإصدار

تعرّف `JwtOptions` الحقول `Issuer` و`Audience` و`SigningKey` و`AccessTokenMinutes` و`RefreshTokenDays`. العمران الافتراضيان في نوع الخيارات 30 دقيقة و7 أيام. يفرض التحقق عند الإقلاع جهة إصدار وجمهورًا غير فارغين ومفتاح توقيع بطول 32 حرفًا على الأقل، ويرفض مفتاحًا نموذجيًا يتضمن `replace-with`.

احتفظ بمادة التوقيع في إعداد الأسرار. تحتاج نسخ API التي تتحقق من الرموز نفسها إعدادات متوافقة للجهة والجمهور والتوقيع. قد يبطل تغييرها رموز وصول الجلسات القائمة.

## تشخيص رفض الدخول

تضبط Identity قفل الحساب لمدة 15 دقيقة بعد خمس محاولات فاشلة. ويستخدم الإصدار والتحديث سياسة تحديد المعدل `auth`، لذلك قد تُقيَّد الطلبات المتكررة أيضًا. يحتاج الحساب المفعل له TOTP إلى الرمز الإضافي. كما قد تمنع حالة المؤسسة أو اشتراكها الطلب.

اختبر الدخول الصحيح والاعتمادات الخاطئة واختلاف المؤسسة وTOTP وتدوير التحديث ورفض تحديث جلسة ملغاة. يكمل [دليل الجلسات والتحقق الثنائي](sessions.md) و[دليل الصلاحيات](authorization.md) بقية الفحوصات.

## مراجع التنفيذ

- [Token endpoint](https://github.com/GhaylStack/ghaylstack/blob/c8b4c31e7d06aa97d5cd678dcf9ffc72e8ff6918/src/Modules/Identity/Modules.Identity/Features/v1/Tokens/TokenGeneration/GenerateTokenEndpoint.cs)
- [Token response contract](https://github.com/GhaylStack/ghaylstack/blob/c8b4c31e7d06aa97d5cd678dcf9ffc72e8ff6918/src/Modules/Identity/Modules.Identity.Contracts/DTOs/TokenResponse.cs)
- [Refresh contract](https://github.com/GhaylStack/ghaylstack/blob/c8b4c31e7d06aa97d5cd678dcf9ffc72e8ff6918/src/Modules/Identity/Modules.Identity.Contracts/v1/Tokens/RefreshToken/RefreshTokenCommand.cs)
- [Refresh handler](https://github.com/GhaylStack/ghaylstack/blob/c8b4c31e7d06aa97d5cd678dcf9ffc72e8ff6918/src/Modules/Identity/Modules.Identity/Features/v1/Tokens/RefreshToken/RefreshTokenCommandHandler.cs)
- [JWT options](https://github.com/GhaylStack/ghaylstack/blob/c8b4c31e7d06aa97d5cd678dcf9ffc72e8ff6918/src/Modules/Identity/Modules.Identity/Authorization/Jwt/JwtOptions.cs)
- [Identity registration](https://github.com/GhaylStack/ghaylstack/blob/c8b4c31e7d06aa97d5cd678dcf9ffc72e8ff6918/src/Modules/Identity/Modules.Identity/IdentityModule.cs)
