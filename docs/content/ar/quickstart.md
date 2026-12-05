---
title: "التشغيل السريع"
description: "شغّل نسخة المصدر أو مشروعك المولد وتحقق من اتصال واجهتي الويب بالخادم."
section: "getting-started"
order: 3
---

## شاهد الخطوات أو جرّب مباشرة

شاهد [شرح خطوات التشغيل في دقيقة](/start/?lang=ar)، مع الأوامر القابلة للنسخ والنص الكامل. ويمكنك فتح [التجربة التفاعلية](/demo/?lang=ar) دون تثبيت أو حساب: تذاكر وموافقات وكتالوج وتخصيص هوية ببيانات توضيحية. تعمل التجربة داخل متصفحك وتحفظ تعديلاتك محليًا؛ ولا تتصل بخادم API أو قاعدة بيانات فعلية. مدّة الفيديو هي مدّة الشرح، أما التثبيت الأول فيعتمد على الجهاز والاتصال.

## Windows بأمر واحد — تحديث 1.0.2 قيد التحضير

تضيف [تغييرات Windows وHTTPS قيد المراجعة](https://github.com/GhaylStack/ghaylstack/pull/7) مشغّلًا يفحص ‎.NET 11 وNode وnpm وDocker ويصلح مسار Docker للجلسة ويثبّت التبعيات عند الحاجة ويشغّل Aspire. **الأرشيف المنشور 1.0.1 لا يحتوي السكربت حتى الآن**؛ استخدم أوامر التشغيل اليدوي أدناه لذلك الإصدار.

في نسخة المصدر التي تتضمن التحديث:

```powershell
.\run-local.ps1 -CheckOnly
.\run-local.ps1 -TrustDevCertificate
```

يمكن استخدام `run-local.cmd` من CMD، وخيار `-WebHttps` لتشغيل الواجهتين محليًا عبر HTTPS. قد يمنع المتصفح طلبات RustFS الموقعة عبر HTTP في هذا الوضع. [دليل Windows وحل المشكلات](https://github.com/GhaylStack/ghaylstack/blob/feat/windows-one-command-https-caddy/docs/WINDOWS-LOCAL.md).

## اختر مسارات مشروعك

أكمل [المتطلبات](prerequisites.md) وشغّل Docker. تعطيك الطريقتان بيئة محلية متشابهة، لكن اسم الحل والمضيف يختلف:

| نقطة البداية | الحل | AppHost |
| --- | --- | --- |
| نسخة مصدر غيل | `src/GhaylStack.slnx` | `src/Host/GhaylStack.AppHost` |
| مشروع مولد باسم MyCompany | `src/MyCompany.slnx` | `src/Host/MyCompany.AppHost` |

يحافظ الاستنساخ على أسماء غيل الأصلية. استخدم [إنشاء المشاريع](project-generation.md) للحصول على أسماء تطبيقك. نفّذ الأوامر التالية من جذر المشروع المناسب.

## تشغيل نسخة المصدر

```sh
git clone https://github.com/GhaylStack/ghaylstack.git
cd ghaylstack
git checkout v1.0.1
npm ci --prefix clients/admin
npm ci --prefix clients/dashboard
dotnet build src/GhaylStack.slnx -c Release
pwsh src/Host/GhaylStack.Api/bin/Release/net11.0/playwright.ps1 install chromium
dotnet run --project src/Host/GhaylStack.AppHost --launch-profile https
```

يحدد الوسم الإصدار الموثق بدل الاعتماد على محتوى الفرع الافتراضي بعد تحديثه. تثبيت المتصفح مخصص لطباعة PDF؛ راجع [دليل الطباعة](pdf.md) لمكتبات Linux وحساب التشغيل المناسب.

## تشغيل التطبيق المولد

لإنشاء تطبيق بالخيارات الافتراضية:

```sh
dotnet tool install --global GhaylStack.CLI --version 1.0.0
g new MyCompany
cd MyCompany
dotnet build src/MyCompany.slnx -c Release
pwsh src/Host/MyCompany.Api/bin/Release/net11.0/playwright.ps1 install chromium
dotnet run --project src/Host/MyCompany.AppHost --launch-profile https
```

يحاول CLI تنفيذ `npm ci` لكلتا الواجهتين. إذا ظهر تحذير npm، أو استخدمت `--skip-install`، نفّذ أمري npm الواردين في المثال الأول قبل التشغيل. المشروع المنشأ بخيار `--no-aspire` يحتاج خدمات مضبوطة بصورة مستقلة وتنفيذ الترحيل قبل API؛ لا ينطبق عليه أمر AppHost أعلاه.

## تابع الإقلاع داخل Aspire

افتح رابط لوحة Aspire الذي يظهر في الطرفية. يبني AppHost أو يشغّل PostgreSQL وValkey وRustFS، ويهيئ حاوية الملفات، ثم يشغّل ترحيل قاعدة البيانات وتهيئة بيانات العرض. تنتظر API اكتمال مهام التهيئة التي تعتمد عليها، وتنتظر واجهتا React بدء API.

من الطبيعي أن تتوقف مهمة الترحيل بعد نجاحها؛ ليست خدمة دائمة. إذا بقيت API منتظرة، افتح سجلات المهمة السابقة لها. راجع [حل المشكلات](troubleshooting.md) قبل إزالة الحاويات أو أحجام البيانات.

## تحقق من الجلسة الأولى

افتح الروابط المعروضة في Aspire. يستخدم Admin افتراضيًا `http://localhost:5173`، ويستخدم Dashboard العنوان `http://localhost:5174`. اختر الحساب المناسب من [حسابات التطوير](demo-accounts.md) لإدارة الجذر أو الدخول إلى مؤسسة تجريبية.

تحقق من `/health/live` و`/health/ready` على عنوان API الظاهر. يفحص الأول استجابة العملية، ويعيد الثاني 200 فقط عندما تنجح فحوص الاعتماد المسجلة. افتح Acme وGlobex في ملفي متصفح مستقلين، وتحقق من اسم المؤسسة، وبدّل العربية والإنجليزية، ثم حمّل صفحة تذاكر أو كتالوج. ظهور إطار الصفحة وحده لا يثبت الاتصال بالخادم.

أوقف AppHost باستخدام `Ctrl+C`. تبقى أحجام البيانات، ويستخدم الإعداد الافتراضي عمر حاويات مستمرًا؛ راجع Docker إذا احتجت إيقاف حاويات بقيت تعمل. اختر عمر الجلسة صراحة للبيئات المؤقتة.

## المصادر والخطوة التالية

[تسلسل بدء الخدمات](https://github.com/GhaylStack/ghaylstack/blob/0c3f240225453a945dd9dab3c43df26d3a7fab2f/src/Host/GhaylStack.AppHost/AppHost.cs)، و[تعليمات المشروع الناتج](https://github.com/GhaylStack/ghaylstack/blob/0c3f240225453a945dd9dab3c43df26d3a7fab2f/README-template.md)، و[نقاط فحص الصحة](https://github.com/GhaylStack/ghaylstack/blob/0c3f240225453a945dd9dab3c43df26d3a7fab2f/src/BuildingBlocks/Web/Health/HealthEndpoints.cs). تابع إلى [الإعدادات](configuration.md) أو [إضافة ميزة](add-feature.md).
