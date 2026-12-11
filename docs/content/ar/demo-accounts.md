---
title: "حسابات التطوير التجريبية"
description: "استكشف إدارة الجذر وأدوار المؤسسات وبيانات العرض، وافهم اختلافها عن حسابات النشر."
section: "getting-started"
order: 5
---

## جرّب المتصفح دون حساب

للاستكشاف السريع، افتح [التجربة التفاعلية على الموقع](/demo/?lang=ar). إنها محاكاة مستقلة ببيانات توضيحية، ولا تحتاج إلى كلمات المرور أدناه. يمكنك إنشاء تذكرة وتعديل حالتها، واتخاذ قرار موافقة، وتصفح الكتالوج وتغيير الهوية. تبقى التغييرات في هذا المتصفح، ويمكن إعادة بيانات البداية من زر إعادة التجربة. لا تختبر هذه المحاكاة مصادقة الخادم أو الصلاحيات أو عزل المؤسسات؛ تحتاج تلك الوظائف إلى التشغيل الفعلي الموثق في بقية هذه الصفحة. شاهد أيضًا [شرح التشغيل المحلي](/start/?lang=ar).

## انتظر اكتمال بيانات العرض

ينفذ التشغيل الافتراضي عبر Aspire الأمر `apply --seed` ثم `seed-demo` قبل بدء API. تنشئ الخطوة الثانية Acme وGlobex وبيانات توضيحية، وتضبط حسابات العرض وفق `Seed:DemoPassword`. القيمة الافتراضية في بيئة التطوير هي `Password123!`.

هذه بيانات دخول معلنة للتطوير في بيئة محلية معزولة. ينفذ نشر Compose الإنتاجي المعتاد `apply --seed` فقط، ويستخدم `SEED_ADMIN_PASSWORD` الذي تحدده لحساب مدير الجذر الأول؛ ولا ينشئ مساحة العرض نفسها.

## اختر الحساب والمستأجر معًا

| الواجهة | المستأجر | الحساب | الغرض |
| --- | --- | --- | --- |
| اختيار الحساب في Admin | `root` | `superadmin@root.com` | مشغل المنصة |
| Admin | `root` | `admin@root.com` | مدير مستأجر الجذر |
| Dashboard | `acme` | `admin@acme.com` | إدارة Acme |
| Dashboard | `acme` | `manager@acme.com` | دور المدير |
| Dashboard | `acme` | `support@acme.com` | دور الدعم |
| Dashboard | `acme` | `alice@acme.com` | عضو أساسي |
| Dashboard | `globex` | `admin@globex.com` | إدارة Globex |
| Dashboard | `globex` | `dave@globex.com` | عضو أساسي |

تستخدم حسابات `root` لوحة Admin، بينما تستخدم حسابات Acme وGlobex لوحة Dashboard. يرفض الخادم دخول حساب الجذر عبر Dashboard بالرمز `403`؛ راجع [المصادقة](authentication.md).

بعد `seed-demo` الافتراضي، تستخدم الحسابات كلمة مرور العرض المشتركة. لا تجمع بريد Acme مع معرّف مستأجر Globex؛ دور المستخدم لا يلغي حدود المؤسسة.

## جرّب سيناريو قابلًا للتكرار

افتح لوحة المشغل وراجع حالة تجهيز المستأجرين. ثم افتح Acme وGlobex في ملفي متصفح منفصلين حتى لا تتداخل الرموز والتفضيلات المحفوظة.

افحص الكتالوج والتذاكر والمحادثة في Acme. قارن مدير المؤسسة بحساب الدعم أو العضو الأساسي؛ ينبغي أن تعكس القوائم والإجراءات الصلاحيات الفعلية. بدّل اللغة والمظهر، ثم تأكد من بقاء المؤسسة الصحيحة مختارة. يشرح [دليل الصلاحيات](authorization.md) الفرق بين إخفاء عنصر القائمة والتحقق من الوصول داخل الخادم.

تحتوي Acme على أمثلة أكثر، وGlobex على بيانات أقل. تنشئ التهيئة بيانات اشتراك توضيحية مباشرة؛ وجودها لا يثبت حدوث عملية دفع خارجية.

## تنفيذ التهيئة يدويًا

عند العمل دون AppHost، اضبط قاعدة تطوير مؤقتة ونفّذ الترحيلات أولًا. يستخدم المثال صيغة متغيرات Bash:

```sh
DOTNET_ENVIRONMENT=Development dotnet run --project src/Host/GhaylStack.DbMigrator -- apply --seed
DOTNET_ENVIRONMENT=Development dotnet run --project src/Host/GhaylStack.DbMigrator -- seed-demo
```

في PowerShell اضبط `$env:DOTNET_ENVIRONMENT='Development'` قبل الأوامر. استبدل `GhaylStack` باسم مشروعك المولد عند الحاجة. يستخدم المضيف الطرفي `DOTNET_ENVIRONMENT`؛ ولا يكفي ضبط `ASPNETCORE_ENVIRONMENT` وحده لتعريف بيئته بأنها تطويرية.

## شخّص تعثر الدخول

إذا ملأ اختيار الحساب الحقول ولم ينجح الدخول، راجع اكتمال التهيئة ومعرّف المستأجر وعنوان API قبل إعادة ضبط قاعدة البيانات. قد تختلف كلمة مرور حساب الجذر بعد `apply --seed` عن حالته بعد `seed-demo`. تعيد التهيئة استخدام السجلات الموجودة وقد تضبط كلمات المرور؛ لكنها ليست طريقة لاستعادة نسخة من بيانات عدّلتها.

تتحقق التجربة حين تصادق API على الحساب المختار وتعيد بيانات المؤسسة الصحيحة. ظهور نافذة اختيار الحسابات لا يثبت أيًا من ذلك وحده.

## المصادر والأدلة المرتبطة

[تهيئة بيانات العرض](https://github.com/GhaylStack/ghaylstack/blob/f46ca14700a1e87a8edc99824a01825b878041b1/src/Host/GhaylStack.DbMigrator/DemoSeed/DemoSeeder.cs)، و[حسابات Admin](https://github.com/GhaylStack/ghaylstack/blob/f46ca14700a1e87a8edc99824a01825b878041b1/clients/admin/src/pages/login.demo-accounts.ts)، و[حسابات Dashboard](https://github.com/GhaylStack/ghaylstack/blob/f46ca14700a1e87a8edc99824a01825b878041b1/clients/dashboard/src/pages/login.demo-accounts.ts)، و[تنفيذ أوامر الترحيل](https://github.com/GhaylStack/ghaylstack/blob/f46ca14700a1e87a8edc99824a01825b878041b1/src/Host/GhaylStack.DbMigrator/Program.cs). تابع إلى [المستأجرين](tenants.md) و[الجلسات](sessions.md).
