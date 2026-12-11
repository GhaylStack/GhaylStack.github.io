---
title: "أحداث التكامل وOutbox"
description: "أنشئ رسائل تكامل دائمة وافهم علاقتها بالمعاملة والمؤسسة وإعادة المحاولة."
section: "shared"
order: 40
---

## افصل حدث المجال عن حدث التكامل

ينتمي حدث المجال إلى سلوك الكيان داخل التطبيق. أما حدث التكامل فيعلن حقيقة مستقرة يحتاج مستهلك آخر الاستجابة لها. يعرّف `Eventing.Abstractions` العقود `IIntegrationEvent` و`IIntegrationEventHandler<T>` و`IEventBus` و`IOutboxWriter` حتى لا تحتاج الوحدة إلى تفاصيل الناقل.

استخدم حدث التكامل عندما ينبغي أن تستجيب وحدة أخرى لتغيير أعمال ذي معنى. وإذا احتاج المستخدم نتيجة فورية، فلا تحوّلها إلى حدث غير متزامن إلا مع تصميم واضح لحالة الانتظار واكتمال المعالجة.

## سجّل البنية مرة واحدة

يستدعي API والمهاجر `AddEventingCore` مرة واحدة. يملك `EventingDbContext` المشترك جداول Outbox وInbox. وتسجل الوحدة مستهلكيها عبر `AddIntegrationEventHandlers(typeof(MyModule).Assembly)` باستخدام نوع وحدتها الحقيقي.

لا تنشئ مخزن Outbox لكل وحدة؛ التصميم الحالي يمنع الاعتماد غير المقصود على آخر مخزن سجلته DI. يتضمن المهاجر مهيئ الأحداث لإنشاء جداولها مع بقية البنية.

المزود الافتراضي `InMemory`. ويوجد مزود `RabbitMQ` يمكن اختياره عبر `EventingOptions.Provider`. لا ينشئ اختيار الاسم وسيط الرسائل أو يثبت اكتمال إعداد بيئته.

## اربط النشر بمعاملة الأعمال

يفضل أن تستخدم الوحدة `IOutboxWriter.AddAsync` لتسليم حدث التكامل الدائم. يحفظ المخزن الحدث ومعرّفه ومؤسسته ومعرّف الارتباط وحالة الإرسال. وينضم إلى معاملة قاعدة بيانات محيطة متوافقة إذا كانت موجودة.

يعتمد الضمان على حدود المعاملة. حفظ سجل الأعمال والتزامه ثم كتابة رسالة Outbox منفصلة يترك فجوة عند توقف العملية بين الخطوتين. ضع الكتابتين داخل المعاملة المناسبة عبر بنية التخزين الموجودة، واختبر تراجعًا مقصودًا. لا يوفر النشر المباشر عبر `IEventBus` تسجيلًا دائمًا متزامنًا مع التزام سجل الأعمال.

## اجعل المستهلك يتحمل التكرار

تسليم Outbox من نوع «مرة واحدة على الأقل». قد تتكرر المحاولة، فلا تفترض وصول الحقيقة مرة واحدة فقط. يعمل Inbox افتراضيًا لدعم المعالجة غير المكررة. أما الأثر الخارجي فيحتاج أيضًا معرّف أعمال ثابتًا أو وسيلة تمنع تكراره.

تشغّل الإعدادات الافتراضية الخدمة كل 10 ثوانٍ بدفعة 100 رسالة وخمس محاولات قصوى. تبدأ مهلة إعادة المحاولة من 30 ثانية وتتضاعف حتى ساعة. وتستخدم PostgreSQL مهلة حجز 300 ثانية لمنع امتلاك مرسلين للدفعة نفسها. يمكن تعديل الخيارات؛ يجب أن تناسب مدة الحجز الزمن الفعلي للدفعة.

## احمل المؤسسة مع الحدث

يتضمن `IIntegrationEvent` سياق المؤسسة. تستبدل وحدة تعدد المؤسسات النطاق ومزود تعداد قواعد البيانات حتى تُنشأ المعالجات في مؤسسة الحدث وتُقرأ القواعد المخصصة أيضًا. إنشاء معالج يعتمد على المؤسسة قبل استعادتها قد يختار قاعدة غير صحيحة أو يعمل دون مؤسسة.

## تحقق من التسليم الفعلي

اختبر الالتزام والتراجع والاستقبال الصحيح وفشل المستهلك ثم الإعادة وعزل مؤسستين. راجع الرسائل المنقولة إلى الحالة الميتة بدل تجاهل انتهاء المحاولات. قد يعني تراكم Outbox توقف المرسل أو فشل المستهلك أو عدم إدراج قاعدة ضمن التعداد.

قارن [المهام الخلفية](background-jobs.md) إذا كان المطلوب عملًا مؤجلًا عاديًا، وراجع [التخزين](persistence.md) لفهم المعاملة المشتركة.

## مراجع التنفيذ

- [Eventing registration](https://github.com/GhaylStack/ghaylstack/blob/fa7b60f88571e04b3d927e082e794dcb8246dfe3/src/BuildingBlocks/Eventing/ServiceCollectionExtensions.cs)
- [Eventing defaults](https://github.com/GhaylStack/ghaylstack/blob/fa7b60f88571e04b3d927e082e794dcb8246dfe3/src/BuildingBlocks/Eventing/EventingOptions.cs)
- [Publish-side contract](https://github.com/GhaylStack/ghaylstack/blob/fa7b60f88571e04b3d927e082e794dcb8246dfe3/src/BuildingBlocks/Eventing.Abstractions/IOutboxWriter.cs)
- [Transactional outbox store](https://github.com/GhaylStack/ghaylstack/blob/fa7b60f88571e04b3d927e082e794dcb8246dfe3/src/BuildingBlocks/Eventing/Outbox/EfCoreOutboxStore.cs)
- [Tenant-aware dispatch registration](https://github.com/GhaylStack/ghaylstack/blob/fa7b60f88571e04b3d927e082e794dcb8246dfe3/src/Modules/Multitenancy/Modules.Multitenancy/MultitenancyModule.cs)
