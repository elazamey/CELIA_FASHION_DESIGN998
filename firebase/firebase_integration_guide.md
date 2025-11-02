# Blueprint: تكامل Firebase مع متجر CELIA (React + FastAPI)

## تمهيد: أهداف CELIA ونطاق التكامل

يهدف متجر CELIA إلى تمكين تجربة شراء متكاملة، سريعة، وآمنة عبر الويب، بالاعتماد على واجهة React حديثة، وCloud Firestore لإدارة البيانات الموثّقة ذات الاستعلامات المرنة، وFirebase Authentication لضمان الهوية، وFirebase Storage لتخزين صور المنتجات، مع واجهة خلفية مبنية على FastAPI لخدمة الوظائف الإدارية والعمليات الحسّاسة. والنتيجة هي بنية ثلاثية الطبقات واضحة: واجهة أمامية تفاعلية تعتمد على الاشتراك اللحظي (real-time)، وطبقة بيانات وثائقية قابلة للتوسّع، وواجهة خلفية للتحكّم الإداري والتنفيذ الآمن لعمليات حسّاسة.

يعتمد هذا التصميم على أساس Firestore في نموذج البيانات، بما يضمن توازن الأداء، والقدرة على النمو، وسهولة الاستعلام عبر الوثائق والمجموعات الفرعية، مع قواعد أمان تضبط الوصول على مستوى الوثيقة والمجموعة[^3]. ستُنظّم البيانات عبر مجموعات أساسية مثل users وproducts وcart وorders، مع فهرسة دقيقة لضمان الاستجابة العالية في الواجهة. ستُستخدم الاشتراكات اللحظية لتحديثات السلة والطلبات، ما يعزز تجربة المستخدم ويقلّل الحاجة إلى تحديثات يدوية. كما ستُعتمد خدمات Firebase Authentication عبر البريد/كلمة المرور وتمكين Google OAuth لتوفير تجربة دخول مألوفة ومريحة، مع قابلية التوسّع لإضافة مزودين لاحقًا[^2].

تقوم الواجهة الخلفية (FastAPI) بدور الوصي على الصلاحيات، عبر Firebase Admin SDK، للتحقق من الرموز المميزة (ID tokens) والمصادقة على العمليات الحسّاسة مثل إدارة الطلبات والمنتجات، مع middleware موحّد يضمن اتساق السلوك عبر المسارات. ستُستخدم اعتمادات حساب الخدمة (Service Account) لإتاحة الوصول الإداري الآمن إلى موارد Firebase ضمن سياسات أمنية واضحة[^1].

وأخيرًا، تغطي خطة التنفيذ في هذا الدليل تكوين Firebase، تصميم قواعد الأمان والفهرسة، بناء مخطط البيانات وتجربة Real-time، تهيئة المصادقة وحماية المسارات، تحسين صور المنتجات وتقديمها عبر شبكة توصيل المحتوى (CDN)، تكامل React SDK، تكامل الواجهة الخلفية FastAPI، ثم إجراءات الاختبار والنشر والمراقبة. الهدف هو إطلاق منتج أولي قابل للتوسّع، ثم تحسينه تدريجيًا بناء على القياسات والأخطاء الفعلية.

ملاحظات فجوات معلومة ينبغي حسمها لاحقًا:
- تفاصيل إعداد Google OAuth على الويب (Client ID وOrigins وRedirect URIs) غير متوفرة حاليًا.
- اختيار نموذج الجلسة في الواجهة الأمامية (ID tokens في الذاكرة مقابل Session Cookies عبر Admin) لم يُحسم نهائياً.
- الموقع الجغرافي لم يُحدّد بعد، ما يؤثر على زمن الاستجابة والامتثال.
- سياسات الصور المثلى (الأبعاد والأوزان والحدود لكل نوع) بحاجة إلى توثيق لاحق.
- تفاصيل CDN المفضّلة وCORS وCache-Control النهائية لم تُقفل بعد.
- قائمة مزودين إضافيين للمصادقة خارج البريد/كلمة المرور وجوجل لم تُحدّد بعد.
- سياسات استرداد/إلغاء الطلبات وقواعد الأعمال التفصيلية غير مشمولة في هذا الدليل.

هذه الفجوات لا تمنع البدء، لكنها تتطلب قرارات مدروسة لضمان أداء وتجربة ملائمَين في الإنتاج.

## إعداد مشروع Firebase والمتغيرات البيئية

يبدأ المشروع بإنشاء مشروع في Firebase Console، ثم تسجيل تطبيق ويب والحصول على إعدادات التهيئة اللازمة. تُدار البيئات عبر متغيرات بيئة في الواجهة الأمامية (.env) وفي الواجهة الخلفية (.env)، مع فصل واضح بين التطوير والإنتاج[^5][^1].

