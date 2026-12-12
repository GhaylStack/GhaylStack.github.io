---
title: "التشغيل السريع"
description: "شغّل نسخة المصدر أو مشروعك المولد وتحقق من اتصال واجهتي الويب بالخادم."
section: "getting-started"
order: 3
---

## إنشاء تطبيق بالإصدار 1.1.0

ثبّت [أداة غيل والقالب 1.1.0](/downloads/) في ملف مستخدم جديد. استخدم مجلد عمل خارج مجلد التنزيل كي يتمكن المشروع من جلب اعتمادياته.

تحقّق من الإصدار بالأمر `g --version` واعرض القوالب المثبّتة بتنفيذ `dotnet new uninstall` دون معاملات. تأكّد أن إصدار الأداة والقالب الوحيد لغيل هو 1.1.0.

شغّل Docker وأكمل [المتطلبات](prerequisites.md). نفّذ الأوامر من مجلد العمل. اضغط Ctrl+C لإيقاف الخدمات.

```sh
g new MyCompany
g run MyCompany --dry-run
g run MyCompany
```

## شاهد الخطوات أو جرّب مباشرة

شاهد [شرح خطوات التشغيل في دقيقة](/start/?lang=ar)، مع الأوامر القابلة للنسخ والنص الكامل. ويمكنك فتح [التجربة التفاعلية](/demo/?lang=ar) دون تثبيت أو حساب: تذاكر وموافقات وكتالوج وتخصيص هوية ببيانات توضيحية. تعمل التجربة داخل متصفحك وتحفظ تعديلاتك محليًا؛ ولا تتصل بخادم API أو قاعدة بيانات فعلية. مدّة الفيديو هي مدّة الشرح، أما التثبيت الأول فيعتمد على الجهاز والاتصال.

## تشغيل Windows بأمر واحد

في **الإصدار 1.1.0** افتح CMD ونفّذ `run-local.cmd`، أو شغّل `.\run-local.ps1` من PowerShell. يفحص السكربت ‎.NET 11 وnpm وDocker Desktop، ويصلح مسار Docker للجلسة الحالية فقط، ثم يثبّت الحزم اللازمة ويشغّل Aspire.

```powershell
.\run-local.ps1 -CheckOnly
.\run-local.ps1 -TrustDevCertificate
```

الروابط الافتراضية: [Admin](http://localhost:5173) لإدارة المنصة، و[Dashboard](http://localhost:5174) لعمل المؤسسة، و[Aspire](https://localhost:15888) عبر HTTPS؛ تجد عنوان API الفعلي داخل Aspire. يُفعّل `-WebHttps` تشفير واجهتي Vite اختياريًا، لكن روابط RustFS المحلية الموقعة عبر HTTP قد يُحظر استخدامها. استخدم [نشر Caddy](deployment.md) لتشفير جميع الخدمات. [دليل Windows وحل المشكلات](https://github.com/GhaylStack/ghaylstack/blob/f46ca14700a1e87a8edc99824a01825b878041b1/docs/WINDOWS-LOCAL.md).

## اختر مسارات مشروعك

أكمل [المتطلبات](prerequisites.md) وشغّل Docker. تعطيك الطريقتان بيئة محلية متشابهة، لكن اسم الحل والمضيف يختلف:

| نقطة البداية | الحل | AppHost |
| --- | --- | --- |
| نسخة مصدر غيل | `src/GhaylStack.slnx` | `src/Host/GhaylStack.AppHost` |
| مشروع مولد باسم MyCompany | `src/MyCompany.slnx` | `src/Host/MyCompany.AppHost` |

يحافظ الاستنساخ على أسماء غيل الأصلية. استخدم [إنشاء المشاريع](project-generation.md) للحصول على أسماء تطبيقك. نفّذ الأوامر التالية من جذر المشروع المناسب.

## تشغيل إصدار 1.1.0 من المصدر

```sh
git clone https://github.com/GhaylStack/ghaylstack.git
cd ghaylstack
git checkout --detach f46ca14700a1e87a8edc99824a01825b878041b1
npm ci --prefix clients/admin
npm ci --prefix clients/dashboard
dotnet build src/GhaylStack.slnx -c Release
pwsh src/Host/GhaylStack.Api/bin/Release/net11.0/playwright.ps1 install chromium
dotnet run --project src/Host/GhaylStack.AppHost --launch-profile https
```

تختار هذه الخطوات مصدر الإصدار 1.1.0. لاستخدام الإصدار السابق اختر `git checkout v1.0.2` بدلًا من ذلك. تثبيت المتصفح مخصص لطباعة PDF؛ راجع [دليل الطباعة](pdf.md) لمكتبات Linux وحساب التشغيل المناسب.

إذا ظهر الخطأ `MSB5002` عند البناء لأن جلب أداة Aspire لأول مرة عبر DNX تجاوز مهلة 120 ثانية، فنفّذ الأمر التالي من جذر المستودع وبملف مستخدم .NET نفسه.

```sh
dotnet dnx --yes aspire.cli@17.0.1 -- --version
```

بعد ظهور رقم الإصدار أعد تنفيذ أمر البناء الذي تعثّر. إذا تعذّر جلب الأداة، راجع رسالة الخطأ وتحقّق من إمكانية الوصول إلى مصادر NuGet المضبوطة.

## إنشاء تطبيق بالإصدار السابق 1.0.2

**تنبيه عند بناء الإصدار 1.0.2.** نجح توليد المشروع بالحزمتين المنشورتين، لكن البناء بالإعدادات الافتراضية توقّف لأن تدقيق NuGet أبلغ عن [NU1902](https://github.com/advisories/GHSA-47j5-f64q-w7xc) و[NU1903](https://github.com/advisories/GHSA-jhxf-6qff-p2jg) وعومل التحذيران كخطأين. أبقِ التدقيق مفعّلًا. لتجربة الاعتماديات المحدّثة، [شغّل مصدر الإصدار f46ca14](#تشغيل-إصدار-110-من-المصدر).

استخدم ملف مستخدم جديدًا لتثبيت الحزمتين المنشورتين. إذا سبق أن ثبّتّ قوالب أخرى، [فتحقّق من الإصدار المستخدم](project-generation.md) قبل توليد المشروع.

```sh
dotnet tool install --global GhaylStack.CLI --version 1.0.2
dotnet new install GhaylStack.NET.StarterKit@1.0.2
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

[تسلسل بدء الخدمات](https://github.com/GhaylStack/ghaylstack/blob/f46ca14700a1e87a8edc99824a01825b878041b1/src/Host/GhaylStack.AppHost/AppHost.cs)، و[تعليمات المشروع الناتج](https://github.com/GhaylStack/ghaylstack/blob/f46ca14700a1e87a8edc99824a01825b878041b1/README-template.md)، و[نقاط فحص الصحة](https://github.com/GhaylStack/ghaylstack/blob/f46ca14700a1e87a8edc99824a01825b878041b1/src/BuildingBlocks/Web/Health/HealthEndpoints.cs). تابع إلى [الإعدادات](configuration.md) أو [إضافة ميزة](add-feature.md).
