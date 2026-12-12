---
title: "متطلبات التطوير"
description: "جهّز SDK وأدوات الواجهات والحاويات ومتصفح الطباعة قبل التشغيل الأول."
section: "getting-started"
order: 2
---

## اختيار محرك الحاويات

جرّبنا Docker Engine مباشرة على Linux دون الحاجة إلى Desktop. إذا كان Podman مثبتًا أيضًا فنفّذ `export ASPIRE_CONTAINER_RUNTIME=docker` في جلسة التشغيل. على Windows تحقّق من أهلية مؤسستك وفق ترخيص Docker Desktop واستخدم وضع حاويات Linux. لا يزال تشغيل محرك مستقل داخل WSL2 بحاجة إلى تحقق عملي.

على Windows اختر مسارات قصيرة للمشروع وذاكرة NuGet المؤقتة. إذا ظهر الخطأ MSB3106 لملف موجود في مسار طويل، اضبط `NUGET_PACKAGES` في الجلسة الحالية على مجلد قصير المسار قابل للكتابة، ثم أعد استعادة الحزم والبناء.

## طابق الأدوات مع ملفات المشروع

نفّذ فحص الإصدارات من جذر المشروع؛ يختار .NET إصدار SDK وفق أقرب ملف `global.json`. نجاح الأمر في مجلد آخر قد يعني استخدام إصدار مختلف.

| الأداة | متطلب هذه المراجعة | أمر التحقق |
| --- | --- | --- |
| .NET SDK | `11.0.101` مع قبول أحدث تصحيح ضمن `latestPatch` ومنع الإصدارات التجريبية | `dotnet --version` |
| Node.js | تسمح الواجهات بـ `^20.19.0 \|\| >=22.13.0`؛ اختر إصدار LTS متوافقًا ومدعومًا | `node --version` |
| npm | متاح مع Node، مع الالتزام بملفات القفل | `npm --version` |
| Git | للاستنساخ والمساهمة المعتادة | `git --version` |
| Docker | محرك يعمل بوضع حاويات Linux | `docker info` |
| Compose | مطلوب لمسار النشر باستخدام Compose | `docker compose version` |

يثبت المشروع Aspire 17 وMicrosoft.Playwright 1.65.2 مركزيًا. تجهيز البيئة ليس مناسبة لتحديث الحزم منفردة؛ ابدأ بالإصدارات المثبتة حتى تستطيع مقارنة نتيجة التشغيل بالمصدر.

## جهّز Docker والوصول إلى الشبكة

يبني AppHost صورة PostgreSQL 18.7 المرفقة، ويشغل Valkey وRustFS. يحتاج التشغيل الأول الوصول إلى مستودعات الحزم وصور الحاويات ومصادر البناء المستخدمة في ملفات Docker. إذا منع الوكيل أو الشبكة تنزيل أحد المكونات، فقد تبقى API في حالة انتظار. افحص الحاوية المتعثرة قبل تعديل كود التطبيق.

وصفة PostgreSQL موثقة لبيئة Linux/amd64. اختبر الصورة صراحة على معمارية مختلفة. اترك المنفذين 5173 و5174 لواجهتي React. يستخدم ملف HTTPS في AppHost المنفذ 15888 للوحة Aspire، وتظل الروابط التي تعرضها اللوحة مرجعك لعناوين الخدمات الفعلية.

## جهّز HTTPS والحزم

وثّق شهادة التطوير على الأنظمة التي تدعم الأمر:

```sh
dotnet dev-certs https --trust
npm ci --prefix clients/admin
npm ci --prefix clients/dashboard
dotnet restore src/GhaylStack.slnx
```

تخص هذه المسارات نسخة مصدر غيل. في المشروع المولد باسم `MyCompany` يصبح مسار الحل `src/MyCompany.slnx`. تجاوز أوامر الواجهات فقط إذا ولّدت المشروع دونها. يحافظ `npm ci` على شجرة التبعيات المسجلة في ملف القفل لكل عميل.

## ثبّت متصفح الطباعة

تستخدم طباعة PDF مشغل Playwright الخاص بـ.NET. ابنِ API ثم استخدم المثبت الناتج بواسطة PowerShell 7، وأمره `pwsh`:

```sh
dotnet build src/Host/GhaylStack.Api -c Release
pwsh src/Host/GhaylStack.Api/bin/Release/net11.0/playwright.ps1 install chromium
```

تحتاج Linux أيضًا مكتبات النظام اللازمة للمتصفح، كما يشرح [دليل الطباعة](pdf.md). يجب أن يستطيع حساب التشغيل قراءة مجلد المتصفح. تثبيت متصفح اختبارات الويب موضح على نحو مستقل في [الاختبارات](testing.md).

## تحقق من جاهزية البداية

إذا ثبّت CLI، يفحص `g doctor` أدوات .NET وGit وDocker والقالب وبعض المنافذ. لا يفحص Node أو npm، ولا يثبت إمكان إقلاع الحاويات؛ لذلك راجع الجدول أيضًا. يقبل فحصه العام SDK من الإصدار الرئيسي 11 فما فوق، بينما يحسم `global.json` الإصدار الذي تقبله هذه النسخة.

النتيجة المتوقعة هنا هي SDK مطابق، ومحرك Docker يستجيب، واستعادة حزم ناجحة. لم تتحقق بعد من ترحيل قاعدة البيانات أو تسجيل الدخول. انتقل إلى [التشغيل السريع](quickstart.md).

## المصادر

[اختيار SDK](https://github.com/GhaylStack/ghaylstack/blob/f9c552ffd44e75c12d00747af4a31c101bb4f512/global.json)، و[حزم Admin](https://github.com/GhaylStack/ghaylstack/blob/f9c552ffd44e75c12d00747af4a31c101bb4f512/clients/admin/package.json)، و[حزم Dashboard](https://github.com/GhaylStack/ghaylstack/blob/f9c552ffd44e75c12d00747af4a31c101bb4f512/clients/dashboard/package.json)، و[الحزم المركزية](https://github.com/GhaylStack/ghaylstack/blob/f9c552ffd44e75c12d00747af4a31c101bb4f512/src/Directory.Packages.props)، و[فحوص doctor](https://github.com/GhaylStack/ghaylstack/blob/f9c552ffd44e75c12d00747af4a31c101bb4f512/src/Tools/CLI/Commands/DoctorCommand.cs)، و[دليل PostgreSQL](https://github.com/GhaylStack/ghaylstack/blob/f9c552ffd44e75c12d00747af4a31c101bb4f512/deploy/docker/postgres/README.md).