- إنشاء مشروع Firebase.
- تسجيل تطبيق ويب واستخراج firebaseConfig من Firebase Console.
- تهيئة خدمات Authentication، Firestore، Storage.
- ضبط إعدادات Firestore (الموقع/المنطقة) ضمن أفضل الممارسات، بما يؤثر على زمن الوصول والامتثال[^8].

الجدول 1 — متغيرات البيئة المطلوبة (React وBackend) مع الغرض
يوضح الجدول التالي المتغيرات الأساسية المطلوبة في كلا الطرفين، والغرض من كل متغير، بما يساعد فرق التطوير على الضبط الآمن وتجنّب الخلط بين البيئات.

| البيئة | المتغير | الغرض |
|---|---|---|
| React | REACT_APP_FIREBASE_API_KEY | مفتاح API لتهيئة Firebase في العميل |
| React | REACT_APP_FIREBASE_AUTH_DOMAIN | نطاق المصادقة المطلوب لـ OAuth وإعادة التوجيه |
| React | REACT_APP_FIREBASE_PROJECT_ID | معرف المشروع لربط الخدمات |
| React | REACT_APP_FIREBASE_STORAGE_BUCKET | نطاق التخزين للصور |
| React | REACT_APP_FIREBASE_APP_ID | معرف التطبيق في Firebase |
| Backend | GOOGLE_APPLICATION_CREDENTIALS | مسار ملف حساب الخدمة (JSON) للاعتمادات |
| Backend | FRONTEND_URL | عنوان الواجهة الأمامية لضبط CORS |
| Backend | FIREBASE_CONFIG | تهيئة Firebase للAdmin SDK (اختيارية حسب البيئة) |

تحليل: ضبط المتغيرات على هذا النحو يعزل التفاصيل الحسّاسة ويبسّط إدارة البيئات. يُنصح بوضع ملفات .env خارج نظام التحكم بالنسخ، والاعتماد على إدارة أسرار مؤسسية في الإنتاج[^5][^1].

### إعداد Firebase في React (v9+ Modular)
التهيئة في React تتبع نهج الوحدات (Modular SDK). تُنشأ وحدة Firebase عبر initializeApp، وتُستخرج خدمات Auth وFirestore وStorage. تُقرأ المتغيرات من .env، مع الفصل بين بيئات dev/prod. عادة ما يتطلب الأمر apiKey، authDomain، projectId، storageBucket، appId لتهيئة مستقرة[^12].

الجدول 2 — الحقول المطلوبة في firebaseConfig والغرض منها
يُستخدم هذا الجدول كقائمة تحقق عند إعداد firebaseConfig، لضمان اكتمال الحقول الضرورية.

| الحقل | الغرض |
|---|---|
| apiKey | مفتاح الوصول لواجهات Firebase |
| authDomain | نطاق المصادقة (مهم لـ OAuth) |
| projectId | ربط الخدمات بنفس المشروع |
| storageBucket | تحديد_bucket للصور |
| appId | تعريف التطبيق في Firebase |
| measurementId | اختياري للتحليلات |

تفسير: هذه الحقول ضرورية لتكوين وحدة Firebase في العميل؛ ومع أنّها ليست سرية، يجب إدارتها عبر متغيرات بيئة لضمان التحكم في الإصدارات وتجنّب تسريبها في الشيفرة[^12].

## هيكلة المشروع ونموذج البيانات في Firestore

يبني CELIA على نموذج وثائقي في Firestore يوزّع البيانات على مجموعات واضحة: users، products، cart، orders، مع استخدام مجموعات فرعية لكل كيان. يُعتمد Denormalization حيث يلزم لتقليل الاستعلامات المكلفة، مع الحفاظ على الوثائق صغيرة والتوسّع عبر مجموعات فرعية عند نمو البيانات[^3]. يُنصح بتخزين الأسعار كأعداد صحيحة لتجنّب مشاكل الدقة، وعزل عناصر السلة والطلبات في وثائق مستقلة[^11].

الجدول 3 — مخطط الحقول المقترح لكل مجموعة/شبه مجموعة
يعرض الجدول الحقول الأساسية لكل مجموعة، ونوعها، والغرض منها. هذا المخطط يوجّه التنفيذ ويضمن اتساق النمذجة.

