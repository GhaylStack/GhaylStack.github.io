---
title: "إعدادات التطبيق"
description: "اربط ملفات الإعداد ومتغيرات البيئة بالقيم التي تقرؤها العمليات الفعلية."
section: "operations"
order: 1
---

## حدد العملية التي تقرأ الإعداد

تقرأ API ملف `appsettings.json` الأساسي وملف البيئة، ويمكن لمتغيرات البيئة تجاوز القيم المتداخلة. يربط DbMigrator ملفات إعداد API بمخرجاته، ويعيد تطبيق متغيرات البيئة بعد تحميلها. يستخدم إعداد قاعدة البيانات نفسه مع تشغيل خدمات أقل مما يشغله خادم API.

لـAppHost إعدادات مستقلة، ويمرر قيمًا محددة إلى الخدمات التابعة. وضع إعداد داخل ملف AppHost لا يجعله تلقائيًا إعدادًا لـAPI. كذلك تختلف متغيرات Vite أثناء التطوير عن ملف `/config.json` الذي تستخدمه الواجهة المنشورة.

## استخدم المفاتيح المدعومة

| الإعداد | متغير البيئة | الغرض |
| --- | --- | --- |
| `DatabaseOptions:ConnectionString` | `DatabaseOptions__ConnectionString` | الاتصال بـPostgreSQL |
| `DatabaseOptions:MigrationsAssembly` | `DatabaseOptions__MigrationsAssembly` | تجميعة ترحيلات EF |
| `CachingOptions:Redis` | `CachingOptions__Redis` | التخزين المؤقت والمفاتيح وخدمات Redis المرتبطة |
| `CachingOptions:KeyPrefix` | `CachingOptions__KeyPrefix` | فصل تطبيقات تشترك في Redis |
| `JwtOptions:SigningKey` | `JwtOptions__SigningKey` | سر توقيع الرموز |
| `FrontendOptions:DefaultOrigin` | `FrontendOptions__DefaultOrigin` | أصل Dashboard المستخدم في روابط البريد |
| `CorsOptions:AllowedOrigins:0` | `CorsOptions__AllowedOrigins__0` | أول أصل متصفح مسموح |
| `HangfireOptions:Password` | `HangfireOptions__Password` | كلمة مرور لوحة المهام |
| `Storage:Provider` | `Storage__Provider` | التخزين المحلي أو المزود المضبوط |

تمثل الشرطتان السفليتان تداخل الإعداد، ويحدد الرقم موضع العنصر في القائمة. مثال Bash لقيم غير سرية:

```sh
export FrontendOptions__DefaultOrigin='https://app.example.com'
export CorsOptions__AllowedOrigins__0='https://app.example.com'
```

لا يشكل هذان المتغيران إعداد إنتاج كاملًا.

## افهم التحقق عند الإقلاع

يشترط الإنتاج اتصال قاعدة البيانات وRedis ومفتاح JWT وأصل واجهة افتراضيًا مطلقًا بصيغة HTTP أو HTTPS. تضيف خيارات JWT وHangfire فحوصها الخاصة. يوقف نقص القيم الإقلاع عمدًا بدل اختيار بيانات التطوير بصمت.

تتحكم `FrontendOptions:AllowedOrigins` في الروابط الناتجة عن إجراءات الهوية، بينما تتحكم `CorsOptions:AllowedOrigins` في طلبات المتصفح بين الأصول. اضبط القائمتين لعناوين واجهاتك الفعلية؛ لا تغني إحداهما عن الأخرى. يعطل الإنتاج OpenAPI افتراضيًا ويفعّل تحديد المعدل؛ راجع [تجهيز الإنتاج](production.md) قبل تغيير السلوك.

## افصل موارد التطوير

لبيانات تطوير مستقلة، اضبط `LocalResources__Prefix` في عملية AppHost. تستخدم البادئة لفصل أحجام البيانات. يختار `LocalResources__Lifetime=Session` حاويات بعمر الجلسة، بينما يبقي الإعداد الافتراضي عمرها مستمرًا.

يفعّل `DevelopmentTools__PgAdmin=true` و`DevelopmentTools__RedisInsight=true` أدوات الإدارة عند التشغيل المحلي في بيئة Development فقط. لا يحتاج التخزين المؤقت إلى RedisInsight. وتغيير البادئة لا ينقل البيانات الموجودة؛ راجع [الترحيلات](migrations.md).

يعيد البناء قيد المراجعة تكوين أنظمة ملفات أدوات التشغيل المحلية لتجنب شحن الطبقات القديمة في المراحل النهائية. يزيل بناء pgAdmin 9.20 مثبّت pip العام وأرشيف إعادة تثبيته. يُترك مفتاح إرسال التحليلات في RedisInsight دون ضبط. قبل إعادة توزيع أي صورة راجع بصمة المنصة والتنبيهات المتبقية ومتطلبات توفير المصدر والإشعارات في THIRD-PARTY-NOTICES.md.

## تحقق من القيم الفعلية

ما زالت واجهة Compose المرفقة تستخدم متغيرات مثل `FSH_API_URL` و`FSH_ADMIN_URL` و`FSH_DASHBOARD_URL`. احتفظ بهذه الأسماء كما هي؛ يربطها الملف بإعدادات الخادم والواجهات، ويكسر تغييرها التجميلي هذا الربط.

افحص صياغة Compose باستخدام `docker compose config --quiet`، وراجع عنوان API العام في `/config.json` للواجهة، ثم اختبر الصحة والدخول. لا تنشر الإعدادات المحلولة كاملة في سجلات مشتركة لأنها قد تتضمن أسرارًا. يكتمل تغيير الإعداد بعد إعادة إنشاء العملية المتأثرة أو تشغيلها والتحقق من السلوك.

## المصادر والأدلة المرتبطة

[الإعدادات الأساسية](https://github.com/GhaylStack/ghaylstack/blob/7093c64dcd0aaef12a7598b7080b17d4cae63831/src/Host/GhaylStack.Api/appsettings.json)، و[إعدادات الإنتاج](https://github.com/GhaylStack/ghaylstack/blob/7093c64dcd0aaef12a7598b7080b17d4cae63831/src/Host/GhaylStack.Api/appsettings.Production.json)، و[اشتراطات الإقلاع](https://github.com/GhaylStack/ghaylstack/blob/7093c64dcd0aaef12a7598b7080b17d4cae63831/src/Host/GhaylStack.Api/Program.cs)، و[AppHost](https://github.com/GhaylStack/ghaylstack/blob/7093c64dcd0aaef12a7598b7080b17d4cae63831/src/Host/GhaylStack.AppHost/AppHost.cs)، و[ربط Compose](https://github.com/GhaylStack/ghaylstack/blob/7093c64dcd0aaef12a7598b7080b17d4cae63831/deploy/docker/docker-compose.yml). تابع إلى [البريد](mailing.md) أو [التخزين المؤقت](caching.md) أو [النشر](deployment.md).
