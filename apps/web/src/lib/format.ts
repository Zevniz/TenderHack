const categoryLabels: Record<string, string> = {
  laptops: "Ноутбуки",
  printers: "МФУ и принтеры",
  chairs: "Офисные кресла",
  coffee: "Кофе и чай",
  paper: "Бумага и канцелярия",
  networking: "Сетевое оборудование",
  cleaning: "Уборка и химия",
  medical: "Медицинские расходники"
};

const roleLabels: Record<string, string> = {
  it_procurement: "ИТ-закупки",
  office_manager: "Офис-менеджмент",
  clinic_supply: "Снабжение клиники",
  warehouse_manager: "Склад и логистика",
  school_admin: "Администрация школы",
  finance_manager: "Финансовый блок"
};

const conceptLabels: Record<string, string> = {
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
  guest_zone: "гостевая и переговорная зона",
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

const stockLabels: Record<string, string> = {
  in_stock: "в наличии",
  limited: "остаток ограничен",
  preorder: "под заказ"
};

export function formatCategory(input: string): string {
  return categoryLabels[input] ?? input;
}

export function formatRole(input: string): string {
  return roleLabels[input] ?? input;
}

export function formatConcept(input: string): string {
  return conceptLabels[input] ?? input;
}

export function formatStock(input: string): string {
  return stockLabels[input] ?? input;
}