| المجموعة | الحقل | النوع | الوصف |
|---|---|---|---|
| users | displayName | string | اسم العرض |
| users | email | string | البريد (مرجعي من Auth) |
| users | photoURL | string | صورة المستخدم |
| users | createdAt | timestamp | تاريخ الإنشاء |
| products | name | string | اسم المنتج |
| products | brand | string | العلامة التجارية |
| products | price | integer | السعر كعدد صحيح |
| products | image | string | معرف الصورة في Storage |
| products | thumb | string | معرف الصورة المصغّرة |
| products | popularity | boolean | ترويجي/شائع |
| users/$uid/cart | id | string | productId |
| users/$uid/cart | price | integer | سعر وقت الإضافة |
| users/$uid/cart | quantity | integer | الكمية |
| users/$uid/cart | thumb | string | معرف الصورة المصغّرة |
| users/$uid/cart | additionDate | timestamp | تاريخ الإضافة |
| users/$uid/orders | id | string | يشير إلى productsOrder |
| users/$uid/orders | total | integer | الإجمالي |
| users/$uid/orders | dateOfSubmission | timestamp | تاريخ التقديم |
| users/$uid/productsOrder | items | array | عناصر الطلب بالتفصيل |

تحليل: هذا التصميم يقلّل حجم الوثائق ويُسهل الاستعلامات؛ ويتيح تتبّع عناصر السلة والطلبات في الوقت الفعلي دون تحميل مفرط على Firestore[^11][^3].

### users
يُستخدم uid من Authentication كمعرّف للوثيقة. تُخزّن الحد الأدنى من البيانات الأساسية في الوثيقة الرئيسية، مع إمكانية إضافة مجموعات فرعية لبيانات موسّعة لاحقًا.

الجدول 4 — حقول users والغرض
يوضح الجدول حقول users ووظيفة كل منها ضمن التطبيق.

| الحقل | الوصف |
|---|---|
| displayName | لعرض الاسم في الواجهة |
| email | مرجعية التواصل وإدارة الحساب |
| photoURL | صورة المستخدم |
| createdAt | لتتبّع عمر الحساب |

تفسير: الحد الأدنى يحافظ على أداء الكتابة/القراءة، ويقلّل التناقضات عبر الاعتماد على Auth كمصدر الحقيقة للهوية[^11].

### products
تُخزّن معرفات صور المنتجات في Storage داخل image وthumb ويُعاد بناء المسارات في العميل وفق سياسة موحّدة. يُخزّن السعر كعدد صحيح لتجنّب مشاكل الدقة العشرية[^11].

الجدول 5 — حقول products والقيود
يساعد هذا الجدول على تثبيت الحقول الحرجة في وثائق المنتجات.

| الحقل | الوصف/القيد |
|---|---|
| name | اسم المنتج |
| brand | العلامة التجارية |
| price | integer لتجنّب مشاكل الدقة |
| image/thumb | معرفات الصور فقط، لا عناوين كاملة |
| popularity | لترويج المنتج |

تفسير: تخزين المعرفات فقط يقلّل حجم الوثائق ويُسهل إدارة الصور عبر Storage دون ازدواجية[^11].

### cart (شبه مجموعة)
تُنشأ عناصر السلة كوثائق مستقلة تحت users/$uid/cart. يدعم ذلك Real-time لكل مستخدم، مع سهولة تحديث الكميات وإزالة العناصر دون تعارض كبير[^11].

الجدول 6 — حقول cart
يبين الجدول الحقول الأساسية لعناصر السلة.

| الحقل | الوصف |
|---|---|
| id | معرّف المنتج |
| price | سعر وقت الإضافة |
| quantity | الكمية |
| thumb | معرّف الصورة المصغّرة |
| additionDate | تاريخ الإضافة |

تفسير: فصل العناصر في وثائق مستقلة يقلّل التعارضات عند الكتابة ويُسهّل استعلامات جزئية[^11].

### orders وproductsOrder (شبه مجموعات)
تُفصل وثيقة orders عن تفاصيل items في productsOrder لتقليل تكلفة قراءة قوائم الطلبات. يُستخدم معرّف productsOrder ضمن وثيقة الطلب لجلب التفاصيل عند الحاجة[^11].

الجدول 7 — حقول orders وproductsOrder
يوضح الجدول تقسيم الحقول بين وثيقة الطلب وتفاصيل عناصره.

| المجموعة | الحقول | الوصف |
|---|---|---|
| orders | id، total، dateOfSubmission | تجميع ملخص الطلب |
| productsOrder | items (قائمة) | عناصر الطلب بالتفصيل |

تفسير: هذا الفصل يحسّن الأداء عند عرض القوائم، إذ تُحمل التفاصيل فقط عند فتح الطلب[^11].

## تطبيق قواعد الأمان (Firestore Security Rules) والاستراتيجية

