export const CATEGORY_LABELS: Record<string, string> = {
  laptops: "Ноутбуки",
  printers: "МФУ и принтеры",
  chairs: "Офисные кресла",
  coffee: "Кофе и чай",
  paper: "Бумага и канцелярия",
  networking: "Сетевое оборудование",
  cleaning: "Уборка и химия",
  medical: "Медицинские расходники"
};

export const ROLE_LABELS: Record<string, string> = {
  it_procurement: "ИТ-закупки",
  office_manager: "Офис-менеджмент",
  clinic_supply: "Снабжение клиники",
  warehouse_manager: "Склад и логистика",
  school_admin: "Администрация школы",
  finance_manager: "Финансовый блок"
};

export const STOCK_STATUS_LABELS: Record<string, string> = {
  in_stock: "в наличии",
  limited: "остаток ограничен",
  preorder: "под заказ"
};

export const CONCEPT_LABELS: Record<string, string> = {
  office_work: "офисная работа",
  mobile_work: "мобильная работа",
  developer_work: "рабочая станция для ИТ",
  long_battery: "долгая автономность",
  rugged: "усиленный корпус",
  laser_print: "лазерная печать",
  ink_print: "струйная печать",
  high_volume: "большой поток документов",
  color_print: "цветная печать",
  mono_print: "монохромная печать",
  network_ready: "сетевое подключение",
  quiet_operation: "тихая работа",
  ergonomic: "эргономика",
  long_shift: "работа полный день",
  lumbar_support: "поддержка спины",
  guest_zone: "переговорная / гостевая зона",
  premium_experience: "премиальный опыт",
  daily_supply: "ежедневный расход",
  economy: "экономичность",
  presentation: "презентационное качество",
  archive: "архивное хранение",
  wifi_coverage: "покрытие Wi-Fi",
  network_core: "ядро сети",
  secure_vpn: "защищенный удаленный доступ",
  warehouse_coverage: "покрытие для склада",
  deep_cleaning: "глубокая очистка",
  hypoallergenic: "гипоаллергенность",
  medical_grade: "медицинский стандарт",
  sterile: "стерильность",
  skin_safe: "бережный контакт с кожей",
  bulk_supply: "поставка большими партиями"
};

export const SYNONYM_GROUPS: Record<string, string[]> = {
  ноутбук: ["ноут", "ноутбук", "лэптоп", "ультрабук"],
  мфу: ["мфу", "копир", "многофункциональный"],
  принтер: ["принтер", "печать", "печатать"],
  кресло: ["кресло", "стул", "сиденье"],
  эргономичный: ["эргономичный", "анатомический", "ортопедический"],
  бумага: ["бумага", "лист", "пачка"],
  кофе: ["кофе", "зерно", "капсула", "арабика"],
  дезинфекция: ["дезинфекция", "антисептик", "дезсредство", "обеззараживание"],
  перчатки: ["перчатки", "нитрил", "латекс"],
  сеть: ["сеть", "wifi", "вайфай", "lan"],
  точка: ["точка", "accesspoint", "ап", "роутер"],
  тихий: ["тихий", "бесшумный"],
  легкий: ["легкий", "тонкий", "компактный"],
  поток: ["поток", "нагрузка", "объем"],
  склад: ["склад", "ангар", "логистика"],
  клиника: ["клиника", "медицинский", "кабинет", "процедурный"],
  переговорная: ["переговорная", "гостевая", "приемная"]
};

