---
title: "البريد وروابط الإجراءات"
description: "اضبط SMTP أو SendGrid وأنشئ رسائل سليمة وروابط تفتح الواجهة المقصودة."
section: "shared"
order: 50
---

## استخدم عقد البريد المشترك

توفر لبنة Mailing الدالة `IMailService.SendAsync(MailRequest, CancellationToken)`. يحمل `MailRequest` المستلمين والعنوان وجسم HTML والبديل النصي والمرسل الاختياري وحقول الرد وCC/BCC والمرفقات والترويسات. احقن الخدمة بدل إنشاء عميل مزود جديد في كل ميزة.

يختار `MailOptions.UseSendGrid` التنفيذ. عند تعطيله يستخدم SMTP عبر MailKit، وعند تفعيله يستخدم عميل SendGrid المشترك. يتغير النقل ويبقى عقد الرسالة الذي تستخدمه الوحدات نفسه.

## اضبط وسيلة الإرسال

| مفتاح الإعداد | الغرض |
| --- | --- |
| `MailOptions:From` و`DisplayName` | هوية المرسل الافتراضية |
| `MailOptions:Smtp:Host` و`Port` | عنوان SMTP ومنفذه |
| `MailOptions:Smtp:UserName` و`Password` | اعتماداته عند الحاجة |
| `MailOptions:Smtp:Security` | وضع حماية الاتصال |
| `MailOptions:UseSendGrid` | اختيار SendGrid |
| `MailOptions:SendGrid:ApiKey` | اعتماد المزود |

الوضع الافتراضي لـSMTP هو `StartTls`. قد يحتاج ملتقط البريد المحلي مثل Mailpit إلى `None`، بينما يستخدم اتصال TLS الضمني على منفذ المزود المناسب `SslOnConnect`. طابق الوضع مع الخادم الفعلي. لا تعطل حماية اتصال الإنتاج لمجرد إخفاء خطأ اتصال.

يعرض Aspire عنوان ملتقط البريد المحلي. استخدمه لمراجعة الرسائل التجريبية دون إرسالها إلى مستلمين حقيقيين. واحفظ الاعتمادات في User Secrets أو آلية أسرار الاستضافة.

## أنشئ HTML وبديله النصي

يرسل جسم HTML بنوع `text/html`. لذلك لا يصبح نص المستخدم آمنًا كـHTML تلقائيًا، ولا تضمن كتابة العنوان وحده تحوله إلى رابط قابل للضغط.

توفر `HtmlEmail` الدوال `Encode` و`Shell` و`LinkAction` و`Notice`. ترمز `LinkAction` مدخلاتها النصية والرابط وتنتج عنصر رابط. أما `Shell` فتقبل HTML داخليًا موثوقًا؛ يجب ترميز كل قيمة مستخدم قبل إدخالها فيه. أضف `MailRequest.TextBody` بديلًا مقروءًا للبرامج التي لا تعرض HTML.

عند إضافة رسالة إجراء، ابنِ جسمها عبر `HtmlEmail.LinkAction` وضع الوجهة نفسها في البديل النصي. خذ الوجهة من آلية اختيار الواجهة المعتمدة، ولا تعتمد على HTML عشوائي يرسله العميل.

## افتح التطبيق الصحيح

تعتمد روابط استعادة كلمة المرور وتأكيد البريد على `FrontendOptions`. تحدد `DefaultOrigin` عنوان الواجهة الاحتياطي، وتحدد `AllowedOrigins` العناوين التي يقبلها محلل الواجهات. يفرض API في الإنتاج عنوانًا مطلقًا صالحًا ببروتوكول HTTP أو HTTPS للقيمة الافتراضية.

عند فصل Admin عن Dashboard في عنوانين، سجّل العناوين المعنية. وإلا قد تصل الرسالة بنجاح لكن يفتح زرها التطبيق الخطأ. إعداد CORS واختيار وجهة رابط البريد أمران مختلفان؛ لا يغني أحدهما عن الآخر.

## اختبر الرسالة كاملة

ابدأ طلب استعادة أو تأكيد في بيئة التطوير، وافتح الرسالة الملتقطة. افحص المرسل والعنوان والنص العربي وHTML والبديل النصي، ثم اتبع الرابط. تحقق من التطبيق والمسار ومعالجة الرمز. لا تضع الرموز الحقيقية في تقارير الأخطاء أو الصور.

عند فشل الإرسال راجع المزود والخادم ووضع الحماية والاعتمادات. وعندما تصل رسالة برابط لا يعمل، راجع عناوين الواجهة والمسار الذي يستهلك الرمز. وللبريد الخلفي افحص طابور `email` و[مسار تنفيذ المهمة](background-jobs.md).

## مراجع التنفيذ

- [Mail options](https://github.com/GhaylStack/ghaylstack/blob/e9641636f591ae10d983db847f6fe73fd10736d5/src/BuildingBlocks/Mailing/MailOptions.cs)
- [Provider registration](https://github.com/GhaylStack/ghaylstack/blob/e9641636f591ae10d983db847f6fe73fd10736d5/src/BuildingBlocks/Mailing/Extensions.cs)
- [Message contract](https://github.com/GhaylStack/ghaylstack/blob/e9641636f591ae10d983db847f6fe73fd10736d5/src/BuildingBlocks/Mailing/MailRequest.cs)
- [HTML helpers](https://github.com/GhaylStack/ghaylstack/blob/e9641636f591ae10d983db847f6fe73fd10736d5/src/BuildingBlocks/Mailing/HtmlEmail.cs)
- [Frontend-origin validation](https://github.com/GhaylStack/ghaylstack/blob/e9641636f591ae10d983db847f6fe73fd10736d5/src/BuildingBlocks/Web/Extensions.cs)