تعتمد Firestore Security Rules على عبارات match وallow، مع تقسيم عمليات read إلى get وlist، وعمليات write إلى create، update، وdelete. تُستخدم قواعد على مستوى المستند والمجموعة الفرعية، مع إمكانية توظيف أحرف بدل متكررة عند الحاجة (rules_version = '2')، خاصة لدعم استعلامات مجموعة المجموعات. ويُنصح بدمجها مع Custom Claims لضبط الأدوار بدقة[^7][^20][^19].

الجدول 8 — مصفوفة أذونات الوصول لكل مجموعة
تُستخدم هذه المصفوفة كقالب لتصميم القواعد وفق الملكية والهوية.

| المجموعة | العملية | الشرط |
|---|---|---|
| users | read/write | request.auth != null && request.auth.uid == uid |
| products | read | true (عامة) |
| products | write | Custom Claims: admin/seller |
| users/$uid/cart | read/write | request.auth != null && request.auth.uid == uid |
| users/$uid/orders | read | request.auth != null && request.auth.uid == uid |
| users/$uid/productsOrder | read | request.auth != null && request.auth.uid == uid |

تحليل: تُضمن الملكية عبر uid، وتُفتح قراءة المنتجات للعامة، بينما تُقيّد الكتابة على المنتجات بالأدوار. هذا يُبقي البيانات آمنة ومتسقة مع سيناريوهات الاستخدام العملية[^7][^19][^20].

الجدول 9 — قيود Security Rules وتأثيرها
يوجز الجدول قيودًا يجب مراعاتها لتجنّب رفض الإذن.

| القيد | القيمة | الأثر |
|---|---|---|
| exists/get/getAfter | 10 (مستند/استعلام)، 20 (متعدد/معاملات) | تجنّب استدعاءات متكررة داخل القواعد |
| عمق match | 10 | تبسيط المسارات وعدم التداخل المفرط |
| طول المسار | 100 جزء | تنظيم مسارات قصيرة وواضحة |
| متغيرات التقاط مسار | 20 | استخدام بحذر |
| حجم مجموعة القواعد | 256KB (مصدر)؛ 250KB (مجمّع) | المحافظة على بساطة القواعد |

تفسير: الالتزام بهذه الحدود يضمن استقرار الأداء ويُقلّل مخاطر الرفض بسبب تجاوز القيود[^7].

### قواعد مبسطة حسب المجموعة
- users:所有权 على uid، مع read مقيد بنفس المستخدم، وwrite عند الحاجة لتحديث بيانات العرض.
- products: قراءة عامة، كتابة مقيدة بـ Custom Claims (admin/seller).
- cart:所有权 على uid مع قواعد create/update/delete وفق الحاجة.
- orders:ownership على uid، مع read موافق عليه فقط.

الجدول 10 — ملخص الأذونات لكل مجموعة/شبه مجموعة
هذا الجدول يساعد على مراجعة القواعد دوريًا مع تغيّر المتطلبات.

| المجموعة | read | write |
|---|---|---|
| users | نفسه فقط | نفسه فقط |
| products | عامة | admin/seller |
| cart | نفسه فقط | نفسه فقط |
| orders | نفسه فقط | admin/seller أو مسار إداري |

تفسير: هذا الملخص يُبسّط المراجعة ويضمن توافق القواعد مع طبيعة البيانات والوظائف[^7][^19].

## الفهرسة في Firestore: استراتيجية تنفيذ

تدعم Firestore فهارس تلقائية للاستعلامات البسيطة، وتستلزم فهارس مركّبة عند الجمع بين where وorderBy على حقول متعددة. تُعد الفهرسة ركيزة الأداء، ويستحسن إنشاء الفهارس بناءً على الاستعلامات الفعلية ومراقبة رسائل الخطأ في وحدة التحكم التي تقترح إنشاء الفهارس المطلوبة[^6][^8].

قواعد عملية:
- فعّل range وorderBy على الحقول الشائعة مثل price وcreatedAt.
- استخدم الفهارس المركّبة بحذر ووفق الحاجة الفعلية.
- راقب قيود الاستعلام والأخطاء الناتجة عن غياب فهارس، واضغط على الروابط المقترحة في وحدة التحكم لإضافتها بسرعة.

الجدول 11 — الاستعلامات الشائعة والفهارس المقترحة
يوضّح الجدول الفهارس التي تُستخدم غالبًا في متجرecommerce، ما يساعد على تقليل زمن الاستجابة.

| الحالة | الفهرس |
|---|---|
| where price range + orderBy price | فهرس مركّب: price asc |
| orderBy name | فهرس تلقائي على name |
| where brand | فهرس تلقائي على brand |
| list cart items by additionDate | فهرس تلقائي على additionDate |
| list orders by date | فهرس تلقائي على dateOfSubmission |