export const CONCEPT_SEED_TOKENS: Record<string, string[]> = {
  office_work: ["офис", "офисный", "таблица", "документ"],
  mobile_work: ["мобильный", "выездной", "командировка", "легкий", "тонкий"],
  developer_work: ["разработка", "код", "виртуализация", "проектирование"],
  long_battery: ["автономность", "батарея", "долгий", "час"],
  rugged: ["усиленный", "защищенный", "прочный"],
  laser_print: ["лазерный", "тонер", "печать"],
  ink_print: ["струйный", "чернила"],
  high_volume: ["поток", "интенсивный", "массовый", "много"],
  color_print: ["цветной", "цвет", "маркетинговый"],
  mono_print: ["моно", "чб", "черно-белый"],
  network_ready: ["сетевой", "ethernet", "lan"],
  quiet_operation: ["тихий", "бесшумный"],
  ergonomic: ["эргономичный", "комфорт", "анатомический"],
  long_shift: ["весь", "день", "8", "час"],
  lumbar_support: ["поясница", "спина", "поддержка"],
  guest_zone: ["переговорная", "гостевой", "приемная"],
  premium_experience: ["премиум", "представительский", "деловой"],
  daily_supply: ["ежедневный", "каждый", "день"],
  economy: ["экономичный", "бюджетный", "выгодный"],
  presentation: ["презентация", "белизна", "клиентский"],
  archive: ["архив", "документооборот"],
  wifi_coverage: ["wifi", "точка", "покрытие", "радиус"],
  network_core: ["ядро", "коммутатор", "uplink"],
  secure_vpn: ["vpn", "безопасный", "удаленный"],
  warehouse_coverage: ["склад", "ангар", "логистика"],
  deep_cleaning: ["глубокий", "чистка", "дезинфекция"],
  hypoallergenic: ["гипоаллергенный", "мягкий", "без", "запаха"],
  medical_grade: ["медицинский", "клиника", "процедурный"],
  sterile: ["стерильный", "асептика"],
  skin_safe: ["кожа", "мягкий", "безлатексный"],
  bulk_supply: ["партия", "короб", "опт", "массовый"]
};

export const PHRASE_CONCEPT_RULES: Array<{ phrases: string[]; concepts: string[] }> = [
  {
    phrases: ["выездн", "командиров", "легк ноут", "тонк ноут"],
    concepts: ["mobile_work", "long_battery"]
  },
  {
    phrases: ["больш поток", "много документ", "интенсив печат"],
    concepts: ["high_volume", "laser_print", "network_ready"]
  },
  {
    phrases: ["весь день", "8 час", "долго сид"],
    concepts: ["ergonomic", "long_shift", "lumbar_support"]
  },
  {
    phrases: ["переговорн", "приемн", "гостев зон"],
    concepts: ["guest_zone", "premium_experience"]
  },
  {
    phrases: ["точка доступ", "wifi склад", "покрыт склад"],
    concepts: ["wifi_coverage", "warehouse_coverage"]
  },
  {
    phrases: ["для клиник", "мед кабинет", "процедурн"],
    concepts: ["medical_grade", "sterile"]
  },
  {
    phrases: ["дезинфекц кабинет", "обеззараживан"],
    concepts: ["deep_cleaning", "medical_grade"]
  }
];

export const ACTION_WEIGHTS: Record<string, number> = {
  search: 0.35,
  view: 0.55,
  click: 0.85,
  purchase: 1.4
};

export const ROLE_PRIORS: Record<
  string,
  {
    categories: Record<string, number>;
    concepts: Record<string, number>;
  }
> = {
  it_procurement: {
    categories: { laptops: 1.2, printers: 0.7, networking: 1.15 },
    concepts: { mobile_work: 0.4, developer_work: 0.45, network_core: 0.55, secure_vpn: 0.35 }
  },
  office_manager: {
    categories: { chairs: 1.15, coffee: 1.05, paper: 1.05, cleaning: 0.75 },
    concepts: { ergonomic: 0.45, guest_zone: 0.55, daily_supply: 0.5, economy: 0.35 }
  },
  clinic_supply: {
    categories: { medical: 1.25, cleaning: 1.0, paper: 0.35, printers: 0.3 },
    concepts: { medical_grade: 0.8, sterile: 0.65, skin_safe: 0.45, bulk_supply: 0.4 }
  },
  warehouse_manager: {
    categories: { networking: 1.0, cleaning: 0.55, paper: 0.2, laptops: 0.25 },
    concepts: { warehouse_coverage: 0.8, wifi_coverage: 0.6, bulk_supply: 0.35, deep_cleaning: 0.25 }
  },
  school_admin: {
    categories: { laptops: 0.9, printers: 0.9, paper: 1.1, chairs: 0.7 },
    concepts: { office_work: 0.45, economy: 0.6, presentation: 0.5, high_volume: 0.35 }
  },
  finance_manager: {
    categories: { laptops: 0.55, chairs: 0.75, coffee: 0.7, paper: 0.8 },
    concepts: { premium_experience: 0.35, ergonomic: 0.35, archive: 0.45, economy: 0.3 }
  }
};

export const BRAND_POSITIONING: Record<
  string,
  {
    concepts: Record<string, number>;
    priceBias: number;
  }
