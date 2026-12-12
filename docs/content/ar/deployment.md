---
title: "النشر باستخدام Docker Compose"
description: "ابنِ الحاويات المرفقة ونفّذ التهيئة وتحقق من تطبيقات الويب المنشورة."
section: "operations"
order: 2
---

## جهّز مجلد النشر

يوجد ملف Compose في `deploy/docker`. يبني API والمهاجر وواجهتي الويب وصور الخدمات المساندة من شجرة المصدر. استخدم إصدارًا مراجعًا، واحتفظ بنسخ قاعدة البيانات والملفات وسجل النسخة المستخدمة.

```sh
cd deploy/docker
cp .env.example .env
```

انسخ المثال فقط عندما لا يوجد `.env`. قد يحتوي المشروع الناتج من `g` على ملف جاهز ببيانات محلية خاصة به؛ لا تستبدله. حرر القيم بصورة خاصة قبل تشغيل المجموعة. تفترض الأمثلة استخدام المكونات الافتراضية كاملة.

## اضبط الروابط والاعتماد والبريد

| القيم | أهميتها |
| --- | --- |
| `GHAYL_API_URL` و`GHAYL_ADMIN_URL` و`GHAYL_DASHBOARD_URL` | وصول المتصفح وإعدادات الواجهات والأصول المسموحة |
| `GHAYL_S3_PUBLIC_URL` | عنوان رفع وتنزيل موقع يمكن للمتصفح الوصول إليه |
| `JWT_SIGNING_KEY` و`SEED_ADMIN_PASSWORD` | المصادقة وحساب الجذر الأول |
| `HANGFIRE_USERNAME` و`HANGFIRE_PASSWORD` | الوصول إلى لوحة المهام |
| `POSTGRES_PASSWORD` و`REDIS_PASSWORD` و`RUSTFS_ACCESS_KEY` و`RUSTFS_SECRET_KEY` | بيانات الخدمات |
| `GHAYL_SMTP_*` و`GHAYL_MAIL_FROM` | نقل البريد وعنوان المرسل |

احتفظ بأسماء المتغيرات المرفقة، ومنها `GHAYL_*`، لأنها المدخلات الفعلية للملف. يفعّل المثال Mailpit؛ يبقى البريد محليًا إلى أن تضبط مزودًا فعليًا وتزيل ملف التشغيل `mail-catcher`. راجع [البريد](mailing.md).

## ابنِ الخدمات وشغّلها

```sh
docker compose config --quiet
docker compose up -d --build
docker compose ps --all
docker compose logs migrator
docker compose logs api
```

ينفذ المهاجر `apply --seed`، وتنتظر API نجاحه ونجاح تهيئة التخزين. من المتوقع خروج المهاجر بالرمز 0. لا تتضمن هذه المجموعة الإنتاجية بيانات Acme وGlobex التجريبية. يكون الدخول الأول بمستأجر `root` وبريد `admin@root.com` وكلمة المرور التي وضعتها في `SEED_ADMIN_PASSWORD`.

تثبت صورة API إصدار Chromium المطابق وتعمل بحساب غير جذري. يضيف Compose ملف seccomp الخاص بالطباعة. تحقق من دعم العزل في المضيف قبل اعتماد مخرجات PDF.

## النشر باستخدام Caddy وHTTPS تلقائيًا