تفسير: الفهارس المقترحة تعكس احتياجات العرض الأساسية؛ يجب تكييفها وفق أنماط الاستخدام الفعلية، وإضافة الفهارس فور ورود رسائل خطأ في وحدة التحكم لضمان الأداء[^6][^8].

## تكامل المصادقة في React (Email/Password + Google OAuth)

تُفعّل المصادقة عبر Firebase Authentication ببريد/كلمة مرور وجوجل OAuth، مع واجهة مستخدم لتدفق التسجيل/الدخول. في React، تُستخرج خدمات Auth من وحدة Firebase وتُبنى مكوّنات Login/Register، وتُراقب حالة المستخدم عبر onAuthStateChanged. تُحدّد النطاقات (domains) المسموح بها لإعادة التوجيه في الإعدادات، وتُحفظ الأسرار في المتغيرات البيئية[^2][^12].

الجدول 12 — خريطة وظائف المصادقة
يساعد هذا الجدول في ربط واجهة المستخدم بسلوك المصادقة عبر Firebase.

| الوظيفة | الغرض |
|---|---|
| createUserWithEmailAndPassword | إنشاء حساب |
| signInWithEmailAndPassword | تسجيل الدخول |
| signOut | تسجيل الخروج |
| onAuthStateChanged | مراقبة تغير حالة المستخدم |

تحليل: الربط الموحّد للحالات يُبسّط حماية المسارات ويقلّل التعقيد في مكونات الواجهة[^2][^12].

الجدول 13 — متغيرات البيئة للمصادقة (React)
يعرض الجدول المتغيرات اللازمة للمصادقة في الواجهة الأمامية.

| المتغير | الوصف |
|---|---|
| REACT_APP_FIREBASE_API_KEY | مفتاح API |
| REACT_APP_FIREBASE_AUTH_DOMAIN | نطاق المصادقة |
| REACT_APP_FIREBASE_PROJECT_ID | معرف المشروع |

تفسير: ضبط هذه المتغيرات يضمن تشغيل تدفقات OAuth والبريد/كلمة المرور دون تعارضات نطاق أو مفاتيح[^2][^12].

### حماية المسارات في React
يُستخدم مكون Protected للتحكم في الوصول، مع إعادة توجيه إلى صفحة الدخول عند عدم وجود جلسة. يُنصح بتوحيد منطق الحماية في طبقة عالية من الشجرة لتقليل التكرار[^12].

الجدول 14 — سياسات حماية المسارات
يوضح الجدول آلية الحماية لكل مسار حساس.

| المسار | الشرط | السلوك |
|---|---|---|
| /cart | مُصادق | عرض المحتوى |
| /orders | مُصادق | عرض المحتوى |
| /profile | مُصادق | عرض المحتوى |
| /login | عام | عرض نموذج الدخول |

تفسير: سياسات موحّدة تُحسّن الاتساق وتقلّل أخطاء الوصول غير المصرّح به[^12].

## تصميم المجموعات والاشتراكات اللحظية (Real-time)

يُبنى التفاعل اللحظي عبر onSnapshot للاستعلامات الأساسية مثل cart وorders، مع orderBy createdAt وتصفية ما يلزم. تُنشأ دوال تنظيف unsubscribe في useEffect لتجنّب تسريبات الذاكرة. هذا النمط يضمن تحديث الواجهة فور تغيّر البيانات، ويقلّل الحاجة إلى تحديثات يدوية[^4][^21].

الجدول 15 — الاشتراكات اللحظية: المصدر والـHook
يوضح الجدول نمط الاشتراكات الموصى به لكل شاشة.

| المصدر | المكوّن/الHook | الغرض |
|---|---|---|
| users/$uid/cart | useCart | تحديث عناصر السلة |
| users/$uid/orders | useOrders | تحديث قائمة الطلبات |
| products | useProducts | تحديث المنتجات |

تفسير: استخدام hooks مخصصة يُبسّط إدارة الاشتراكات ويقلّل التكرار، مع ضمان تنظيف الموارد عند إلغاء التركيب[^4][^21].

## تحسين الصور ورفعها إلى Firebase Storage

لضمان أداء عالٍ وتجربة مستخدم سلسة، تُعالج الصور قبل الرفع (ضغط/تغيير حجم)، مع سياسة تسمية متسقة ومجلدات واضحة للبضائع. يُستخدم CDN عبر Firebase Hosting أو مزوّد خارجي مثل Cloudflare، وتُضبط رؤوس Cache-Control لزيادة التخزين المؤقت وتقليل زمن التحميل[^14][^15][^18][^16].

