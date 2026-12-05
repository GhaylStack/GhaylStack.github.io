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
| `FSH_API_URL` و`FSH_ADMIN_URL` و`FSH_DASHBOARD_URL` | وصول المتصفح وإعدادات الواجهات والأصول المسموحة |
| `FSH_S3_PUBLIC_URL` | عنوان رفع وتنزيل موقع يمكن للمتصفح الوصول إليه |
| `JWT_SIGNING_KEY` و`SEED_ADMIN_PASSWORD` | المصادقة وحساب الجذر الأول |
| `HANGFIRE_USERNAME` و`HANGFIRE_PASSWORD` | الوصول إلى لوحة المهام |
| `POSTGRES_PASSWORD` و`REDIS_PASSWORD` و`RUSTFS_ACCESS_KEY` و`RUSTFS_SECRET_KEY` | بيانات الخدمات |
| `FSH_SMTP_*` و`FSH_MAIL_FROM` | نقل البريد وعنوان المرسل |

احتفظ بأسماء المتغيرات المرفقة، ومنها `FSH_*`، لأنها المدخلات الفعلية للملف. يفعّل المثال Mailpit؛ يبقى البريد محليًا إلى أن تضبط مزودًا فعليًا وتزيل ملف التشغيل `mail-catcher`. راجع [البريد](mailing.md).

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

## أضف واجهة TLS

**الإصدار المنشور 1.0.1:** لا يشمل Compose وكيلًا عكسيًا لشهادات HTTPS؛ اضبطه خارجيًا لهذا الإصدار. **تحديث 1.0.2 قيد التحضير:** يضيف [ملفات Caddy وCompose](https://github.com/GhaylStack/ghaylstack/pull/7). لا تعمل أوامره مع أرشيف 1.0.1 القديم.

في نسخة المصدر التي تتضمن ملفات Caddy، أضف سجلات DNS وافتح المنفذين TCP 80 و443، واضبط النطاقات الأربعة والأسرار الآمنة في `deploy/docker/.env` ثم نفذ:

```sh
docker compose -f docker-compose.yml -f docker-compose.https.yml config --quiet
docker compose -f docker-compose.yml -f docker-compose.https.yml up -d --build
```

ترتبط منافذ الخدمات وS3 محليًا على `127.0.0.1`، ويدير Caddy إصدار الشهادات وتجديدها وتحويل HTTP إلى HTTPS عبر شبكة Docker خاصة. يستخدم الخادم الترويسات المُوجّهة من عنوان بروكسي موثوق فقط. اضبط CORS على دومينات الواجهتين، واحفظ ترويسة Host في طلبات S3 الموقعة. [دليل HTTPS الكامل](https://github.com/GhaylStack/ghaylstack/blob/feat/windows-one-command-https-caddy/docs/DEPLOY-HTTPS.md).


## تحقق وحدّث بصورة مقصودة

افحص من المضيف `/health/live` و`/health/ready` في API و`/config.json` في الواجهتين. ثم استخدم الروابط الفعلية عبر HTTPS للدخول وإرسال البريد ورفع ملف وتنزيله وتوليد تقرير. تحقق من المؤسسة والصلاحيات، لا من رمز HTTP فقط.

قبل الترقية، احتفظ بنسخة احتياطية واختبر استعادتها. ابنِ الصور المراجعة وشغّل المهاجر صراحة قبل استبدال نسخ API، وسجل رمز خروجه. لا تفترض أن مهمة Compose المكتملة ستعمل مجددًا لمجرد إعادة تشغيل واجهة. خطط للرجوع في قاعدة البيانات بصورة منفصلة عن الرجوع لصورة التطبيق.

## المصادر والأدلة المرتبطة

[خدمات Compose](https://github.com/GhaylStack/ghaylstack/blob/0c3f240225453a945dd9dab3c43df26d3a7fab2f/deploy/docker/docker-compose.yml)، و[قالب المتغيرات](https://github.com/GhaylStack/ghaylstack/blob/0c3f240225453a945dd9dab3c43df26d3a7fab2f/deploy/docker/.env.example)، و[صورة API](https://github.com/GhaylStack/ghaylstack/blob/0c3f240225453a945dd9dab3c43df26d3a7fab2f/src/Host/GhaylStack.Api/Dockerfile)، و[المهاجر](https://github.com/GhaylStack/ghaylstack/blob/0c3f240225453a945dd9dab3c43df26d3a7fab2f/src/Host/GhaylStack.DbMigrator/Program.cs). تابع إلى [تجهيز الإنتاج](production.md) و[الترحيلات](migrations.md) و[المراقبة](observability.md).
