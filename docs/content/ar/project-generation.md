---
title: "إنشاء مشروعك"
description: "اختر CLI أو dotnet new، وافهم خيارات التوليد، وتحقق من الحل الناتج."
section: "getting-started"
order: 4
---

تستخدم هذه الأوامر حزمتَي 1.0.2 المنشورتين. لتجربة معاينة 1.1.0 اتبع [خطوات تشغيل المصدر](quickstart.md).

## اختر طريقة الإنشاء

استخدم `g` للإنشاء الموجّه وتجهيز إعدادات التطوير. واستخدم `dotnet new` للتعامل المباشر مع القالب، بما في ذلك بيانات التواصل والبريد. تنشئ الطريقتان ملفات من قالب غيل؛ أما استنساخ Git فينتج نسخة من مشروع غيل نفسه.

**قد يتوقّف بناء الإصدار 1.0.2 عند تدقيق NuGet.** أبقِ التدقيق مفعّلًا. [راجع التنبيهين وطريقة تشغيل المعاينة](quickstart.md).

استخدم ملف مستخدم جديدًا لهذا المثال. قد تستخدم الأداة المنشورة قالبًا أحدث أو قالبًا مثبّتًا من مجلد محلي. بعد تنفيذ أمرَي التثبيت، تحقّق من إصدار الأداة عبر `g --version`. لعرض القوالب المثبّتة شغّل `dotnet new uninstall` من دون معاملات. قبل تشغيل `g new` تأكّد من وجود قالب واحد فقط لغيل ومن أن إصدار الأداة والقالب هو 1.0.2. احتفظ بالإصدارات الأخرى في ملف مستخدم منفصل.

```sh
dotnet tool install --global GhaylStack.CLI --version 1.0.2
dotnet new install GhaylStack.NET.StarterKit@1.0.2
g new MyCompany --non-interactive
```

## استخدم القالب مباشرة

```sh
dotnet new install GhaylStack.NET.StarterKit@1.0.2
dotnet new ghaylstack -n MyCompany -o MyCompany
cd MyCompany
```

الاسم المختصر `ghayl` متاح أيضًا. يستبدل القالب اسم المصدر في أسماء الحلول ومسارات المشاريع ومساحات الأسماء، ويضع README مخصصًا للتطبيق الناتج. يستبعد أدوات حزم القالب وسير عمل GitHub ومخرجات التطوير؛ لذلك لن تجد في تطبيقك مشروع CLI الأصلي أو مشروع تغليف القالب.

## حدد المكونات المطلوبة

| المطلوب | خيار CLI | خيار القالب المباشر |
| --- | --- | --- |
| استبعاد Aspire | `--no-aspire` | `--aspire false` |
| استبعاد واجهتي الويب | `--no-frontend` | `--frontend false` |
| إضافة عميل الهاتف الاختياري | `--mobile` | `--mobile true` |
| تأجيل تثبيت حزم الويب | `--skip-install` | تنفذ npm بصورة مستقلة |
| تأجيل استعادة NuGet | يؤجلها CLI عند التوليد | `--skipRestore true` |
| تجاوز تهيئة Git | `--git false` | لا تنفذ تهيئة Git الخاصة بـCLI |

يتحقق CLI بدقة من أسماء الخيارات؛ لذلك صيغة `g new MyCompany --aspire false` ليست صحيحة له. لإنشاء خادم فقط استخدم `g new MyApi --no-frontend --no-aspire`، ثم اضبط الخدمات المستقلة قبل تشغيل المهاجر وAPI.

يدعم القالب المباشر أيضًا `--contactEmail` و`--contactUrl` و`--mailFrom`. اعرض `dotnet new ghaylstack --help` للتأكد من الخيارات المتاحة في النسخة المثبتة.

## افهم الإعدادات المولدة

يولد CLI مفتاح JWT خاصًا بتطوير المشروع، وينشئ `deploy/docker/.env` ببيانات اعتماد عشوائية وروابط محلية عندما يتوفر ملف المثال. يخص هذا الملف تلك النسخة؛ راجعه قبل النشر واحتفظ به خارج commits.

قبل مشاركة المشروع، راجع الملفات المعدّة للحفظ وسجل Git بحثًا عن بيانات اعتماد التطوير. افحص خصوصًا إعدادات تطوير API في المشاريع المولّدة بالأداة المنشورة. احتفظ بالمفاتيح الفعلية محليًا وبدّل أي بيانات اعتماد انكشفت. تستخدم المشاريع الجديدة في المعاينة الملف المستبعد من Git المسمّى `appsettings.Development.local.json`.

لا ينفذ `dotnet new` المباشر خطوات توليد الأسرار الخاصة بـCLI. وفي الطريقتين تحتاج نطاقات الإنتاج وإرسال البريد وهوية التطبيق وبيانات التشغيل إلى ضبط. راجع [الإعدادات](configuration.md) و[النشر](deployment.md) قبل تحويل المشروع إلى خدمة فعلية.

## تحقق من الناتج

```sh
dotnet build src/MyCompany.slnx -c Release
```

توقع وجود الحل ومشاريع المضيف بالأسماء الجديدة. ومع الخيارات الافتراضية، تحقق من وجود `clients/admin` و`clients/dashboard`. إذا ظهرت ملاحظة عن فشل npm، نفّذ `npm ci` في كل عميل، ثم تابع مسار المشروع المولد في [التشغيل السريع](quickstart.md).

استخدم مجلد إخراج فارغًا؛ يرفض CLI الكتابة إلى مجلد غير فارغ. يبدأ الاسم بحرف لاتيني، ويقبل الحروف والأرقام والنقاط والشرطات والشرطة السفلية مع التحقق من الأسماء المحجوزة. يعرض `--dry-run` الاختيارات دون إنشاء ملفات، لكنه لا يبني التطبيق ولا يثبت صحة تشغيله.

## المصادر

[تعريف القالب](https://github.com/GhaylStack/ghaylstack/blob/d6db87f010eb9bbe80ce5b0cb218b1adc243a595/.template.config/template.json)، و[أمر التوليد](https://github.com/GhaylStack/ghaylstack/blob/d6db87f010eb9bbe80ce5b0cb218b1adc243a595/src/Tools/CLI/Commands/NewCommand.cs)، و[التحقق من الأسماء](https://github.com/GhaylStack/ghaylstack/blob/d6db87f010eb9bbe80ce5b0cb218b1adc243a595/src/Tools/CLI/Infrastructure/ProjectNameValidator.cs)، و[إرشادات التغليف](https://github.com/GhaylStack/ghaylstack/blob/d6db87f010eb9bbe80ce5b0cb218b1adc243a595/DEVELOPMENT.md).