مبدأي:
- ضغط الصور وتغيير حجمها قبل الرفع لتقليل الحجم.
- سياسة تسمية ثابتة (مثل products/{productId}/images/{timestamp}.jpg).
- رؤوس Cache-Control: public, max-age=31536000 للصور العامة، مع مراجعة قيود Private عند تطبيق قواعد الأمان.

الجدول 16 — سياسة الصور: المسار والتسمية والرؤوس
يعرض الجدول سياسة عملية لتسمية الصور وإدارتها.

| المسار | التسمية | الرؤوس |
|---|---|---|
| products/{productId}/images/{timestamp}.jpg | timestamped | public, max-age=31536000 |
| products/{productId}/thumbs/{timestamp}.jpg | timestamped | public, max-age=31536000 |

تحليل: ضبط الرؤوس يحسّن الاستفادة من التخزين المؤقت، لكن قد تتداخل مع سياسات Private؛ ينبغي اختبار CORS/CDN للتأكد من السلوك المطلوب[^18][^15].

الجدول 17 — مصفوفة أذونات Storage
يُوضح الجدول قواعد الأذونات الموصى بها على Storage.

| المسار | read | write |
|---|---|---|
| products/{productId}/images/* | عامة | مُصرّح للأدوار |
| users/{uid}/attachments/* | المالك فقط | المالك فقط |

تفسير: قواعد بسيطة وواضحة على مستوى المسار تُقلّل المخاطر وتُسهل الإدارة[^14][^19].

### أمثلة قواعد Storage
- قراءة عامة لصور products (الصور الرئيسية والمصغّرات)، وكتابة مقيدة بالأدوار (admin/seller).
- قراءة/كتابة مقيدة بملكية المستخدم في مسارات users/{uid}/attachments/*.

هذه القواعد تتّسق مع نمط حماية واضح يسهل مراجعته وتعديله لاحقًا[^14].

## تكامل React SDK: إعداد التهيئة، Hooks مخصصة، إدارة الحالة، ومعالجة الأخطاء

تُنشأ وحدة Firebase عبر initializeApp، وتُضبط خدمات Auth/Firestore/Storage. تُبنى hooks مخصصة مثل useAuth وuseCart وuseOrders وuseProducts، مع طبقة خدمة تُغلق تفاصيل Firestore عن المكوّنات. إدارة الحالة تعتمد على Context أو بديل مناسب، ويُعتمد نمط موحّد لمعالجة الأخطاء (تصنيفها: شبكة، permission-denied، quotaExceeded، not-found) مع رسائل واضحة للمستخدم وسجل مركزي للأخطاء[^4][^12].

الجدول 18 — خريطة الحزم والدوال
يوضح الجدول الوحدات المستخدمة ودورها.

| الوحدة | الدوال/الغرض |
|---|---|
| firebase/app | initializeApp |
| firebase/auth | getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut |
| firebase/firestore | getFirestore, collection, doc, addDoc, setDoc, onSnapshot, query, orderBy |
| firebase/storage | getStorage, ref, uploadBytes, getDownloadURL |

تفسير: هذا التقسيم يُحسّن الصيانة ويضمن استخدام الدوال المناسبة لكل خدمة ضمن نمط موحّد[^4][^12].

الجدول 19 — تصنيف الأخطاء وإرشادات المعالجة
يعين هذا الجدول منهجية عملية لتصنيف الأخطاء والاستجابة الملائمة.

| النوع | الوصف | إرشاد المعالجة |
|---|---|---|
| شبكة | فشل الاتصال/انتهاء المهلة | رسالة عامة + إعادة محاولة |
| permission-denied | قواعد الأمان ترفض الوصول | توعية المستخدم ومراجعة القواعد |
| quotaExceeded | تجاوز حدّ الفهارس/الحجم | تقليل الحقول + مراجعة الفهارس |
| not-found | مسار/مستند غير موجود | توجيه المستخدم + رسالة واضحة |

تفسير: تصنيف موحّد يسهّل بناء طبقة تجربة مستخدم متناسقة، ويُسهّل مراقبة المشكلات بعد الإطلاق[^4][^12].

## تكامل FastAPI: Firebase Admin SDK، حساب الخدمة،Middleware، ونقاط النهاية

تُهيّأ Firebase Admin SDK عبر بيانات اعتماد حساب خدمة. في التطوير، يُستخدم GOOGLE_APPLICATION_CREDENTIALS، وفي بيئات Google يُفضّل Application Default Credentials. تُبنى middleware للتحقق من ID Token عبر verify_id_token، وتُضبط CORS بدقة باستخدام FRONTEND_URL. تُصمّم نقاط النهاية الإدارية (إدارة المنتجات والطلبات) مع حماية بالأدوار عبر Custom Claims، مع أمثلة عملية لجلب معلومات المستخدم والتحقق من الجلسة[^1][^13][^19].

الجدول 20 — متغيرات البيئة للواجهة الخلفية
يوجز الجدول الضبط البيئي اللازم في Backend.

| المتغير | الوصف |
|---|---|
| GOOGLE_APPLICATION_CREDENTIALS | مسار مفتاح حساب الخدمة |
| FRONTEND_URL | عنوان الواجهة لضبط CORS |
| FIREBASE_CONFIG | تهيئة Admin (اختيارية) |

تحليل: ضبط هذه المتغيرات يضمن تشغيل Admin SDK بصورة صحيحة وأمنة عبر البيئات المختلفة[^1][^13].

الجدول 21 — حماية نقاط النهاية
يوضح الجدول آلية حماية المسارات المختلفة.

| المسار | الطريقة | الحماية | النتيجة |
|---|---|---|---|
| /me | GET | Bearer + verify_id_token | إرجاع بيانات المستخدم |
| /orders | GET | Bearer + verify_id_token | قائمة طلبات المستخدم |
| /admin/products | POST/PUT | Custom Claims (admin) | إدارة المنتجات |

تفسير: middleware موحّد يُقلّل التكرار ويضمن تطبيق سياسات الهوية على جميع المسارات الحسّاسة[^13][^19].

### Middleware المصادقة
تُستخرج الرموز عبر HTTPBearer(auto_error=False)، وتُتحقّق عبر verify_id_token، وتُعيد dict بالمستخدم أو تُطلق 401. تُحقَق Dependencies عبر FastAPI لتوحيد الحماية، مع ضبط 401 بدلاً من 403 عند غياب رمز صالح. هذا يضمن سلوكًا متسقًا مع أفضل الممارسات الأمنية[^13].

## اعتبارات الأداء والتكلفة

يُقلّل Denormalization من استعلامات join مكلفة، ويُقتصد في الحقول المطلوبة في كل جلب. تُستخدم الفهارس المركّبة بحذر وفق الاستعلامات الفعلية، وتُدار اشتراكات Real-time بكفاءة عبر تنظيف الاشتراكات عند إلغاء التركيب. تُستخدم CDN للصور ورؤوس Cache-Control لتخفيض زمن التحميل والتكلفة. يُراقَب الأداء باستمرار ويُراجع أثر القواعد والفهارس بعد كل تغيير[^8][^6][^21].

الجدول 22 — مؤشرات الأداء المستهدفة (أمثلة قياسية)
تُستخدم هذه المؤشرات كخط أساس، وتُعدّل وفق نتائج القياس الواقعي بعد الإطلاق.

| المؤشر | الهدف |
|---|---|
| زمن تحميل صفحة المنتجات | < 2 ثانية (أول زيارة)، < 1 ثانية (زيارات متكررة مع CDN) |
| زمن تحديث السلة | < 500 مللي ثانية (Real-time) |
| نسبة أخطاء القواعد | < 1% |
| معدل استخدام التخزين المؤقت للصور | > 80% (CDN Cache Hit) |

تفسير: هذه الأهداف تُوجّه التحسين بعد الإطلاق، مع الحاجة لتجميع القياسات الفعلية وتكييفها وفق الواقع التشغيلي[^8][^6][^21].

## الاختبار والنشر

- الاختبار المحلي: استخدام Firebase Emulator Suite لتقليد Firestore/Storage/Auth واختبار Security Rules محليًا قبل النشر. يُنصح بمحاكاة الاشتراكات اللحظية والتحقق من أثر الفهارس، وقياس زمن الاستجابة ضمن بيئات dev[^17].
- نشر القواعد والفهارس عبر CLI ومراجعتها دوريًا، مع الالتزام بقيود القواعد وأحجامها قبل النشر[^7].
- مراقبة ما بعد النشر: جمع سجلات الأخطاء (الواجهة والـBackend)، مراقبة الأداء، ومؤشرات تجربة المستخدم، مع خطة تحسين تدريجية.

## ملاحق عملية

- قوالب Security Rules (Firestore/Storage): تُستخدم كنقطة بداية، وتُخصّص لاحقًا بحسب المصفوفات المعتمدة في هذا الدليل[^7][^14].
- قائمة مراجعة الفهارس: تُراجع قبل إطلاق الشاشات الجديدة، وتُضاف الفهارس المركّبة وفق الحاجة الفعلية[^6].
- أمثلة الاستعلامات: where + orderBy، list عبر subcollections مع orderBy timestamp، وcollection group queries حيث يلزم مع قواعد أمان مناسبة[^6][^20].

---

## الخلاصة

قدّم هذا الدليل إطارًا تنفيذيًا متكاملًا لتكامل Firebase مع متجر CELIA عبر React وFastAPI. بدأنا من هيكلة البيانات في Firestore وتصميم القواعد الأمنية والفهرسة، ومررنا بتكامل Authentication وإدارة الجلسات وحماية المسارات، ثم غطينا تحسين صور المنتجات وتقديمها عبر CDN، وتكامل React SDK بHooks مخصصة وإدارة الحالة ومعالجة الأخطاء، وصولًا إلى تكامل الواجهة الخلفية FastAPI مع Admin SDK وMiddleware. وأخيرًا، وضعنا اعتبارات الأداء والتكلفة والاختبار والنشر.

تبقى بعض الفجوات المعلوماتية التي تحتاج قرارًا لاحقًا (مثل تفاصيل Google OAuth، نموذج الجلسة، الموقع الجغرافي، سياسات الصور، وCORS/CDN). يُنصح بحسمها ضمن قائمة قرار منتجية واضحة، ثم تحديث القواعد والفهارس وخطّة الاختبار وفق تلك القرارات. هذا النهج يُمكّن CELIA من إطلاق منتج أولي قابل للتوسّع، ثم تحسينه تدريجيًا بناء على القياسات الفعلية، مع الحفاظ على أمن قوي وتجربة مستخدم ممتازة.

---

## المراجع

[^1]: Firebase. Add the Firebase Admin SDK to your server - Firebase. https://firebase.google.com/docs/admin/setup  
[^2]: Firebase. Authentication - Firebase. https://firebase.google.com/docs/auth  
[^3]: Firebase. Cloud Firestore Data model | Firebase. https://firebase.google.com/docs/firestore/data-model  
[^4]: LogRocket Blog. How to use React Hooks with Firebase Firestore. https://blog.logrocket.com/how-to-use-react-hooks-firebase-firestore/  
[^5]: Firebase. Add Firebase to your Web project - Firebase. https://firebase.google.com/docs/web/setup  
[^6]: Firebase. Index management in Cloud Firestore. https://firebase.google.com/docs/firestore/query-data/indexing  
[^7]: Firebase. Structuring Cloud Firestore Security Rules. https://firebase.google.com/docs/firestore/security/rules-structure  
[^8]: Google Cloud. Best practices | Firestore in Native mode. https://cloud.google.com/firestore/native/docs/best-practices  
[^9]: Firebase. Manage data in Cloud Firestore. https://firebase.google.com/docs/firestore/manage-data/add-data  
[^10]: Firebase. Listen to data in real time (web v9). https://firebase.google.com/docs/firestore/query-data/listen#web-version-9_5  
[^11]: Firebase Tips & Tricks (Medium). How to create the database schemas for our Firebase shopping app (Part 2). https://medium.com/firebase-tips-tricks/how-to-create-the-database-schemas-for-our-firebase-shopping-app-part-2-29f8bcac7acb  
[^12]: Viraj (Medium). Building a Protected Route in React with Firebase Authentication. https://medium.com/@virajofficial/building-a-protected-route-in-react-with-firebase-authentication-17d2ffe6860b  
[^13]: Gabriel Cournelle (Medium). Firebase authentication in the backend with FastAPI. https://medium.com/@gabriel.cournelle/firebase-authentication-in-the-backend-with-fastapi-4ff3d5db55ca  
[^14]: Firebase. Understand Firebase Security Rules for Cloud Storage. https://firebase.google.com/docs/storage/security  
[^15]: Firebase. Optimize image loading | Firebase App Hosting. https://firebase.google.com/docs/app-hosting/optimize-image-loading  
[^16]: DEV Community. Building Image CDN with Firebase. https://dev.to/dbanisimov/building-image-cdn-with-firebase-15ef  
[^17]: Firebase. Firebase Emulator Suite. https://firebase.google.com/docs/emulator-suite  
[^18]: Ayrshare (Blog). How to put a CDN in front of Firebase Cloud Storage. https://www.ayrshare.com/how-to-put-a-cdn-in-front-of-firebase-cloud-storage/  
[^19]: Firebase. Control Access with Custom Claims and Security Rules - Firebase. https://firebase.google.com/docs/auth/admin/custom-claims  
[^20]: Firebase. Collection group queries - Firebase. https://firebase.google.com/docs/firestore/query-data/queries#collection-group-query  
[^21]: Firebase. Listen to data in real time (web v9). https://firebase.google.com/docs/firestore/query-data/listen#web-version-9_5