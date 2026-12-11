---
title: "أوامر g"
description: "مرجع أوامر CLI وخياراتها وإصداراتها ودلالات النجاح والتحذير."
section: "reference"
order: 1
---

## التشغيل بأداة المعاينة

تضيف معاينة 1.1.0 الأمر `g run`. عند استخدام أداة المعاينة المطابقة مع مشروع Aspire، تحقّق من المسار بالأمر `g run MyCompany --dry-run` ثم شغّل `g run MyCompany`. أوقف التشغيل بالضغط على Ctrl+C. تحفظ المشاريع الجديدة في المعاينة مفتاح توقيع التطوير في ملف API المستبعد من Git باسم `appsettings.Development.local.json`. أبقِه وملف Compose المسمّى `.env` خاصّين.

تثبّت الأوامر التالية الإصدار المنشور 1.0.2. استخدم `run-local.cmd` على Windows أو شغّل AppHost وفق [دليل البدء](quickstart.md).

## تثبيت الأداة وفحصها

اسم الحزمة هو `GhaylStack.CLI`، والأمر التنفيذي هو `g`. تستهدف النسخة الموثقة .NET 11، وهي حزمة مستقلة عن حزمة قالب المشاريع.

**قد يتوقّف بناء الإصدار 1.0.2 عند تدقيق NuGet.** أبقِ التدقيق مفعّلًا. [راجع التنبيهين وطريقة تشغيل المعاينة](quickstart.md).

استخدم ملف مستخدم جديدًا لتثبيت الحزمتين المنشورتين. إذا سبق أن ثبّتّ قوالب أخرى، [فتحقّق من الإصدار المستخدم](project-generation.md) قبل توليد المشروع.

```sh
dotnet tool install --global GhaylStack.CLI --version 1.0.2
dotnet new install GhaylStack.NET.StarterKit@1.0.2
g --help
g info
```

إذا كانت الأداة مثبتة، استخدم `dotnet tool update --global GhaylStack.CLI --version 1.0.2` لاختيار هذه النسخة. يعرض `g info` إصدار الأداة والقالب وSDK، ويحاول الاستعلام عن إصدارات NuGet. تعذر الاستعلام عبر الشبكة لا يعني أن التثبيت المحلي معطل.

## إنشاء تطبيق

```sh
g new MyCompany --output ./MyCompany --non-interactive
g new MyApi --no-frontend --no-aspire --git false
g new MobileDesk --mobile --skip-install
```

يسألك `g new` دون اسم عن اسم المشروع وإضافة Aspire والواجهات. عند تمرير الاسم مباشرة، يضم المشروع Aspire وواجهتي الويب ما لم تستبعدهما. الهاتف اختياري، ويجب أن يكون مجلد الإخراج فارغًا.

| الخيار | الأثر |
| --- | --- |
| `--output` أو `-o` | تحديد مجلد الإخراج |
| `--no-aspire` | استبعاد AppHost |
| `--no-frontend` | استبعاد Admin وDashboard |
| `--mobile` | إضافة عميل Expo |
| `--skip-install` | تجاوز تثبيت npm في واجهتي الويب |
| `--non-interactive` | استخدام الافتراضيات دون أسئلة، مع اشتراط الاسم |
| `--git false` | تجاوز تهيئة مستودع Git |
| `--dry-run` | عرض الاختيارات دون إنشاء ملفات |

يرفض المحلل الخيارات غير المعروفة. تخص خيارات مثل `--frontend false` أمر `dotnet new`، ولا تستخدم بالصيغة نفسها مع `g new`.

## ما الذي ينفذه أمر الإنشاء؟

يتأكد الأمر من وجود قالب متوافق، ويحتفظ بتثبيت أحدث أو تثبيت محلي. ثم يولد المشروع وأسرار التطوير وملف Compose `.env`، ويحاول تثبيت حزم npm وتهيئة Git، ويعرض الخطوات التالية.

قد يظهر فشل npm كتحذير دون أن يفشل `g new` كله. اقرأ المخرجات ونفّذ `npm ci` يدويًا عند الحاجة. نجاح التوليد يعني إنشاء الملفات؛ وتبقى عملية البناء والترحيل والتحقق من التطبيق خطوات مستقلة في [التشغيل السريع](quickstart.md).

## فحص بيئة التطوير

```sh
g doctor
```

يفحص Doctor أدوات .NET وGit وDocker وتثبيت القالب وبعض منافذ API وAspire. يعيد الرمز 1 عند الفشل، لكن وجود تحذير قد يبقي الرمز 0. لا يفحص Node أو npm أو كل منافذ الواجهات أو تشغيل الحاويات وقاعدة البيانات والطباعة. أكمل فحوص [المتطلبات](prerequisites.md).

قد يكون `g` اسمًا مستعارًا في الطرفية. افحص كيفية حل الأمر، وعدّل اسمك المستعار إن رغبت، أو استدعِ الملف التنفيذي بمساره الكامل. لا تعدل الأداة إعدادات الطرفية أو ملفاتها الشخصية.

## تحديث الأدوات والتطبيقات

ينفذ `g update` تحديث CLI العام وتثبيت أحدث قالب متاح من NuGet، ويعيد 1 إذا فشلت إحدى الخطوتين. يؤثر ذلك في أدواتك وفي المشاريع التي تولدها لاحقًا؛ ولا يدمج تغييرات القالب تلقائيًا في التطبيق الذي أنشأته سابقًا. راجع [الإصدارات والترقية](releases.md) عند تحديث تطبيق قائم.

## المصادر

[تسجيل الأوامر](https://github.com/GhaylStack/ghaylstack/blob/b8990e533c7f44ed6600815cbd8f89303c225a0c/src/Tools/CLI/Program.cs)، و[الإنشاء](https://github.com/GhaylStack/ghaylstack/blob/b8990e533c7f44ed6600815cbd8f89303c225a0c/src/Tools/CLI/Commands/NewCommand.cs)، و[الفحص](https://github.com/GhaylStack/ghaylstack/blob/b8990e533c7f44ed6600815cbd8f89303c225a0c/src/Tools/CLI/Commands/DoctorCommand.cs)، و[التحديث](https://github.com/GhaylStack/ghaylstack/blob/b8990e533c7f44ed6600815cbd8f89303c225a0c/src/Tools/CLI/Commands/UpdateCommand.cs)، و[هوية الحزمة](https://github.com/GhaylStack/ghaylstack/blob/b8990e533c7f44ed6600815cbd8f89303c225a0c/src/Tools/CLI/GhaylStack.CLI.csproj).
