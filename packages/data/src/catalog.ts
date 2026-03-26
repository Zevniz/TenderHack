import { BRAND_POSITIONING, CATEGORY_LABELS } from "../../shared/src/domain";
import { createRandom } from "../../shared/src/random";
import type { Product, WeightedValue } from "../../shared/src/types";

interface ProductTemplate {
  key: string;
  label: string;
  subcategory: string;
  modelCodes: string[];
  basePrice: number;
  priceSwing: number;
  concepts: Record<string, number>;
  tags: string[];
  imageHint: string;
  titleSuffixes?: string[];
  attributeOptions: Record<string, string[]>;
  descriptionBits: string[];
}

interface CategorySpec {
  id: keyof typeof CATEGORY_LABELS;
  brands: string[];
  vendors: string[];
  unit: string;
  templates: ProductTemplate[];
}

function toWeightedValues(input: Record<string, number>): WeightedValue[] {
  return Object.entries(input).map(([key, weight]) => ({ key, weight: Number(weight.toFixed(3)) }));
}

const CATEGORY_SPECS: CategorySpec[] = [
  {
    id: "laptops",
    brands: ["Lenovo", "ASUS", "HP", "Dell", "Acer"],
    vendors: ["ТехноПоставка", "Северный Дистрибьютор", "B2B Digital Hub"],
    unit: "шт.",
    templates: [
      {
        key: "mobile_ultrabook",
        label: "Ноутбук",
        subcategory: "Мобильный ультрабук",
        modelCodes: ["Travel", "Air", "Move", "Sprint", "Aero"],
        basePrice: 84500,
        priceSwing: 18000,
        concepts: { office_work: 0.8, mobile_work: 1, long_battery: 0.9 },
        tags: ["тонкий", "легкий", "командировки", "выездная команда"],
        imageHint: "Slim magnesium laptop on brushed steel table",
        titleSuffixes: ["14", "13", "Slim"],
        attributeOptions: {
          Диагональ: ['13.3"', '14"', '14.5"'],
          ОЗУ: ["16 ГБ", "32 ГБ"],
          SSD: ["512 ГБ", "1 ТБ"],
          Вес: ["1.12 кг", "1.24 кг", "1.31 кг"],
          Автономность: ["14 ч", "16 ч", "18 ч"],
          Процессор: ["Intel Core Ultra 5", "Intel Core i5", "AMD Ryzen 7"]
        },
        descriptionBits: [
          "Легкий алюминиевый корпус и тихая система охлаждения.",
          "Подходит для выездных сотрудников и проектных команд.",
          "Стабильно держит рабочий день без подзарядки."
        ]
      },
      {
        key: "business_standard",
        label: "Ноутбук",
        subcategory: "Бизнес-ноутбук",
        modelCodes: ["ProDesk", "Office", "Work", "Focus", "Core"],
        basePrice: 72900,
        priceSwing: 14000,
        concepts: { office_work: 1, economy: 0.3, network_ready: 0.25 },
        tags: ["офис", "закупка для сотрудников", "документы", "таблицы"],
        imageHint: "Business laptop with spreadsheet on minimal desk",
        titleSuffixes: ["15", "Business", "Pro"],
        attributeOptions: {
          Диагональ: ['14"', '15.6"'],
          ОЗУ: ["8 ГБ", "16 ГБ"],
          SSD: ["256 ГБ", "512 ГБ"],
          Вес: ["1.52 кг", "1.64 кг"],
          Автономность: ["10 ч", "12 ч", "14 ч"],
          Процессор: ["Intel Core i5", "AMD Ryzen 5", "Intel Core i7"]
        },
        descriptionBits: [
          "Баланс цены, надежности и удобства для массового обновления парка.",
          "Комфортная клавиатура и набор портов для офисной периферии.",
          "Оптимален для документов, видеозвонков и типовых бизнес-сценариев."
        ]
      },
      {
        key: "dev_workstation",
        label: "Ноутбук",
        subcategory: "Рабочая станция",
        modelCodes: ["Forge", "Studio", "Code", "Matrix", "Vertex"],
        basePrice: 121000,
        priceSwing: 26000,
        concepts: { developer_work: 1, office_work: 0.4, premium_experience: 0.3 },
        tags: ["разработка", "виртуализация", "аналитика", "сложные задачи"],
        imageHint: "High-performance laptop with terminal and diagrams",
        titleSuffixes: ["16", "WS", "Pro"],
        attributeOptions: {
          Диагональ: ['15.6"', '16"'],
          ОЗУ: ["32 ГБ", "64 ГБ"],
          SSD: ["1 ТБ", "2 ТБ"],
          Вес: ["1.78 кг", "1.94 кг", "2.05 кг"],
          Автономность: ["9 ч", "11 ч"],
          Процессор: ["Intel Core Ultra 7", "AMD Ryzen 9", "Intel Core i9"]
        },
        descriptionBits: [
          "Запас производительности под IDE, аналитические модели и виртуальные машины.",
          "Тянет тяжелые презентации, многовкладочный браузер и developer workflow.",
          "Надежная корпоративная конфигурация для ведущих специалистов."
        ]
      }
    ]
  },
  {
    id: "printers",
    brands: ["Kyocera", "Xerox", "Canon", "Pantum", "Brother"],
    vendors: ["Print Office Trade", "Северный Дистрибьютор", "B2B Digital Hub"],
    unit: "шт.",
    templates: [
      {
        key: "compact_mfp",
        label: "МФУ",
        subcategory: "Компактное МФУ",
        modelCodes: ["Flow", "Desk", "Core", "Mini", "Box"],
        basePrice: 28600,
        priceSwing: 6500,
        concepts: { office_work: 0.7, mono_print: 0.7, network_ready: 0.45, economy: 0.35 },
        tags: ["малый офис", "сканирование", "копирование", "сетевое"],
        imageHint: "Compact office multifunction printer on dark cabinet",
        titleSuffixes: ["MFP", "Net", "Scan"],
        attributeOptions: {
          Скорость: ["28 стр/мин", "32 стр/мин", "35 стр/мин"],
          Цветность: ["моно"],
          Дуплекс: ["авто"],
          Подключение: ["USB / LAN", "Wi-Fi / LAN"],
          Лоток: ["250 листов", "300 листов"]
        },
        descriptionBits: [
          "Уверенно справляется с типовым офисным документооборотом.",
          "Сканирование в папку и базовое сетевое администрирование.",
          "Хороший вариант для кабинета, филиала или back-office зоны."
        ]
      },
      {
        key: "high_volume_laser",
        label: "МФУ",
        subcategory: "Высоконагруженное лазерное МФУ",
        modelCodes: ["Stream", "Volume", "Task", "Batch", "Fleet"],
        basePrice: 88400,
        priceSwing: 21000,
        concepts: { laser_print: 1, high_volume: 1, mono_print: 0.85, network_ready: 0.75 },
        tags: ["большой поток", "серверная печать", "документооборот", "дуплекс"],
        imageHint: "Large enterprise laser printer in copy room",
        titleSuffixes: ["XL", "Enterprise", "Duplex"],
        attributeOptions: {
          Скорость: ["45 стр/мин", "52 стр/мин", "60 стр/мин"],
          Цветность: ["моно"],
          Дуплекс: ["авто"],
          Подключение: ["LAN / USB", "LAN / Wi-Fi"],
          Лоток: ["650 листов", "850 листов", "1200 листов"]
        },
        descriptionBits: [
          "Рассчитано на интенсивную печать в общем отделе и архивном блоке.",
          "Высокий ресурс расходников и стабильная работа в пиковые часы.",
          "Подходит для бухгалтерии, документооборота и сервисных центров."
        ]
      },
      {
        key: "color_laser",
        label: "МФУ",
        subcategory: "Цветное лазерное МФУ",
        modelCodes: ["Color", "Pixel", "Brand", "Vista", "Palette"],
        basePrice: 69300,
        priceSwing: 16000,
        concepts: { laser_print: 0.9, color_print: 1, network_ready: 0.6, presentation: 0.55 },
        tags: ["маркетинг", "презентации", "цветная печать", "сканирование"],
        imageHint: "Color office printer with marketing collateral",
        titleSuffixes: ["Color", "Pro", "Studio"],
        attributeOptions: {
          Скорость: ["26 стр/мин", "31 стр/мин", "35 стр/мин"],
          Цветность: ["цветной"],
          Дуплекс: ["авто"],
          Подключение: ["LAN / USB", "LAN / Wi-Fi"],
          Лоток: ["300 листов", "500 листов"]
        },
        descriptionBits: [
          "Печатает клиентские материалы, презентации и цветные отчеты без очередей.",
          "Удобный баланс между качеством цветной печати и стоимостью владения.",
          "Подходит для переговорных, маркетинга и представительских зон."
        ]
      }
    ]
  },
  {
    id: "chairs",
    brands: ["Chairman", "Everprof", "Metta", "Brabix", "Norden"],
    vendors: ["Office Space Market", "Мебель B2B", "ТехноПоставка"],
    unit: "шт.",
    templates: [
      {
        key: "ergonomic_mesh",
        label: "Кресло",
        subcategory: "Эргономичное сетчатое кресло",
        modelCodes: ["Flow", "Air", "Mesh", "Dynamic", "Ergo"],
        basePrice: 25400,
        priceSwing: 7000,
        concepts: { ergonomic: 1, long_shift: 0.9, lumbar_support: 0.8 },
        tags: ["на весь день", "спина", "оператор", "сетчатая спинка"],
        imageHint: "Ergonomic mesh chair in calm modern office",
        titleSuffixes: ["Ergo", "Mesh", "Pro"],
        attributeOptions: {
          Материал: ["сетка / ткань", "сетка / эко-кожа"],
          Поддержка: ["поясничная", "поясничная 3D"],
          Подлокотники: ["2D", "3D", "фиксированные"],
          Максимум: ["120 кг", "130 кг", "150 кг"]
        },
        descriptionBits: [
          "Комфортно переживает длинные рабочие смены и плотные встречи.",
          "Сетчатая спинка снижает перегрев в открытом офисе.",
          "Хорошо подходит сотрудникам, которые проводят за столом большую часть дня."
        ]
      },
      {
        key: "executive_comfort",
        label: "Кресло",
        subcategory: "Представительское кресло",
        modelCodes: ["Status", "Chief", "Select", "Director", "Prime"],
        basePrice: 33800,
        priceSwing: 9000,
        concepts: { premium_experience: 1, guest_zone: 0.65, ergonomic: 0.45 },
        tags: ["кабинет", "переговорная", "представительское", "руководитель"],
        imageHint: "Executive leather chair near dark wood meeting table",
        titleSuffixes: ["Premium", "Office", "Plus"],
        attributeOptions: {
          Материал: ["эко-кожа", "натуральная кожа / эко-кожа"],
          Поддержка: ["поясничная", "шейная"],
          Подлокотники: ["мягкие", "хром / мягкие"],
          Максимум: ["120 кг", "140 кг", "150 кг"]
        },
        descriptionBits: [
          "Создает представительский вид кабинета и зоны переговоров.",
          "Мягкая посадка и высокий подголовник для руководителей и гостей.",
          "Используется там, где внешний вид мебели так же важен, как удобство."
        ]
      },
      {
        key: "budget_operator",
        label: "Кресло",
        subcategory: "Операторское кресло",
        modelCodes: ["Task", "Base", "Shift", "Line", "Desk"],
        basePrice: 12900,
        priceSwing: 3800,
        concepts: { long_shift: 0.6, economy: 0.7, office_work: 0.45 },
        tags: ["массовая закупка", "колл-центр", "оператор", "бюджетно"],
        imageHint: "Operator office chair in practical workspace",
        titleSuffixes: ["Base", "Work", "Smart"],
        attributeOptions: {
          Материал: ["ткань", "ткань / экокожа"],
          Поддержка: ["базовая", "усиленная"],
          Подлокотники: ["фиксированные", "съемные"],
          Максимум: ["100 кг", "110 кг", "120 кг"]
        },
        descriptionBits: [
          "Оптимален для массового оснащения рабочих мест без переплаты.",
          "Простая сборка и понятная эксплуатация для распределенных офисов.",
          "Хороший вариант, когда важен баланс цены и надежности."
        ]
      }
    ]
  },
  {
    id: "coffee",
    brands: ["Lavazza", "Jardin", "Paulig", "Tchibo", "Julius Meinl"],
    vendors: ["Food Supply Hub", "Office Space Market", "B2B Horeca"],
    unit: "упак.",
    templates: [
      {
        key: "premium_beans",
        label: "Кофе",
        subcategory: "Премиальный зерновой кофе",
        modelCodes: ["Gold", "Classico", "Elegance", "Reserve", "Barista"],
        basePrice: 1640,
        priceSwing: 420,
        concepts: { premium_experience: 1, guest_zone: 0.7, daily_supply: 0.15 },
        tags: ["переговорная", "гости", "зерно", "деловая зона"],
        imageHint: "Premium coffee beans in matte packaging on stone counter",
        titleSuffixes: ["1 кг", "зерно", "signature"],
        attributeOptions: {
          Формат: ["зерно 1 кг", "зерно 750 г"],
          Обжарка: ["средняя", "средне-темная"],
          Профиль: ["шоколад / орех", "цитрус / какао", "карамель / фундук"],
          Интенсивность: ["7/10", "8/10", "9/10"]
        },
        descriptionBits: [
          "Собран под переговорные, гостевые зоны и руководительские кухни.",
          "Выраженный аромат и стабильный вкус в автоматических кофемашинах.",
          "Создает аккуратный премиальный опыт без избыточной экзотики."
        ]
      },
      {
        key: "office_blend",
        label: "Кофе",
        subcategory: "Офисная смесь",
        modelCodes: ["Office", "Daily", "Start", "Desk", "Team"],
        basePrice: 1040,
        priceSwing: 260,
        concepts: { daily_supply: 1, economy: 0.45, premium_experience: 0.15 },
        tags: ["ежедневный", "кофемашина", "офис", "массовый расход"],
        imageHint: "Office coffee pack beside stainless machine",
        titleSuffixes: ["1 кг", "офис", "blend"],
        attributeOptions: {
          Формат: ["зерно 1 кг", "молотый 500 г"],
          Обжарка: ["средняя", "средне-темная"],
          Профиль: ["шоколад / злаки", "орех / карамель"],
          Интенсивность: ["5/10", "6/10", "7/10"]
        },
        descriptionBits: [
          "Стабильный вкус для ежедневного офисного потребления.",
          "Подходит для кофемашин общего пользования и кухонных зон.",
          "Когда важны понятная цена и отсутствие жалоб по вкусу."
        ]
      },
      {
        key: "capsules_meeting",
        label: "Кофе",
        subcategory: "Капсулы для переговорной",
        modelCodes: ["Caps", "Meeting", "Quick", "Moment", "Visit"],
        basePrice: 1190,
        priceSwing: 340,
        concepts: { guest_zone: 0.95, daily_supply: 0.45, premium_experience: 0.55 },
        tags: ["капсулы", "быстро", "переговорная", "гости"],
        imageHint: "Coffee capsules arranged in premium meeting room",
        titleSuffixes: ["10 капсул", "capsule", "meeting"],
        attributeOptions: {
          Формат: ["10 капсул", "20 капсул"],
          Обжарка: ["средняя", "темная"],
          Профиль: ["эспрессо / какао", "фрукты / карамель"],
          Интенсивность: ["6/10", "8/10", "9/10"]
        },
        descriptionBits: [
          "Быстрое приготовление для коротких встреч и гостевых зон.",
          "Удобный формат, когда важна чистота и скорость подачи.",
          "Хорошо показывает себя там, где кофе нужен нерегулярно, но должен быть достойным."
        ]
      }
    ]
  },
  {
    id: "paper",
    brands: ["SvetoCopy", "Xerox", "Brauberg", "ErichKrause", "Canon"],
    vendors: ["Office Space Market", "Print Office Trade", "КанцЛогистик"],
    unit: "пачк.",
    templates: [
      {
        key: "daily_a4",
        label: "Бумага",
        subcategory: "Офисная бумага A4",
        modelCodes: ["Daily", "Office", "Core", "Stack", "Flow"],
        basePrice: 420,
        priceSwing: 80,
        concepts: { daily_supply: 1, economy: 0.45, office_work: 0.35 },
        tags: ["ежедневная печать", "A4", "офис"],
        imageHint: "Stacks of office paper with muted branding",
        titleSuffixes: ["A4", "500 л", "class C"],
        attributeOptions: {
          Формат: ["A4"],
          Плотность: ["80 г/м2"],
          Белизна: ["146 CIE", "150 CIE", "153 CIE"],
          Класс: ["C", "B"]
        },
        descriptionBits: [
          "Стандартная офисная бумага для ежедневной печати и копирования.",
          "Подходит для принтеров, МФУ и внутренних документов.",
          "Оптимальна по стоимости владения для регулярных закупок."
        ]
      },
      {
        key: "presentation_a4",
        label: "Бумага",
        subcategory: "Бумага для презентаций",
        modelCodes: ["Bright", "White", "Presentation", "Client", "Prime"],
        basePrice: 640,
        priceSwing: 120,
        concepts: { presentation: 1, color_print: 0.4, premium_experience: 0.2 },
        tags: ["повышенная белизна", "презентации", "клиентские материалы"],
        imageHint: "Bright white presentation paper with shadow detail",
        titleSuffixes: ["A4", "500 л", "class A"],
        attributeOptions: {
          Формат: ["A4"],
          Плотность: ["90 г/м2", "100 г/м2"],
          Белизна: ["165 CIE", "170 CIE", "172 CIE"],
          Класс: ["A"]
        },
        descriptionBits: [
          "Повышенная белизна и плотность для отчетов и презентаций.",
          "Дает более уверенный вид печатным материалам для встреч с клиентами.",
          "Используется там, где бумага тоже работает на впечатление."
        ]
      },
      {
        key: "archive_box",
        label: "Бумага",
        subcategory: "Архивная бумага",
        modelCodes: ["Archive", "Storage", "Doc", "Safe", "Long"],
        basePrice: 560,
        priceSwing: 90,
        concepts: { archive: 1, daily_supply: 0.45, economy: 0.2 },
        tags: ["архив", "длительное хранение", "документооборот"],
        imageHint: "Archival paper bundles in document storage room",
        titleSuffixes: ["A4", "500 л", "archive"],
        attributeOptions: {
          Формат: ["A4"],
          Плотность: ["80 г/м2", "90 г/м2"],
          Белизна: ["150 CIE", "158 CIE"],
          Класс: ["B", "A"]
        },
        descriptionBits: [
          "Подходит для документов, которые будут храниться долго и часто архивироваться.",
          "Стабильная геометрия листа для потоковой печати договоров и приложений.",
          "Удобный выбор для архивных, кадровых и финансовых подразделений."
        ]
      }
    ]
  },
  {
    id: "networking",
    brands: ["MikroTik", "TP-Link", "Cisco", "Keenetic", "Ubiquiti"],
    vendors: ["B2B Digital Hub", "NetInfra Supply", "Северный Дистрибьютор"],
    unit: "шт.",
    templates: [
      {
        key: "warehouse_ap",
        label: "Точка доступа",
        subcategory: "Складская точка доступа",
        modelCodes: ["Coverage", "Air", "Wide", "Hall", "Zone"],
        basePrice: 22800,
        priceSwing: 6400,
        concepts: { wifi_coverage: 1, warehouse_coverage: 1, network_ready: 0.55 },
        tags: ["склад", "Wi-Fi", "широкое покрытие", "ангар"],
        imageHint: "Industrial Wi-Fi access point in warehouse aisle",
        titleSuffixes: ["Wi-Fi 6", "PoE", "Outdoor"],
        attributeOptions: {
          Стандарт: ["Wi-Fi 6", "Wi-Fi 6E"],
          Радиус: ["180 м", "220 м", "260 м"],
          Питание: ["PoE", "PoE+"],
          Монтаж: ["стена / потолок", "потолок", "мачта"]
        },
        descriptionBits: [
          "Дает стабильное покрытие в складских коридорах и зонах приемки.",
          "Подходит для терминалов сбора данных, инвентаризации и мобильных рабочих мест.",
          "Рассчитана на пыльные помещения и сложную геометрию склада."
        ]
      },
      {
        key: "core_switch",
        label: "Коммутатор",
        subcategory: "Коммутатор ядра",
        modelCodes: ["Core", "Link", "Stack", "Transit", "Edge"],
        basePrice: 48600,
        priceSwing: 14000,
        concepts: { network_core: 1, secure_vpn: 0.4, network_ready: 0.8 },
        tags: ["ядро сети", "uplink", "VLAN", "корпоративная сеть"],
        imageHint: "Enterprise network switch with amber status LEDs",
        titleSuffixes: ["24G", "48G", "SFP+"],
        attributeOptions: {
          Порты: ["24x1G", "48x1G", "24x1G + 4xSFP+"],
          Управление: ["L2+", "L3 Lite", "L3"],
          Питание: ["AC", "Redundant AC"],
          Монтаж: ["стойка 1U"]
        },
        descriptionBits: [
          "Закрывает роль центрального распределения трафика в офисе или филиале.",
          "Поддерживает сегментацию сети и подключение серверного оборудования.",
          "Когда важно, чтобы сеть выдерживала рост без хаотичных апгрейдов."
        ]
      },
      {
        key: "vpn_router",
        label: "Маршрутизатор",
        subcategory: "VPN-маршрутизатор",
        modelCodes: ["Secure", "Shield", "Remote", "Guard", "Branch"],
        basePrice: 31200,
        priceSwing: 8400,
        concepts: { secure_vpn: 1, network_ready: 0.7, office_work: 0.25 },
        tags: ["VPN", "филиал", "удаленный доступ", "безопасность"],
        imageHint: "Secure branch router with subtle industrial backdrop",
        titleSuffixes: ["VPN", "Branch", "Secure"],
        attributeOptions: {
          VPN: ["IPsec / WireGuard", "IPsec / OpenVPN", "WireGuard / SSL VPN"],
          Порты: ["5x1G", "8x1G"],
          Производительность: ["1 Гбит/с", "2 Гбит/с", "2.5 Гбит/с"],
          Монтаж: ["настольный", "стойка 1U"]
        },
        descriptionBits: [
          "Подходит для филиалов, удаленных офисов и защищенного доступа к корпоративным сервисам.",
          "Быстро поднимает туннели и не требует сложной поддержки в ежедневной эксплуатации.",
          "Удобный сценарий, когда нужны сеть и безопасность в одном устройстве."
        ]
      }
    ]
  },
  {
    id: "cleaning",
    brands: ["Grass", "Pro-Brite", "Kiehl", "Ecover", "Hartmann"],
    vendors: ["CleanPro Supply", "Office Space Market", "Med Supply Direct"],
    unit: "шт.",
    templates: [
      {
        key: "deep_disinfectant",
        label: "Средство",
        subcategory: "Дезинфицирующее средство",
        modelCodes: ["Clean", "Steri", "Care", "Shield", "Pure"],
        basePrice: 880,
        priceSwing: 240,
        concepts: { deep_cleaning: 1, medical_grade: 0.65, daily_supply: 0.35 },
        tags: ["дезинфекция", "кабинет", "обработка поверхностей"],
        imageHint: "Disinfectant bottle against clean laboratory backdrop",
        titleSuffixes: ["1 л", "surface", "pro"],
        attributeOptions: {
          Объем: ["1 л", "5 л"],
          Формат: ["концентрат", "готовый раствор"],
          Назначение: ["поверхности", "мебель / ручки", "оборудование"],
          Аромат: ["нейтральный", "без отдушки", "мягкий цитрус"]
        },
        descriptionBits: [
          "Работает по офисным и чувствительным зонам, где нужна заметная дезинфекция.",
          "Подходит для столов, ручек, переговорных и процедурных кабинетов.",
          "Хороший баланс эффективности и удобства повседневного использования."
        ]
      },
      {
        key: "hypo_floor",
        label: "Средство",
        subcategory: "Гипоаллергенный очиститель",
        modelCodes: ["Soft", "Floor", "Calm", "Eco", "Mild"],
        basePrice: 690,
        priceSwing: 180,
        concepts: { hypoallergenic: 1, daily_supply: 0.7, economy: 0.25 },
        tags: ["без запаха", "ежедневная уборка", "полы", "мягкий состав"],
        imageHint: "Minimal cleaning bottle with soft green label",
        titleSuffixes: ["5 л", "gentle", "daily"],
        attributeOptions: {
          Объем: ["1 л", "5 л"],
          Формат: ["концентрат"],
          Назначение: ["полы", "повседневная уборка", "детские / учебные зоны"],
          Аромат: ["без запаха", "легкий травяной"]
        },
        descriptionBits: [
          "Подходит для пространств, где запах и агрессивная химия нежелательны.",
          "Используется в учебных, клиентских и open-space зонах.",
          "Оставляет чистоту без тяжелого химического следа."
        ]
      },
      {
        key: "industrial_cleaner",
        label: "Средство",
        subcategory: "Индустриальный очиститель",
        modelCodes: ["Power", "Heavy", "Batch", "Steel", "Workshop"],
        basePrice: 1190,
        priceSwing: 340,
        concepts: { deep_cleaning: 1, warehouse_coverage: 0.25, bulk_supply: 0.35 },
        tags: ["склад", "масляные загрязнения", "интенсивная уборка"],
        imageHint: "Industrial cleaner canister in warehouse utility area",
        titleSuffixes: ["5 л", "industrial", "strong"],
        attributeOptions: {
          Объем: ["5 л", "10 л"],
          Формат: ["концентрат"],
          Назначение: ["склады / цеха", "погрузочная зона", "металл / бетон"],
          Аромат: ["нейтральный", "технический свежий"]
        },
        descriptionBits: [
          "Справляется с интенсивными загрязнениями на складе и в сервисных помещениях.",
          "Используется там, где обычная офисная химия уже не тянет.",
          "Рационален для объектов с большой площадью и регулярной механизированной уборкой."
        ]
      }
    ]
  },
  {
    id: "medical",
    brands: ["Hartmann", "Benovy", "Medicom", "Kimberly-Clark", "Medline"],
    vendors: ["Med Supply Direct", "CleanPro Supply", "B2B Healthcare Hub"],
    unit: "упак.",
    templates: [
      {
        key: "nitrile_gloves",
        label: "Перчатки",
        subcategory: "Нитриловые перчатки",
        modelCodes: ["Care", "Safe", "Soft", "Medi", "Touch"],
        basePrice: 1040,
        priceSwing: 220,
        concepts: { medical_grade: 0.9, skin_safe: 0.8, bulk_supply: 0.55 },
        tags: ["нитрил", "безлатексные", "клиника", "расходник"],
        imageHint: "Nitrile gloves box with clinical blue accent",
        titleSuffixes: ["100 шт", "нитрил", "powder free"],
        attributeOptions: {
          Размер: ["S", "M", "L"],
          Материал: ["нитрил"],
          Стерильность: ["нестерильные"],
          Цвет: ["синий", "фиолетовый", "черный"]
        },
        descriptionBits: [
          "Безлатексный вариант для процедур, уборки и лабораторных задач.",
          "Удобны при длительном ношении и не раздражают кожу.",
          "Хорошо подходят для регулярной закупки расходников в клинику."
        ]
      },
      {
        key: "sterile_wipes",
        label: "Салфетки",
        subcategory: "Стерильные салфетки",
        modelCodes: ["Steri", "Medi", "Clean", "Clinic", "Prime"],
        basePrice: 670,
        priceSwing: 160,
        concepts: { sterile: 1, medical_grade: 0.7, daily_supply: 0.35 },
        tags: ["стерильно", "процедурная", "одноразовые"],
        imageHint: "Sterile wipes pack on minimal clinical tray",
        titleSuffixes: ["50 шт", "sterile", "clinic"],
        attributeOptions: {
          Размер: ["10x10 см", "15x15 см"],
          Материал: ["спанлейс", "нетканый материал"],
          Стерильность: ["стерильные"],
          Цвет: ["белый"]
        },
        descriptionBits: [
          "Нужны там, где расходники должны быть предсказуемыми и чистыми.",
          "Подходят для процедурных кабинетов и перевязочных зон.",
          "Компактный формат для ежедневного медицинского контура."
        ]
      },
      {
        key: "mask_bulk",
        label: "Маски",
        subcategory: "Медицинские маски",
        modelCodes: ["Air", "Shield", "Clinic", "Guard", "Daily"],
        basePrice: 540,
        priceSwing: 150,
        concepts: { medical_grade: 0.8, bulk_supply: 0.85, economy: 0.35 },
        tags: ["маски", "опт", "клиника", "расходник"],
        imageHint: "Bulk medical masks with soft clinical lighting",
        titleSuffixes: ["50 шт", "medical", "3 ply"],
        attributeOptions: {
          Размер: ["17.5 x 9.5 см"],
          Материал: ["3 слоя", "4 слоя"],
          Стерильность: ["нестерильные"],
          Цвет: ["голубой", "белый"]
        },
        descriptionBits: [
          "Рациональный расходник для регистратур, приемных и процедурных зон.",
          "Поставляется партиями и закрывает ежедневную операционную потребность.",
          "Удобный выбор, когда важны объем и предсказуемость поставки."
        ]
      }
    ]
  }
];

