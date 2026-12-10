---
title: "الجلسات والتحقق بخطوتين"
description: "فعّل TOTP وراجع الجلسات النشطة وافهم أثر إلغاء الجلسة على تحديث الدخول."
section: "security"
order: 30
---

## تفعيل تطبيق التحقق على مرحلتين

توفر Identity مسارات TOTP للمستخدم المصادق عليه تحت `/api/v1/identity`. تنشئ `POST /2fa/enroll` السر المشترك أو تجدده وتعيد بيانات التسجيل ومنها رابط `otpauth://`. اعرضه داخل رحلة إعداد حساب صاحبه فقط.

بدء التسجيل لا يفعّل التحقق الثنائي وحده. تتحقق `POST /2fa/verify` من رمز التطبيق ذي الستة أرقام وتفعّل الخاصية عند النجاح. بعد التفعيل، يمرر طلب إصدار رمز الدخول الكود في `twoFactorCode`. توفر الوحدة أيضًا عملية تعطيل؛ اتبع أمرها وأداة تحققها بدل تعديل قاعدة البيانات مباشرةً.

اختبر الرحلة كاملة: اطلب التسجيل، وامسح الرمز أو أدخل السر، وأكد كودًا صالحًا، ثم اخرج وسجل الدخول بالعامل الثاني. ظهور QR وحده ليس إثباتًا لنجاح التفعيل.

## ماذا يسجل النظام عن الجلسة؟

يحاول إصدار الرموز إنشاء `UserSession` بالمستخدم وبصمة رمز التحديث وعنوان IP ووكيل المستخدم والانتهاء ومعلومات العميل المستخرجة. تعرض `SessionService` الجلسات غير الملغاة وغير المنتهية بترتيب آخر نشاط في العرض الذاتي.

تفحص الخدمة المؤسسة قبل القراءة. ولا يستطيع المستخدم عرض جلسات شخص آخر بمجرد استبدال المعرّف. توجد مسارات إدارية منفصلة لمراجعة مستخدم أو المؤسسة وتحمل صلاحياتها الخاصة.

## مسارات الجلسات الموجودة

| المسار تحت `/api/v1/identity` | الغرض |
| --- | --- |
| `GET /sessions/me` | عرض جلسات المتصل النشطة |
| `DELETE /sessions/{sessionId}` | إلغاء جلسة يملكها المتصل |

تحتاج المسارات صلاحيات `IdentityPermissions.Sessions` المناسبة. قد يعيد الإلغاء 204 عند النجاح أو 404 إذا لم تعثر العملية على الهدف. الإلغاء الإداري مسار آخر، ولا ينبغي استخدامه بدل الخدمة الذاتية لمجرد معرفة الواجهة معرّف المستخدم.

تقيّد قائمة المؤسسة حجم الصفحة؛ يعود الحجم إلى 50 عندما يكون خارج المجال 1–200. استخدم ترقيم الصفحات والإجمالي المرسل من الخادم بدل افتراض أن طلبًا واحدًا يعرض كل الجلسات.

## أثر الإلغاء على تحديث الدخول

يسجل الإلغاء حالة الجلسة ومن ألغاها والسبب. يفحص معالج تحديث الرموز حالة الجلسة ويرفض تحديث جلسة ملغاة. ويحدّث تدوير الرمز بصمة التحديث وتاريخ الانتهاء في الجلسة الموجودة.

لا تفترض أن إلغاء جلسة عادية يبطل فورًا كل رمز وصول JWT سبق إصداره. يفحص الكود حالة الجلسة عند التحديث، بينما يتضمن تحقق JWT فحص إلغاء مباشرًا منفصلًا لمنح الانتحال. اربط توقعات تأمين الحساب بعمر الرمز وسلوك خروج العميل الفعلي.

إنشاء الجلسة في معالج الدخول محاولة غير حاسمة لنجاحه؛ قد ينجح الدخول مع تسجيل تحذير عند فشلها. راجع الترحيلات ومخزن الجلسات إذا كان المستخدمون يدخلون باستمرار دون الظهور في قائمتها.

## تحقق من عميلين

سجل الدخول في ملفي متصفح منفصلين، وحدد الجلستين، وألغِ إحداهما ثم حاول تحديث الدخول منها. تأكد من بقاء الجلسة الأخرى وفق نوع العملية المختارة. أعد التجربة بحساب لا يملك صلاحية الإلغاء وبمعرّف جلسة من مؤسسة أخرى.

اختبر رمز TOTP خاطئًا وآخر صحيحًا، وتأكد من عدم تفعيل الخاصية قبل التحقق. استخدم حسابات مصطنعة ولا تسجل أسرار التحقق أو الرموز في تقرير الفحص. يشرح [دليل المصادقة](authentication.md) العقود، ويغطي [دليل الهوية](identity.md) إدارة الحسابات.

## مراجع التنفيذ

- [Enrollment endpoint](https://github.com/GhaylStack/ghaylstack/blob/e9641636f591ae10d983db847f6fe73fd10736d5/src/Modules/Identity/Modules.Identity/Features/v1/TwoFactor/Enroll/EnrollTwoFactorEndpoint.cs)
- [Enrollment verification](https://github.com/GhaylStack/ghaylstack/blob/e9641636f591ae10d983db847f6fe73fd10736d5/src/Modules/Identity/Modules.Identity/Features/v1/TwoFactor/VerifyEnroll/VerifyEnrollTwoFactorEndpoint.cs)
- [Session service](https://github.com/GhaylStack/ghaylstack/blob/e9641636f591ae10d983db847f6fe73fd10736d5/src/Modules/Identity/Modules.Identity/Services/SessionService.cs)
- [Current sessions endpoint](https://github.com/GhaylStack/ghaylstack/blob/e9641636f591ae10d983db847f6fe73fd10736d5/src/Modules/Identity/Modules.Identity/Features/v1/Sessions/GetMySessions/GetMySessionsEndpoint.cs)
- [Refresh session validation](https://github.com/GhaylStack/ghaylstack/blob/e9641636f591ae10d983db847f6fe73fd10736d5/src/Modules/Identity/Modules.Identity/Features/v1/Tokens/RefreshToken/RefreshTokenCommandHandler.cs)
- [JWT validation behavior](https://github.com/GhaylStack/ghaylstack/blob/e9641636f591ae10d983db847f6fe73fd10736d5/src/Modules/Identity/Modules.Identity/Authorization/Jwt/ConfigureJwtBearerOptions.cs)
