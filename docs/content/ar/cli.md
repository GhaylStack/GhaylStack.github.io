---
title: "أوامر g"
description: "مرجع أوامر CLI وخياراتها وإصداراتها ودلالات النجاح والتحذير."
section: "reference"
order: 1
---

## تثبيت الأداة 1.1.0 وتشغيل المشروع

ثبّت [أداة غيل والقالب 1.1.0](/downloads/) في ملف مستخدم جديد. استخدم مجلد عمل خارج مجلد التنزيل كي يتمكن المشروع من جلب اعتمادياته.

تحقّق من الإصدار بالأمر `g --version` واعرض القوالب المثبّتة بتنفيذ `dotnet new uninstall` دون معاملات. تأكّد أن إصدار الأداة والقالب الوحيد لغيل هو 1.1.0.

```sh
g --help
g info
g new MyCompany
g run MyCompany --dry-run
g run MyCompany
```

استخدم `g run` مع مشروع يتضمن Aspire. اضغط Ctrl+C لإيقافه. تحفظ الأداة مفتاح التطوير في ملف إعدادات API المستبعد من Git باسم `appsettings.Development.local.json`. أبقِه وملف Compose المسمّى `.env` خاصّين.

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

[تسجيل الأوامر](https://github.com/GhaylStack/ghaylstack/blob/f46ca14700a1e87a8edc99824a01825b878041b1/src/Tools/CLI/Program.cs)، و[الإنشاء](https://github.com/GhaylStack/ghaylstack/blob/f46ca14700a1e87a8edc99824a01825b878041b1/src/Tools/CLI/Commands/NewCommand.cs)، و[الفحص](https://github.com/GhaylStack/ghaylstack/blob/f46ca14700a1e87a8edc99824a01825b878041b1/src/Tools/CLI/Commands/DoctorCommand.cs)، و[التحديث](https://github.com/GhaylStack/ghaylstack/blob/f46ca14700a1e87a8edc99824a01825b878041b1/src/Tools/CLI/Commands/UpdateCommand.cs)، و[هوية الحزمة](https://github.com/GhaylStack/ghaylstack/blob/f46ca14700a1e87a8edc99824a01825b878041b1/src/Tools/CLI/GhaylStack.CLI.csproj).