function selectAttributes(template: ProductTemplate, seed: string): Record<string, string> {
  const rng = createRandom(seed);
  return Object.fromEntries(
    Object.entries(template.attributeOptions).map(([key, options]) => [key, rng.pick(options)])
  );
}

function buildDescription(categoryLabel: string, template: ProductTemplate, brand: string, attributes: Record<string, string>): string {
  const attributeSummary = Object.entries(attributes)
    .map(([key, value]) => `${key}: ${value}`)
    .join(", ");

  return `${categoryLabel} ${brand} ${template.subcategory.toLowerCase()}. ${template.descriptionBits.join(" ")} ${attributeSummary}.`;
}

function attributeKeywords(attributes: Record<string, string>): string[] {
  return Object.values(attributes)
    .flatMap((value) => value.toLowerCase().replaceAll("/", " ").replaceAll('"', " ").split(/[\s,]+/))
    .filter((token) => token.length > 1);
}

function buildConcepts(template: ProductTemplate, brand: string): WeightedValue[] {
  const brandPosition = BRAND_POSITIONING[brand]?.concepts ?? {};
  const combined: Record<string, number> = { ...template.concepts };

  for (const [key, weight] of Object.entries(brandPosition)) {
    combined[key] = Number(((combined[key] ?? 0) + weight).toFixed(3));
  }

  return toWeightedValues(combined);
}

