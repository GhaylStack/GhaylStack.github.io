---
title: "طباعة PDF وChromium"
description: "ثبّت متصفح Playwright الخاص بـ.NET واختر الطباعة المحلية أو خدمة الطباعة الخاصة."
section: "operations"
order: 4
---

## افهم مسار الطباعة

تستخدم التقارير والفواتير HTML يطبعه Chromium بواسطة Microsoft.Playwright. تعتمد الفوترة عقد الطباعة المشترك. يعاد استخدام عملية المتصفح، بينما يحصل كل طلب على سياق طباعة مستقل، ويفعّل المصدر عزل Chromium صراحة.

الطباعة المحلية هي الافتراضية عند غياب إعدادي الخدمة الخارجية. لا يكفي تثبيت Chrome على النظام أو فتح موقع Chromium لتثبيت النسخة المطابقة للمشغل. استخدم المثبت الناتج من بناء مشروع .NET.

## ثبّت المتصفح المطابق

من نسخة المصدر:

```sh
dotnet build src/Host/GhaylStack.Api -c Release
pwsh src/Host/GhaylStack.Api/bin/Release/net11.0/playwright.ps1 install chromium
```

في Linux، جهّز مكتبات النظام بصلاحيات التهيئة المناسبة، ثم ثبّت المتصفح لحساب التشغيل:

```sh
pwsh src/Host/GhaylStack.Api/bin/Release/net11.0/playwright.ps1 install-deps chromium
pwsh src/Host/GhaylStack.Api/bin/Release/net11.0/playwright.ps1 install chromium
```

تحتاج الأوامر PowerShell 7. في مشروع `MyCompany` استبدل اسم المضيف في المسارين بـ`MyCompany.Api`. إذا استخدمت `PLAYWRIGHT_BROWSERS_PATH`، اضبط المجلد المطلق نفسه عند التثبيت والتشغيل، واسمح لحساب الخدمة بالقراءة والتنفيذ. لا تفترض استمرار توافق متصفح مثبّت عبر npm بعد تحديث إحدى الحزم.

## شغّل الطباعة على مضيف مناسب

يثبت Dockerfile الخاص بـAPI المتصفح ومكتباته ويستخدم حسابًا غير جذري. يربط Compose الملف `src/Modules/Reporting/chromium-seccomp.json`. حافظ على هذه الخصائص عند إعداد صورتك أو تعريف خدمتك.

| الإعداد | الافتراضي | الدور |
| --- | --- | --- |
| `Reporting:TimeoutSeconds` | 60 | مهلة الطباعة |
| `Reporting:MaxConcurrent` | 2 | سعة الطباعة لكل عملية |
| `Reporting:MaxFileBytes` | 8 MiB | حد ملف API الناتج |
| `Reporting:MemoryMiB` | 1152 | ميزانية الذاكرة المضبوطة للتقارير |

هذه حدود للتطبيق وليست ضمانًا لكفاية موارد المضيف. اختبر مستندات تمثل الاستخدام الفعلي وطلبات متزامنة. يجب أن تسمح Linux بمتصفح معزول. ما زالت الطباعة المحلية على Fargate غير مدعومة في الإصدار الموثق.

## استخدم خدمة الطباعة الخاصة

يمكن تشغيل `GhaylStack.PdfWorker` التجريبي على مضيف Linux خاص يدعم Chromium. ابنِ المشروع واستخدم مثبت Playwright الموجود في مخرجاته. قدّم الخدمة مباشرة عبر HTTPS موثوق، واضبط سرها في `PdfWorker__Token`.

اضبط في API كلا المتغيرين `Reporting__PdfWorkerUrl=https://print.internal.example:8443/pdf` و`Reporting__PdfWorkerToken` باستخدام السر نفسه، واستبدل اسم المضيف التوضيحي. يتطلب الرمز 32 محرفًا أبجديًا رقميًا على الأقل؛ وتناسبه قيمة عشوائية سداسية عشرية من 64 محرفًا.

تقبل الخدمة HTML حتى 16 MiB، وتتحقق من رمز Bearer وتشترط HTTPS. تغادر بيانات المستند API إلى المضيف الخاص؛ حافظ على تطابق المراجعة، واقصر الاتصال على خدمة التطبيق. لا تنشئ الأداة المضيف أو TLS، ولم يتحقق نشرها على AWS.

## تحقق من المخرجات وعالج الفشل

اطبع فاتورة وتقريرًا متعدد الصفحات بالعربية والإنجليزية عبر التطبيق. افحص اتصال الحروف والمبالغ والعناوين وترقيم الصفحات والخطوط وصلاحيات المؤسسة. تحقق من إمكان العثور على المتصفح بعد إعادة التشغيل، وسجل المراجعة والبيئة المختبرتين.

يرجح أن يعني غياب المتصفح اختلاف المشغل أو مجلد التثبيت؛ أما أخطاء الصلاحيات والعزل فتحتاج ضبط المضيف. لا تجعل إلغاء العزل طريقة الإصلاح الافتراضية. يفشل طلب الطباعة إذا تعثرت الخدمة الخاصة دون التحول إلى خدمة أخرى. إزالة إعداديها تعيد الوضع المحلي عندما يسمح المضيف به.

## المصادر

[المتصفح المشترك](https://github.com/GhaylStack/ghaylstack/blob/fa7b60f88571e04b3d927e082e794dcb8246dfe3/src/Modules/Reporting/Modules.Reporting/Rendering/SharedChromium.cs)، و[تنفيذ الطباعة](https://github.com/GhaylStack/ghaylstack/blob/fa7b60f88571e04b3d927e082e794dcb8246dfe3/src/Modules/Reporting/Modules.Reporting/Rendering/PrintRenderers.cs)، و[الحدود](https://github.com/GhaylStack/ghaylstack/blob/fa7b60f88571e04b3d927e082e794dcb8246dfe3/src/Modules/Reporting/Modules.Reporting/ReportingOptions.cs)، و[نقطة الخدمة](https://github.com/GhaylStack/ghaylstack/blob/fa7b60f88571e04b3d927e082e794dcb8246dfe3/src/Host/GhaylStack.PdfWorker/Program.cs)، و[دليل النشر](https://github.com/GhaylStack/ghaylstack/blob/fa7b60f88571e04b3d927e082e794dcb8246dfe3/docs/PDF-DEPLOYMENT.md).
