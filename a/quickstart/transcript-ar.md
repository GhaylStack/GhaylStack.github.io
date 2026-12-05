# شرح التشغيل في دقيقة

هذا شرح توضيحي صامت مدته 60 ثانية، وليس تسجيلًا لتثبيت نُفّذ خلال دقيقة. تعتمد مدة التثبيت الفعلية على الجهاز والاتصال.

## 00:00 — شرح التشغيل في دقيقة

غيل على جهازك شرح خطوات التشغيل في دقيقة

## 00:05 — جهّز بيئة التطوير

جهّز .NET 11 وNode.js وGit، وشغّل Docker. تثبيت متصفح PDF يحتاج PowerShell 7.

## 00:12 — ثبّت أداة إنشاء المشاريع

١. ثبّت أداة غيل لإنشاء المشاريع GhaylStack.CLI 1.0.0

```sh
dotnet tool install --global GhaylStack.CLI --version 1.0.0
```

## 00:19 — أنشئ مشروعك

٢. أنشئ مشروعك باسم MyCompany ثم ادخل مجلده.

```sh
g new MyCompany
cd MyCompany
```

## 00:26 — ابنِ المشروع وجهّز الطباعة

٣. ابنِ المشروع وثبّت متصفح طباعة PDF.

```sh
dotnet build src/MyCompany.slnx -c Release
pwsh src/Host/MyCompany.Api/bin/Release/net11.0/playwright.ps1 install chromium
```

## 00:38 — شغّل البيئة المحلية

٤. شغّل AppHost لبدء البيئة المحلية.

```sh
dotnet run --project src/Host/MyCompany.AppHost --launch-profile https
```

## 00:47 — افتح الواجهات المحلية

افتح رابط Aspire الظاهر في الطرفية. انتظر التهيئة، ثم افتح Admin أو Dashboard.

## 00:54 — ابدأ بتجربة عملية

جرّب حسابات التطوير واستكشف التذاكر والكتالوج. الأوامر الكاملة في دليل التشغيل.

## ملاحظات التشغيل

المتطلبات: ‎.NET SDK 11.0.100، وإصدار Node.js متوافق مع `^20.19.0 || >=22.13.0`، وGit، ومحرك Docker لحاويات Linux يعمل، وPowerShell 7 لتثبيت متصفح PDF. راجع [دليل المتطلبات](../../docs/ar/prerequisites/) لإعداد الشهادة ومكتبات Linux.

يحاول CLI تثبيت حزم الواجهتين. إذا ظهر تحذير npm أو استُخدم `--skip-install`، نفّذ الأمرين التاليين قبل تشغيل AppHost:

```sh
npm ci --prefix clients/admin
npm ci --prefix clients/dashboard
```

تنطبق هذه الخطوات على الخيارات الافتراضية للمشروع. المشروع المنشأ بخيار `--no-aspire` يحتاج مسار إعداد مستقل.

حسابات الجذر تستخدم Admin. حسابات Acme وGlobex تستخدم Dashboard. افتح [حسابات التطوير](../../docs/ar/demo-accounts/) و[دليل التشغيل الكامل](../../docs/ar/quickstart/) للتحقق من الاتصال بالخادم.