function buildPrice(template: ProductTemplate, brand: string, seed: string): number {
  const rng = createRandom(seed);
  const priceBias = BRAND_POSITIONING[brand]?.priceBias ?? 0;
  const randomShift = (rng.next() - 0.5) * template.priceSwing;
  return Math.round(template.basePrice * (1 + priceBias) + randomShift);
}

function buildPopularity(seed: string): number {
  const rng = createRandom(seed);
  return Math.round(45 + rng.next() * 45);
}

function buildRating(seed: string): number {
  const rng = createRandom(seed);
  return Number((4 + rng.next() * 0.9).toFixed(1));
}

export function buildCatalog(seed: string): Product[] {
  const products: Product[] = [];
  let counter = 1;

  for (const category of CATEGORY_SPECS) {
    for (const brand of category.brands) {
      for (const template of category.templates) {
        const variantSeed = `${seed}:${category.id}:${brand}:${template.key}`;
        const variantRng = createRandom(variantSeed);
        const attributes = selectAttributes(template, `${variantSeed}:attributes`);
        const model = variantRng.pick(template.modelCodes);
        const suffix = template.titleSuffixes ? variantRng.pick(template.titleSuffixes) : "";
        const title = `${template.label} ${brand} ${model} ${suffix}`.trim();
        const sku = `TH-${category.id.slice(0, 3).toUpperCase()}-${String(counter).padStart(4, "0")}`;
        const price = buildPrice(template, brand, `${variantSeed}:price`);
        const stockStatus = variantRng.weightedPick([
          { value: "in_stock" as const, weight: 0.72 },
          { value: "limited" as const, weight: 0.2 },
          { value: "preorder" as const, weight: 0.08 }
        ]);
        const deliveryDays = stockStatus === "in_stock" ? variantRng.int(1, 3) : stockStatus === "limited" ? variantRng.int(3, 7) : variantRng.int(7, 15);

        products.push({
          id: `product-${String(counter).padStart(4, "0")}`,
          sku,
          title,
          description: buildDescription(CATEGORY_LABELS[category.id], template, brand, attributes),
          category: category.id,
          subcategory: template.subcategory,
          brand,
          vendor: variantRng.pick(category.vendors),
          price,
          unit: category.unit,
          deliveryDays,
          stockStatus,
          rating: buildRating(`${variantSeed}:rating`),
          popularity: buildPopularity(`${variantSeed}:popularity`),
          tags: [...template.tags, CATEGORY_LABELS[category.id].toLowerCase(), template.subcategory.toLowerCase()],
          attributes,
          attributeKeywords: attributeKeywords(attributes),
          concepts: buildConcepts(template, brand),
          imageHint: template.imageHint
        });
        counter += 1;
      }
    }
  }

  return products;
}
