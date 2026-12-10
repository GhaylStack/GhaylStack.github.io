---
title: "الصحة والسجلات والمراقبة"
description: "ميّز الحياة عن الجاهزية، واضبط إرسال التتبعات والمقاييس والسجلات فعليًا."
section: "operations"
order: 5
---

## اختر الإشارة المناسبة

يجمع غيل السجلات المنظمة مع أدوات OpenTelemetry. محليًا، يعرض Aspire موارد الخدمات للوصول من الطلب المتعثر إلى سجلات العملية وتتبعاتها. في النشر الفعلي، تختار أنت جامع البيانات ووجهة المراقبة وتشغلهما.

استخدم السجل لحدث محدد، والتتبع للعمل المرتبط بطلب، والمقاييس للسلوك عبر الزمن، ونقاط الصحة لاتخاذ قرار الإتاحة. خلو شاشة التتبعات لا يثبت خمول التطبيق؛ قد يكون الإرسال معطلًا أو الوجهة غير متاحة.

## ميّز الحياة عن الجاهزية

| النقطة | ما الذي تفحصه؟ | الاستجابة |
| --- | --- | --- |
| `/health/live` | استجابة العملية دون الاعتماديات | 200 مع بيانات الصحة |
| `/health/ready` | فحوص الاعتماديات المسجلة | 200 عند Healthy، و503 خلاف ذلك |

تعيد الجاهزية تفاصيل الفحوص ومددها حتى مع 503، فيستطيع المشغل تحديد الفحص المتعثر. تسمح نقاط الصحة بطلبات دون مصادقة وتتجاوز تحديد المعدل داخل التطبيق؛ حدد إتاحتها الشبكية عند واجهة النشر.

```sh
curl -i https://api.example.com/health/ready
```

استبدل العنوان التوضيحي، واقرأ جسم الاستجابة إلى جانب رمزها. تختلف عملية تستجيب مع تعطل PostgreSQL عن عملية لا تستجيب أصلًا.

## فعّل إرسال OTLP صراحة

تفعّل ملفات API الأساسية والإنتاجية أدوات القياس، لكنها تعطل مرسل OTLP المضبوط في الإعدادات. أحد المسارات المدعومة هو متغيرات بيئة عملية API:

```sh
export OTEL_SERVICE_NAME='mycompany-api'
export OTEL_EXPORTER_OTLP_ENDPOINT='https://collector.example.com:4317'
export OTEL_EXPORTER_OTLP_PROTOCOL='grpc'
```

استخدم عنوان جامع البيانات وبروتوكوله وثقته الفعلية. يتعرف التنفيذ إلى وجود المتغير القياسي `OTEL_EXPORTER_OTLP_ENDPOINT` ويفعّل الإرسال رغم تعطيل العلم في الإعدادات. يمرر Aspire المتغيرات القياسية لمستقبله أثناء التشغيل المحلي.

بدلًا من ذلك، اضبط `OpenTelemetryOptions__Exporter__Otlp__Enabled=true` مع `Endpoint` و`Protocol` في عملية API. يربط Compose المرفق سطر endpoint في `.env` بعنوان الإعداد فقط؛ أضف علم التفعيل أو مرر متغير OTEL القياسي إلى حاوية API. ملء السطر وحده لا يفعّل المرسل المضبوط.

## راقب القياسات المفيدة

تسجل المنصة أدوات HTTP وبيئة التشغيل وقاعدة البيانات والتخزين المؤقت وبعض الوحدات. ولتتبع Mediator والمهام مفاتيح مستقلة. تُرشح نصوص SQL وأوامر Redis افتراضيًا عبر `OpenTelemetryOptions:Data`؛ ولا يعني ذلك أن كل سجل مخصص خالٍ من المعلومات الحساسة.

يستخدم مرسل المقاييس فترة 10 ثوانٍ، ما لم يحدد `OTEL_METRIC_EXPORT_INTERVAL` قيمة موجبة بالمللي ثانية. اترك وقتًا للإرسال ومعالجة الجامع قبل تفسير الرسم الفارغ. افحص إعدادات Serilog ووجهة سجلات OTLP أيضًا؛ نجاح التتبعات لا يثبت وصول السجلات البعيدة.

## تحقق من المسار كاملًا

نفّذ طلبًا مصادقًا عليه داخل التطبيق، وسجل وقته وهوية الخدمة، ثم ابحث عنه في الوجهة المنتظرة. تأكد من تغير المقاييس تحت حمل صغير مضبوط. أعد تشغيل API وتحقق من استمرار تسمية الخدمة بصورة يسهل ربطها.

عند الحوادث، اربط تعثر الطلب بالجاهزية وحالة الترحيل وسجلات الاعتماديات. سجل سياق النشر والمستأجر دون نسخ الرموز أو محتويات التقارير. راجع [المهام الخلفية](background-jobs.md) و[التدقيق](auditing.md) للإشارات الخاصة بهما.

## المصادر

[تنفيذ فحوص الصحة](https://github.com/GhaylStack/ghaylstack/blob/d6db87f010eb9bbe80ce5b0cb218b1adc243a595/src/BuildingBlocks/Web/Health/HealthEndpoints.cs)، و[تسجيل المراقبة](https://github.com/GhaylStack/ghaylstack/blob/d6db87f010eb9bbe80ce5b0cb218b1adc243a595/src/BuildingBlocks/Web/Observability/OpenTelemetry/Extensions.cs)، و[خياراتها](https://github.com/GhaylStack/ghaylstack/blob/d6db87f010eb9bbe80ce5b0cb218b1adc243a595/src/BuildingBlocks/Web/Observability/OpenTelemetry/OpenTelemetryOptions.cs)، و[سجلات الإنتاج](https://github.com/GhaylStack/ghaylstack/blob/d6db87f010eb9bbe80ce5b0cb218b1adc243a595/src/Host/GhaylStack.Api/appsettings.Production.json)، و[بيئة Compose](https://github.com/GhaylStack/ghaylstack/blob/d6db87f010eb9bbe80ce5b0cb218b1adc243a595/deploy/docker/docker-compose.yml).