> = {
  Lenovo: { concepts: { office_work: 0.3, mobile_work: 0.25 }, priceBias: 0.05 },
  ASUS: { concepts: { mobile_work: 0.35, developer_work: 0.2 }, priceBias: 0.12 },
  HP: { concepts: { office_work: 0.25, economy: 0.12 }, priceBias: -0.04 },
  Dell: { concepts: { developer_work: 0.3, premium_experience: 0.12 }, priceBias: 0.15 },
  Acer: { concepts: { economy: 0.28, office_work: 0.16 }, priceBias: -0.08 },
  Kyocera: { concepts: { high_volume: 0.3, economy: 0.22 }, priceBias: 0.05 },
  Xerox: { concepts: { high_volume: 0.25, color_print: 0.14 }, priceBias: 0.08 },
  Canon: { concepts: { color_print: 0.22, office_work: 0.12 }, priceBias: 0.02 },
  Pantum: { concepts: { economy: 0.26, mono_print: 0.22 }, priceBias: -0.12 },
  Brother: { concepts: { quiet_operation: 0.2, office_work: 0.15 }, priceBias: -0.02 },
  Chairman: { concepts: { ergonomic: 0.18, economy: 0.14 }, priceBias: -0.06 },
  Everprof: { concepts: { ergonomic: 0.26, long_shift: 0.2 }, priceBias: 0.08 },
  Metta: { concepts: { lumbar_support: 0.28, long_shift: 0.22 }, priceBias: 0.1 },
  Brabix: { concepts: { economy: 0.2, guest_zone: 0.12 }, priceBias: -0.12 },
  Norden: { concepts: { premium_experience: 0.22, ergonomic: 0.15 }, priceBias: 0.16 },
  Lavazza: { concepts: { premium_experience: 0.24, guest_zone: 0.2 }, priceBias: 0.2 },
  Jardin: { concepts: { daily_supply: 0.2, premium_experience: 0.12 }, priceBias: 0.04 },
  Paulig: { concepts: { daily_supply: 0.16, economy: 0.1 }, priceBias: 0.01 },
  Tchibo: { concepts: { daily_supply: 0.18, economy: 0.08 }, priceBias: -0.04 },
  "Julius Meinl": { concepts: { premium_experience: 0.25, guest_zone: 0.22 }, priceBias: 0.22 },
  SvetoCopy: { concepts: { economy: 0.24, daily_supply: 0.18 }, priceBias: -0.08 },
  Brauberg: { concepts: { economy: 0.18, presentation: 0.08 }, priceBias: -0.1 },
  "ErichKrause": { concepts: { presentation: 0.12, archive: 0.15 }, priceBias: 0.02 },
  MikroTik: { concepts: { network_core: 0.32, secure_vpn: 0.2 }, priceBias: 0.02 },
  "TP-Link": { concepts: { wifi_coverage: 0.24, economy: 0.14 }, priceBias: -0.05 },
  Cisco: { concepts: { network_core: 0.34, secure_vpn: 0.22 }, priceBias: 0.24 },
  Keenetic: { concepts: { secure_vpn: 0.18, wifi_coverage: 0.18 }, priceBias: 0.06 },
  Ubiquiti: { concepts: { warehouse_coverage: 0.3, wifi_coverage: 0.28 }, priceBias: 0.2 },
  Grass: { concepts: { deep_cleaning: 0.24, economy: 0.12 }, priceBias: -0.04 },
  "Pro-Brite": { concepts: { deep_cleaning: 0.21, daily_supply: 0.1 }, priceBias: 0.01 },
  Kiehl: { concepts: { hypoallergenic: 0.2, premium_experience: 0.08 }, priceBias: 0.12 },
  Ecover: { concepts: { hypoallergenic: 0.28, daily_supply: 0.12 }, priceBias: 0.1 },
  Hartmann: { concepts: { medical_grade: 0.28, skin_safe: 0.18 }, priceBias: 0.14 },
  Benovy: { concepts: { bulk_supply: 0.22, economy: 0.1 }, priceBias: -0.02 },
  Medicom: { concepts: { sterile: 0.24, medical_grade: 0.22 }, priceBias: 0.1 },
  "Kimberly-Clark": { concepts: { skin_safe: 0.18, bulk_supply: 0.18 }, priceBias: 0.12 }
};