يعيد [ملف بناء صور الصيانة](https://github.com/GhaylStack/ghaylstack/blob/f9c552ffd44e75c12d00747af4a31c101bb4f512/deploy/docker/maintenance/Dockerfile) في الإصدار 1.1.0 بناء Caddy 2.11.9 باعتماديات Go محدّثة، منها مراجعة محددة من Smallstep. سجّل بصمة الصورة المحلية مع رقم الإصدار، واختبر إصدار الشهادات وتجديدها في بيئة النشر.

تبدأ الصورة النهائية من Alpine وتنسخ الإعداد الافتراضي وصفحة الترحيب من صورة Caddy الأصلية. يميّز وسم الصورة هذا البناء المخصّص. تحدّث صورة RedisInsight الاختيارية مكتبتي qs وzlib. راجع الصورة كاملة وطبقاتها الموروثة قبل إعادة توزيعها.

**بدءًا من الإصدار 1.0.2** يتضمن غَيْل ملفي `deploy/docker/Caddyfile` و`docker-compose.https.yml` لتشغيل API وAdmin وDashboard وRustFS S3 على أربعة نطاقات بشهادات HTTPS تُجدَّد تلقائيًا. اضبط سجلات DNS ‏A/AAAA (عند توفر IPv6) وافتح المنفذين TCP 80/443، وأدخل النطاقات الحقيقية في `GHAYL_*_DOMAIN` وروابط HTTPS المطابقة في `GHAYL_*_URL` وبريد `GHAYL_ACME_EMAIL` والأسرار الآمنة في `deploy/docker/.env`.

```sh
cd deploy/docker
docker compose -f docker-compose.yml -f docker-compose.https.yml config --quiet
docker compose -f docker-compose.yml -f docker-compose.https.yml up -d --build
docker compose -f docker-compose.yml -f docker-compose.https.yml logs -f caddy
```

يصدر Caddy الشهادات ويجددها ويوجه HTTP إلى HTTPS، وتبقى منافذ الخدمات الخلفية على `127.0.0.1`، ويثق الخادم بعنوان البروكسي المحدد فقط. اضبط CORS للدومينات الصحيحة وحافظ على ترويسة `Host` لطلبات S3 الموقعة. لا تستخدم شهادات التطوير أو بيانات التجربة في الإنتاج، واختبر رفع الملفات وWebSocket والنسخ الاحتياطي.

[دليل Caddy وHTTPS الكامل](https://github.com/GhaylStack/ghaylstack/blob/f9c552ffd44e75c12d00747af4a31c101bb4f512/docs/DEPLOY-HTTPS.md). لا يشمل أرشيف 1.0.1 القديم هذه الملفات؛ يحتاج بروكسي خارجيًا.

## تحقق وحدّث بصورة مقصودة

افحص من المضيف `/health/live` و`/health/ready` في API و`/config.json` في الواجهتين. ثم استخدم الروابط الفعلية عبر HTTPS للدخول وإرسال البريد ورفع ملف وتنزيله وتوليد تقرير. تحقق من المؤسسة والصلاحيات، لا من رمز HTTP فقط.

قبل الترقية، احتفظ بنسخة احتياطية واختبر استعادتها. ابنِ الصور المراجعة وشغّل المهاجر صراحة قبل استبدال نسخ API، وسجل رمز خروجه. لا تفترض أن مهمة Compose المكتملة ستعمل مجددًا لمجرد إعادة تشغيل واجهة. خطط للرجوع في قاعدة البيانات بصورة منفصلة عن الرجوع لصورة التطبيق.

## المصادر والأدلة المرتبطة

[خدمات Compose](https://github.com/GhaylStack/ghaylstack/blob/f9c552ffd44e75c12d00747af4a31c101bb4f512/deploy/docker/docker-compose.yml)، و[قالب المتغيرات](https://github.com/GhaylStack/ghaylstack/blob/f9c552ffd44e75c12d00747af4a31c101bb4f512/deploy/docker/.env.example)، و[صورة API](https://github.com/GhaylStack/ghaylstack/blob/f9c552ffd44e75c12d00747af4a31c101bb4f512/src/Host/GhaylStack.Api/Dockerfile)، و[المهاجر](https://github.com/GhaylStack/ghaylstack/blob/f9c552ffd44e75c12d00747af4a31c101bb4f512/src/Host/GhaylStack.DbMigrator/Program.cs). تابع إلى [تجهيز الإنتاج](production.md) و[الترحيلات](migrations.md) و[المراقبة](observability.md).
