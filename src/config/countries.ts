export interface CountryProfile {
  code: string;
  nameAr: string;
  flag: string;
  currencyCode: string;
  currencySymbol: string;
  /** سعر الصرف التقريبي مقابل الدولار (يتم تحديثه لاحقاً تلقائياً من قاعدة البيانات) */
  usdRate: number;
  /** تفعيل التتبع المزدوج بالدولار لحماية رأس المال من التضخم */
  dualUsdTracking: boolean;
  /** نسبة ضريبة القيمة المضافة الافتراضية (%) */
  defaultVatRate: number;
  /** معامل التكلفة الحقيقية للعمالة فوق الراتب الأساسي (تأمينات/إقامة/سكن) */
  laborLoadFactor: number;
  /** التسعير الشهري الذكي حسب القوة الشرائية */
  pricing: {
    starterLocal: number;
    starterUsd: number;
    proLocal: number;
    proUsd: number;
  };
  paymentMethods: string[];
  deliveryApps: string[];
  heroBadge: string;
  heroPainLine: string;
  painPoints: [string, string, string];
}

export const DEFAULT_COUNTRY_CODE = "TR";

export const COUNTRIES: Record<string, CountryProfile> = {
  TR: {
    code: "TR",
    nameAr: "تركيا",
    flag: "🇹🇷",
    currencyCode: "TRY",
    currencySymbol: "₺",
    usdRate: 35.5,
    dualUsdTracking: true,
    defaultVatRate: 10, // 1% غذاء، 10% مطاعم، 20% خدمات (قابل للتعديل لكل صنف)
    laborLoadFactor: 1.38, // SGK + Stopaj + بدلات
    pricing: { starterLocal: 1490, starterUsd: 42, proLocal: 2490, proUsd: 70 },
    paymentMethods: ["حوالة بنكية (IBAN / FAST)", "بطاقة بنكية"],
    deliveryApps: ["Yemeksepeti", "GetirYemek", "Trendyol Yemek"],
    heroBadge: "مصمم خصيصاً لأصحاب المشاريع العرب في تركيا",
    heroPainLine:
      "صوّر أي فاتورة تركية (Fiş) على واتساب.. فيترجمها ميزان للعربية، يفصل الـ KDV، ويكشف لك ربحك الحقيقي بالدولار في 8 ثوانٍ.",
    painPoints: [
      "ترجمة فورية للفواتير التركية وفصل ضريبة KDV (1% / 10% / 20%)",
      "كشف تآكل رأس المال بالليرة وحساب الربح الصافي الحقيقي بالدولار",
      "حساب العمولة الحقيقية لتطبيقات Yemeksepeti وGetir وTrendyol",
    ],
  },
  SA: {
    code: "SA",
    nameAr: "السعودية",
    flag: "🇸🇦",
    currencyCode: "SAR",
    currencySymbol: "ر.س",
    usdRate: 3.75,
    dualUsdTracking: false,
    defaultVatRate: 15,
    laborLoadFactor: 1.35, // المقابل المالي + التأمينات + الإقامة + السكن
    pricing: { starterLocal: 299, starterUsd: 79, proLocal: 549, proUsd: 146 },
    paymentMethods: ["مدى", "Apple Pay", "بطاقة ائتمانية"],
    deliveryApps: ["هنقرستيشن", "جاهز", "كيتا", "تويو"],
    heroBadge: "رادار الأرباح والسيولة للمنشآت والمطاعم في السعودية",
    heroPainLine:
      "اعرف صافي ربحك الحقيقي قبل صدمة إقرار الـ 15%، واكتشف الوجبات التي تخسر فيها عبر تطبيقات التوصيل يومياً.",
    painPoints: [
      "صندوق مقفل لضريبة الـ 15% يفصل أمانة هيئة الزكاة يومياً قبل الصرف",
      "كشف التكلفة الحقيقية لعمولات وإعلانات هنقرستيشن وجاهز وكيتا",
      "حساب جبل جليد العمالة (الراتب + المقابل المالي + الإقامة + التأمينات)",
    ],
  },
  IQ: {
    code: "IQ",
    nameAr: "العراق",
    flag: "🇮🇶",
    currencyCode: "IQD",
    currencySymbol: "د.ع",
    usdRate: 1500,
    dualUsdTracking: true,
    defaultVatRate: 0,
    laborLoadFactor: 1.15,
    pricing: { starterLocal: 59000, starterUsd: 39, proLocal: 115000, proUsd: 75 },
    paymentMethods: ["زين كاش (ZainCash)", "كي كارد", "تحويل محلي"],
    deliveryApps: ["توتيرز (Toters)", "طلبات", "ليزز"],
    heroBadge: "مديرك المالي الذكي للمطاعم والمحلات في العراق",
    heroPainLine:
      "أوقف نزيف الهدر في المطبخ وفخ البيع الآجل، واعرف كل ليلة كم ديناراً ودولاراً ربحت فعلياً بعد سداد الموردين.",
    painPoints: [
      "كشف الهدر والسرقات الصامتة في المطبخ والمخازن عبر مقارنة المشتريات بالمبيعات",
      "فصل ربح الورق عن الكاش الحقيقي ومراقبة فجوة البيع الآجل والديون",
      "تتبع يومي بالدينار العراقي والدولار الموازي لكشف زيادات أسعار الموردين",
    ],
  },
  AE: {
    code: "AE",
    nameAr: "الإمارات",
    flag: "🇦🇪",
    currencyCode: "AED",
    currencySymbol: "د.إ",
    usdRate: 3.67,
    dualUsdTracking: false,
    defaultVatRate: 5,
    laborLoadFactor: 1.32,
    pricing: { starterLocal: 299, starterUsd: 81, proLocal: 549, proUsd: 149 },
    paymentMethods: ["Apple Pay", "بطاقة ائتمانية", "تحويل بنكي"],
    deliveryApps: ["طلبات", "ديليفرو", "كريم فود", "نون فود"],
    heroBadge: "المدير المالي الذكي للمطاعم والشركات الصغيرة في الإمارات",
    heroPainLine:
      "راقب نسبة الإيجار، وعمولات تطبيقات التوصيل، وصندوق ضريبة الـ 5% يومياً من واتساب في أقل من دقيقتين.",
    painPoints: [
      "فصل تلقائي لضريبة الـ 5% وحجز القسط اليومي للإيجار والتراخيص",
      "كشف الوجبات الخاسرة في طلبات وديليفرو ونون فود بعد الخصومات والتغليف",
      "تقرير أسبوعي صوتي وPDF لصاحب العمل يضبط الهدر وتكاليف العمالة",
    ],
  },
  EG: {
    code: "EG",
    nameAr: "مصر",
    flag: "🇪🇬",
    currencyCode: "EGP",
    currencySymbol: "ج.م",
    usdRate: 50,
    dualUsdTracking: true,
    defaultVatRate: 14,
    laborLoadFactor: 1.22,
    pricing: { starterLocal: 950, starterUsd: 19, proLocal: 1750, proUsd: 35 },
    paymentMethods: ["إنستاباي (InstaPay)", "فودافون كاش", "بطاقة بنكية"],
    deliveryApps: ["طلبات", "المنيوز (elmenus)", "إنستاشوب"],
    heroBadge: "درع حماية الكاش ضد التضخم والبيع الآجل في مصر",
    heroPainLine:
      "أوقف وهم الزحمة والخسارة؛ اكشف المخزون النايم، زيادات الموردين الأسبوعية، وافصل جيب البيت عن درج المحل.",
    painPoints: [
      "رادار فوري لزيادات أسعار الموردين الأسبوعية وتنبيه تعديل تسعيرك قبل الخسارة",
      "كشف مقبرة المخزون الراكد وفجوة التحصيل الآجل التي تبتلع السيولة",
      "فصل صارم بين سحوباتك الشخصية وفلوس البضاعة والموردين",
    ],
  },
  SY: {
    code: "SY",
    nameAr: "سوريا",
    flag: "🇸🇾",
    currencyCode: "USD",
    currencySymbol: "$",
    usdRate: 1,
    dualUsdTracking: true,
    defaultVatRate: 0,
    laborLoadFactor: 1.1,
    pricing: { starterLocal: 25, starterUsd: 25, proLocal: 45, proUsd: 45 },
    paymentMethods: ["حوالة محلية", "USDT", "وكيل معتمد"],
    deliveryApps: ["توصيل مباشر", "تطبيقات محلية"],
    heroBadge: "حماية رأس المال الحقيقي بالدولار للتجار والمطاعم في سوريا",
    heroPainLine:
      "لا تدع تقلب الصرف يخدعك بأرباح ورقية؛ ميزان يحسب لك تكلفة الاستبدال وربحك الصافي الحقيقي بالدولار يومياً.",
    painPoints: [
      "تقييم مزدوج لحظي يمنعك من بيع بضاعتك بأقل من سعر إعادة شرائها",
      "كشف الهدر وتكاليف الطاقة (المولدات والوقود) ونسبتها من كل مبيعة",
      "إدارة الديون الآجلة وضبط الكاش اليومي عبر واتساب بأقل استهلاك إنترنت",
    ],
  },
  KW: {
    code: "KW",
    nameAr: "الكويت",
    flag: "🇰🇼",
    currencyCode: "KWD",
    currencySymbol: "د.ك",
    usdRate: 0.31,
    dualUsdTracking: false,
    defaultVatRate: 0,
    laborLoadFactor: 1.28,
    pricing: { starterLocal: 25, starterUsd: 80, proLocal: 45, proUsd: 145 },
    paymentMethods: ["كي نت (KNET)", "Apple Pay", "بطاقة ائتمانية"],
    deliveryApps: ["طلبات", "ديليفرو", "جاهز"],
    heroBadge: "المدير المالي الذكي للمطاعم والمشاريع الكويتية",
    heroPainLine:
      "اضبط تكلفة الإيجارات وعمولات تطبيقات التوصيل والهدر اليومي في المطبخ دون الحاجة لمحاسب متفرغ.",
    painPoints: [
      "كشف الربح الحقيقي بعد خصم عمولات طلبات وديليفرو وتكلفة التغليف",
      "مراقبة قاعدة الـ 60% لتكلفة المواد الخام والعمالة المحملة",
      "توزيع آلي لكاش اليوم على حصالة الإيجار والموردين والربح الحر",
    ],
  },
  QA: {
    code: "QA",
    nameAr: "قطر",
    flag: "🇶🇦",
    currencyCode: "QAR",
    currencySymbol: "ر.ق",
    usdRate: 3.64,
    dualUsdTracking: false,
    defaultVatRate: 0,
    laborLoadFactor: 1.3,
    pricing: { starterLocal: 290, starterUsd: 79, proLocal: 530, proUsd: 145 },
    paymentMethods: ["Apple Pay", "بطاقة ائتمانية", "تحويل بنكي"],
    deliveryApps: ["طلبات", "سنونو (Snoonu)", "رفيق"],
    heroBadge: "رادار الأرباح والهدر للمشاريع والمطاعم في قطر",
    heroPainLine:
      "اكتشف أين يختفي الكاش بين الإيجار، وعمولات سنونو وطلبات، وهدر المخزون في تقرير يومي بسيط عبر واتساب.",
    painPoints: [
      "تحليل دقيق لهامش الربح في طلبات وسنونو ورفيق",
      "ضبط تكلفة العمالة المحملة ومراقبة نقطة التعادل اليومية",
      "محاكي قرارات فوري قبل إطلاق أي خصم أو فتح فرع جديد",
    ],
  },
  BH: {
    code: "BH",
    nameAr: "البحرين",
    flag: "🇧🇭",
    currencyCode: "BHD",
    currencySymbol: "د.ب",
    usdRate: 0.376,
    dualUsdTracking: false,
    defaultVatRate: 10,
    laborLoadFactor: 1.28,
    pricing: { starterLocal: 29, starterUsd: 77, proLocal: 52, proUsd: 138 },
    paymentMethods: ["BenefitPay", "Apple Pay", "بطاقة ائتمانية"],
    deliveryApps: ["طلبات", "جاهز", "أهلاً"],
    heroBadge: "المدير المالي الذكي للمنشآت الصغيرة في البحرين",
    heroPainLine:
      "افصل ضريبة الـ 10% تلقائياً كل ليلة، وراقب هدر المطبخ وعمولات التوصيل بدقة مدير مالي خبير.",
    painPoints: [
      "صندوق مقفل لضريبة القيمة المضافة 10% يمنع صرفها بالخطأ",
      "كشف الوجبات الخاسرة في تطبيقات التوصيل وزيادات الموردين",
      "توزيع تلقائي لكاش الليلة بين الموردين والإيجار وصافي الربح",
    ],
  },
  OM: {
    code: "OM",
    nameAr: "عُمان",
    flag: "🇴🇲",
    currencyCode: "OMR",
    currencySymbol: "ر.ع",
    usdRate: 0.385,
    dualUsdTracking: false,
    defaultVatRate: 5,
    laborLoadFactor: 1.25,
    pricing: { starterLocal: 29, starterUsd: 75, proLocal: 52, proUsd: 135 },
    paymentMethods: ["بطاقة بنكية", "Apple Pay", "تحويل بنكي"],
    deliveryApps: ["طلبات", "TM Done"],
    heroBadge: "رادار ضبط الكاش والأرباح للمشاريع في عُمان",
    heroPainLine:
      "تخلص من مفاجآت آخر الشهر؛ اعرف ربحك الحقيقي بعد ضريبة الـ 5% وتكلفة الموردين والعمالة يومياً.",
    painPoints: [
      "عزل يومي لضريبة الـ 5% وقسط الإيجار الشهري",
      "مراقبة فجوة الآجل والمخزون الراكد وهدر المطبخ",
      "تقارير تنفيذية واضحة عبر واتساب بدون مصطلحات محاسبية معقدة",
    ],
  },
  JO: {
    code: "JO",
    nameAr: "الأردن",
    flag: "🇯🇴",
    currencyCode: "JOD",
    currencySymbol: "د.أ",
    usdRate: 0.71,
    dualUsdTracking: false,
    defaultVatRate: 16,
    laborLoadFactor: 1.24,
    pricing: { starterLocal: 29, starterUsd: 41, proLocal: 55, proUsd: 77 },
    paymentMethods: ["CliQ", "بطاقة بنكية", "زين كاش"],
    deliveryApps: ["طلبات", "كريم فود"],
    heroBadge: "المدير المالي الذكي للمشاريع والمطاعم في الأردن",
    heroPainLine:
      "افصل ضريبة المبيعات الـ 16% من كاشك يومياً، وأوقف تسرب الأرباح في الهدر والخصومات غير المحسوبة.",
    painPoints: [
      "حجز تلقائي لضريبة الـ 16% وتكاليف الضمان الاجتماعي",
      "حاسبة فخ الخصم وكشف عمولات تطبيقات التوصيل الفعلية",
      "تتبع يومي لأسعار الموردين ونقطة التعادل اليومية",
    ],
  },
  LB: {
    code: "LB",
    nameAr: "لبنان",
    flag: "🇱🇧",
    currencyCode: "USD",
    currencySymbol: "$",
    usdRate: 1,
    dualUsdTracking: true,
    defaultVatRate: 11,
    laborLoadFactor: 1.18,
    pricing: { starterLocal: 35, starterUsd: 35, proLocal: 65, proUsd: 65 },
    paymentMethods: ["Whish Money", "OMT", "بطاقة دولية"],
    deliveryApps: ["Toters", "Gozilla"],
    heroBadge: "إدارة السيولة وضبط الهدر بالدولار للمشاريع في لبنان",
    heroPainLine:
      "اضبط تكلفة المولدات، والـ TVA 11%، وهدر المطبخ والعمولات في لوحة واحدة تعمل عبر واتساب.",
    painPoints: [
      "مراقبة فورية لتكلفة الطاقة والمشتريات اليومية بالدولار",
      "كشف تسرب المخزون ومقارنة فواتير الموردين تلقائياً",
      "تحليل هوامش تطبيقات التوصيل والربح الصافي اليومي",
    ],
  },
  PS: {
    code: "PS",
    nameAr: "فلسطين",
    flag: "🇵🇸",
    currencyCode: "ILS",
    currencySymbol: "₪",
    usdRate: 3.7,
    dualUsdTracking: true,
    defaultVatRate: 16,
    laborLoadFactor: 1.18,
    pricing: { starterLocal: 110, starterUsd: 30, proLocal: 199, proUsd: 54 },
    paymentMethods: ["بطاقة بنكية", "تحويل بنكي", "محافظ محلية"],
    deliveryApps: ["تطبيقات محلية"],
    heroBadge: "رادار الكاش وضبط التكاليف للمشاريع في فلسطين",
    heroPainLine:
      "راقب الكاش مقابل البيع الآجل والذمم، واعرف نقطة تعادلك اليومية وصافي ربحك الحقيقي بدون تعقيد.",
    painPoints: [
      "إدارة ذكية لفجوة البيع الآجل والديون والمخزون الراكد",
      "عزل الضريبة وفصل سحوبات المالك عن مال الموردين",
      "متابعة لحظية عبر واتساب وتقارير PDF جاهزة",
    ],
  },
  MA: {
    code: "MA",
    nameAr: "المغرب",
    flag: "🇲🇦",
    currencyCode: "MAD",
    currencySymbol: "د.م",
    usdRate: 10,
    dualUsdTracking: false,
    defaultVatRate: 20,
    laborLoadFactor: 1.26,
    pricing: { starterLocal: 290, starterUsd: 29, proLocal: 550, proUsd: 55 },
    paymentMethods: ["CMI", "بطاقة بنكية", "تحويل بنكي"],
    deliveryApps: ["Glovo", "Jumia Food"],
    heroBadge: "المدير المالي الذكي للمشاريع والمطاعم في المغرب",
    heroPainLine:
      "اعرف ربحك الصافي الحقيقي بعد ضريبة الـ TVA 20% وعمولات Glovo وهدر المخزون عبر واتساب فقط.",
    painPoints: [
      "فصل آلي لضريبة الـ TVA وقسط الإيجار والـ CNSS يومياً",
      "كشف تسرب الخامات ومراقبة أسعار الموردين",
      "محاكي قرارات فوري قبل إطلاق أي تخفيضات أو توسع",
    ],
  },
  DZ: {
    code: "DZ",
    nameAr: "الجزائر",
    flag: "🇩🇿",
    currencyCode: "DZD",
    currencySymbol: "د.ج",
    usdRate: 135,
    dualUsdTracking: true,
    defaultVatRate: 19,
    laborLoadFactor: 1.25,
    pricing: { starterLocal: 3900, starterUsd: 29, proLocal: 6900, proUsd: 51 },
    paymentMethods: ["بريدي موب / الذهبية", "بطاقة دولية"],
    deliveryApps: ["Yassir Express", "Jumia"],
    heroBadge: "رادار ضبط الكاش والهدر للمشاريع في الجزائر",
    heroPainLine:
      "تتبع مصاريفك وفواتيرك عبر واتساب، واكتشف أين تضيع الأرباح بين المخزون الراكد والديون والهدر.",
    painPoints: [
      "كشف المخزون الراكد وفجوة الديون الآجلة والسيولة",
      "مراقبة زيادات أسعار الموردين وهدر المطبخ",
      "توزيع يومي للكاش وفصل المصاريف الشخصية عن المشروع",
    ],
  },
  TN: {
    code: "TN",
    nameAr: "تونس",
    flag: "🇹🇳",
    currencyCode: "TND",
    currencySymbol: "د.ت",
    usdRate: 3.15,
    dualUsdTracking: true,
    defaultVatRate: 19,
    laborLoadFactor: 1.26,
    pricing: { starterLocal: 89, starterUsd: 28, proLocal: 165, proUsd: 52 },
    paymentMethods: ["بطاقة بنكية", "D17", "تحويل بنكي"],
    deliveryApps: ["Glovo", "Yassir"],
    heroBadge: "مديرك المالي الذكي لضبط الهدر والسيولة في تونس",
    heroPainLine:
      "اكتشف التسريبات المالية الصامتة، وراقب نقطة تعادلك اليومية وصافي ربحك الحقيقي من هاتفك.",
    painPoints: [
      "عزل الضريبة وحساب التكلفة الحقيقية للعمالة والموردين",
      "كشف الهدر اليومي وتقييم المخزون النايم",
      "تقارير أسبوعية واضحة ومحاكاة فورية لأثر الخصومات",
    ],
  },
  LY: {
    code: "LY",
    nameAr: "ليبيا",
    flag: "🇱🇾",
    currencyCode: "LYD",
    currencySymbol: "د.ل",
    usdRate: 4.85,
    dualUsdTracking: true,
    defaultVatRate: 0,
    laborLoadFactor: 1.15,
    pricing: { starterLocal: 169, starterUsd: 35, proLocal: 310, proUsd: 64 },
    paymentMethods: ["تداول / سداد", "بطاقة دولية", "تحويل محلي"],
    deliveryApps: ["بريستو (Presto)", "تطبيقات محلية"],
    heroBadge: "رادار السيولة والأرباح للمشاريع والمطاعم في ليبيا",
    heroPainLine:
      "تابع كاشك اليومي بالدينار والدولار، واكشف الهدر وتسرب المخزون قبل أن يبتلع أرباحك.",
    painPoints: [
      "تتبع مزدوج بالدينار والدولار لحماية رأس المال العامل",
      "كشف سرقات وهدر المطبخ والمخازن وزيادات الموردين",
      "لوحة توزيع كاش يومية بسيطة عبر واتساب",
    ],
  },
  YE: {
    code: "YE",
    nameAr: "اليمن",
    flag: "🇾🇪",
    currencyCode: "USD",
    currencySymbol: "$",
    usdRate: 1,
    dualUsdTracking: true,
    defaultVatRate: 0,
    laborLoadFactor: 1.1,
    pricing: { starterLocal: 22, starterUsd: 22, proLocal: 42, proUsd: 42 },
    paymentMethods: ["الكريمي / حوالة محلية", "بطاقة دولية"],
    deliveryApps: ["تطبيقات محلية"],
    heroBadge: "ضبط الكاش والربح الحقيقي بالدولار للمشاريع في اليمن",
    heroPainLine:
      "احمِ رأس مالك من تقلبات الصرف، وراقب الذمم الآجلة والهدر اليومي في دقائق عبر واتساب.",
    painPoints: [
      "تقييم مستمر بالدولار أو الريال السعودي لحماية رأس المال",
      "مراقبة البيع الآجل والمخزون الراكد وسحوبات الدرج",
      "تنبيهات فورية عند ارتفاع أسعار الموردين",
    ],
  },
  SD: {
    code: "SD",
    nameAr: "السودان",
    flag: "🇸🇩",
    currencyCode: "USD",
    currencySymbol: "$",
    usdRate: 1,
    dualUsdTracking: true,
    defaultVatRate: 0,
    laborLoadFactor: 1.1,
    pricing: { starterLocal: 20, starterUsd: 20, proLocal: 39, proUsd: 39 },
    paymentMethods: ["بنكك / تحويل", "USDT"],
    deliveryApps: ["توصيل مباشر"],
    heroBadge: "حماية رأس المال وضبط السيولة للتجار والمشاريع في السودان",
    heroPainLine:
      "اعرف ربحك الحقيقي بالدولار مقابل المبيعات اليومية، وأوقف تآكل البضاعة بسبب تقلب الصرف.",
    painPoints: [
      "ربط تلقائي بسعر الصرف اليومي لمنع البيع بخسارة",
      "فصل الكاش الحقيقي عن الديون والبيع الآجل",
      "إدخال سريع عبر واتساب وتقارير فورية واضحة",
    ],
  },
  MR: {
    code: "MR",
    nameAr: "موريتانيا",
    flag: "🇲🇷",
    currencyCode: "MRU",
    currencySymbol: "أ.م",
    usdRate: 39.8,
    dualUsdTracking: true,
    defaultVatRate: 16,
    laborLoadFactor: 1.18,
    pricing: { starterLocal: 990, starterUsd: 25, proLocal: 1850, proUsd: 46 },
    paymentMethods: ["بنكيلي", "بطاقة دولية"],
    deliveryApps: ["توصيل محلي"],
    heroBadge: "رادار الكاش والأرباح للمشاريع الصغيرة في موريتانيا",
    heroPainLine:
      "ضبط كامل للسيولة والمخزون والموردين عبر واتساب بدون الحاجة لبرامج محاسبية معقدة.",
    painPoints: [
      "فصل مال الموردين والإيجار عن صافي الربح اليومي",
      "كشف المخزون الراكد وفجوة التحصيل الآجل",
      "تنبيهات فورية لأي زيادة غير متوقعة في المصاريف",
    ],
  },
  SO: {
    code: "SO",
    nameAr: "الصومال",
    flag: "🇸🇴",
    currencyCode: "USD",
    currencySymbol: "$",
    usdRate: 1,
    dualUsdTracking: false,
    defaultVatRate: 0,
    laborLoadFactor: 1.1,
    pricing: { starterLocal: 22, starterUsd: 22, proLocal: 42, proUsd: 42 },
    paymentMethods: ["EVC Plus", "بطاقة دولية"],
    deliveryApps: ["توصيل محلي"],
    heroBadge: "المدير المالي الذكي للمشاريع والتجار في الصومال",
    heroPainLine:
      "راقب مبيعاتك وهدر المخزون وصافي ربحك اليومي بالدولار عبر واتساب في أقل من دقيقتين.",
    painPoints: [
      "توزيع يومي للكاش وضبط الديون والموردين",
      "كشف تسرب المخزون وزيادات أسعار التوريد",
      "تقرير أسبوعي مبسط لصاحب المشروع",
    ],
  },
  DJ: {
    code: "DJ",
    nameAr: "جيبوتي",
    flag: "🇩🇯",
    currencyCode: "DJF",
    currencySymbol: "ف.ج",
    usdRate: 177.7,
    dualUsdTracking: false,
    defaultVatRate: 10,
    laborLoadFactor: 1.2,
    pricing: { starterLocal: 4900, starterUsd: 28, proLocal: 8900, proUsd: 50 },
    paymentMethods: ["بطاقة دولية", "تحويل بنكي"],
    deliveryApps: ["توصيل محلي"],
    heroBadge: "رادار الكاش والأرباح للمنشآت الصغيرة في جيبوتي",
    heroPainLine:
      "اكتشف التسريبات المالية الخفية واضبط سيولتك اليومية عبر واتساب ولوحة تحكم فورية.",
    painPoints: [
      "توزيع الكاش اليومي على الموردين والإيجار والربح الصافي",
      "كشف الهدر والمخزون الراكد وفجوة الآجل",
      "محاكي قرارات فوري قبل أي خصم أو توسع",
    ],
  },
  KM: {
    code: "KM",
    nameAr: "جزر القمر",
    flag: "🇰🇲",
    currencyCode: "KMF",
    currencySymbol: "ف.ق",
    usdRate: 455,
    dualUsdTracking: false,
    defaultVatRate: 10,
    laborLoadFactor: 1.18,
    pricing: { starterLocal: 11000, starterUsd: 24, proLocal: 20000, proUsd: 44 },
    paymentMethods: ["بطاقة دولية", "تحويل بنكي"],
    deliveryApps: ["توصيل محلي"],
    heroBadge: "المدير المالي الذكي للمشاريع الصغيرة في جزر القمر",
    heroPainLine:
      "حوّل فواتيرك اليومية على واتساب إلى قرارات مالية دقيقة تحمي أرباحك من التسرب.",
    painPoints: [
      "مراقبة نقطة التعادل اليومية وصافي الكاش الحر",
      "رصد زيادات الموردين وهدر المخزون تلقائياً",
      "تقارير تنفيذية جاهزة بضغطة زر",
    ],
  },
  INTL: {
    code: "INTL",
    nameAr: "دولي (USD)",
    flag: "🌍",
    currencyCode: "USD",
    currencySymbol: "$",
    usdRate: 1,
    dualUsdTracking: false,
    defaultVatRate: 0,
    laborLoadFactor: 1.25,
    pricing: { starterLocal: 49, starterUsd: 49, proLocal: 99, proUsd: 99 },
    paymentMethods: ["بطاقة ائتمانية", "Apple Pay", "Lemon Squeezy"],
    deliveryApps: ["Uber Eats", "DoorDash", "Deliveroo"],
    heroBadge: "المدير المالي الذكي للمشاريع العربية حول العالم",
    heroPainLine:
      "حوّل فواتيرك ومبيعاتك اليومية على واتساب إلى لوحة مدير مالي تكشف الهدر وتحمي الكاش.",
    painPoints: [
      "تحليل ذكي للفواتير باللغات العربية والتركية والإنجليزية",
      "توزيع يومي للكاش وكشف القتلة الماليين الـ 11 تلقائياً",
      "محاكي قرارات فوري قبل أي خصم أو حملة إعلانية",
    ],
  },
};

export const COUNTRY_LIST: CountryProfile[] = Object.values(COUNTRIES);

export function getCountryProfile(code?: string | null): CountryProfile {
  if (!code) return COUNTRIES[DEFAULT_COUNTRY_CODE];
  const upper = code.toUpperCase();
  return COUNTRIES[upper] || COUNTRIES.INTL;
}

export function formatMoney(amount: number, country: CountryProfile): string {
  const formatted = new Intl.NumberFormat("en-US", {
    maximumFractionDigits: country.usdRate < 1 ? 2 : 0,
  }).format(amount);
  return `${formatted} ${country.currencySymbol}`;
}