import type { Product, SearchScenario, User } from "../../shared/src/types";

interface ScenarioTemplate {
  id: string;
  userId: string;
  query: string;
  description: string;
  targetCategories: string[];
  targetConcepts: string[];
  expectedInsights: string[];
}

const SCENARIO_TEMPLATES: ScenarioTemplate[] = [
  {
    id: "scn-it-mobile",
    userId: "user-it-alexei",
    query: "легкий ноутбук для выездных сотрудников",
    description: "ИТ-закупки ищут мобильный парк ноутбуков для командировок и пресейла.",
    targetCategories: ["laptops"],
    targetConcepts: ["mobile_work", "long_battery", "office_work"],
    expectedInsights: ["semantic match for mobile work", "brand bias toward Lenovo / ASUS from history"]
  },
  {
    id: "scn-it-print",
    userId: "user-it-alexei",
    query: "мфу для большого потока документов",
    description: "Нужно сетевое МФУ для общего отдела с высокой нагрузкой.",
    targetCategories: ["printers"],
    targetConcepts: ["high_volume", "laser_print", "network_ready"],
    expectedInsights: ["lexical match on high-volume printing", "personalized brand preference toward Kyocera"]
  },
  {
    id: "scn-it-vpn",
    userId: "user-it-alexei",
    query: "vpn роутер для филиала",
    description: "Нужно быстро закрыть защищенный доступ для региональной площадки.",
    targetCategories: ["networking"],
    targetConcepts: ["secure_vpn", "network_ready"],
    expectedInsights: ["concept match for secure access", "personalized affinity to infrastructure vendors"]
  },
  {
    id: "scn-office-chair",
    userId: "user-office-irina",
    query: "удобное кресло на весь день",
    description: "Офис-менеджер обновляет рабочие места операторов.",
    targetCategories: ["chairs"],
    targetConcepts: ["ergonomic", "long_shift", "lumbar_support"],
    expectedInsights: ["semantic intent for all-day comfort", "history boosts ergonomic brands"]
  },
  {
    id: "scn-office-coffee",
    userId: "user-office-irina",
    query: "кофе для переговорной",
    description: "Нужно достойно закрыть гостевую и переговорную зону.",
    targetCategories: ["coffee"],
    targetConcepts: ["guest_zone", "premium_experience"],
    expectedInsights: ["premium guest-zone concepts", "brand preference toward Lavazza"]
  },
  {
    id: "scn-office-paper",
    userId: "user-office-irina",
    query: "бумага для ежедневной печати",
    description: "Регулярная закупка бумаги для нескольких этажей офиса.",
    targetCategories: ["paper"],
    targetConcepts: ["daily_supply", "economy"],
    expectedInsights: ["daily supply baseline", "preference toward stable office brands"]
  },
  {
    id: "scn-clinic-disinfect",
    userId: "user-clinic-olga",
    query: "дезинфекция для процедурного кабинета",
    description: "Клиника ищет средство для интенсивной обработки поверхностей.",
    targetCategories: ["cleaning", "medical"],
    targetConcepts: ["deep_cleaning", "medical_grade"],
    expectedInsights: ["medical-grade cleaning concept", "history boosts clinical brands"]
  },
  {
    id: "scn-clinic-gloves",
    userId: "user-clinic-olga",
    query: "нитриловые перчатки для клиники",
    description: "Нужны регулярные поставки безлатексных перчаток.",
    targetCategories: ["medical"],
    targetConcepts: ["medical_grade", "skin_safe", "bulk_supply"],
    expectedInsights: ["skin-safe concept", "brand preference to Hartmann / Benovy"]
  },
  {
    id: "scn-clinic-wipes",
    userId: "user-clinic-olga",
    query: "стерильные салфетки",
    description: "Требуются стерильные расходники для процедурных зон.",
    targetCategories: ["medical"],
    targetConcepts: ["sterile", "medical_grade"],
    expectedInsights: ["sterility semantic match"]
  },
  {
    id: "scn-warehouse-wifi",
    userId: "user-warehouse-denis",
    query: "точка доступа для склада",
    description: "Склад запускает мобильную инвентаризацию по Wi-Fi.",
    targetCategories: ["networking"],
    targetConcepts: ["warehouse_coverage", "wifi_coverage"],
    expectedInsights: ["warehouse coverage concept", "preference toward Ubiquiti / TP-Link"]
  },
  {
    id: "scn-warehouse-clean",
    userId: "user-warehouse-denis",
    query: "сильный очиститель для склада",
    description: "Нужен концентрат для интенсивных загрязнений в логистике.",
    targetCategories: ["cleaning"],
    targetConcepts: ["deep_cleaning", "bulk_supply"],
    expectedInsights: ["industrial cleaning intent"]
  },
  {
    id: "scn-school-print",
    userId: "user-school-svetlana",
    query: "мфу для большого потока документов",
    description: "Школа обновляет МФУ для администрации и учительской.",
    targetCategories: ["printers"],
    targetConcepts: ["high_volume", "laser_print", "economy"],
    expectedInsights: ["economic high-volume ranking", "history prefers Pantum / HP"]
  },
  {
    id: "scn-school-paper",
    userId: "user-school-svetlana",
    query: "бумага для презентаций",
    description: "Нужны материалы для отчетов и родительских собраний.",
    targetCategories: ["paper"],
    targetConcepts: ["presentation", "color_print"],
    expectedInsights: ["presentation-grade paper"]
  },
  {
    id: "scn-school-laptop",
    userId: "user-school-svetlana",
    query: "надежный ноут для офиса",
    description: "Администрации нужен массовый и безрисковый ноутбук.",
    targetCategories: ["laptops"],
    targetConcepts: ["office_work", "economy"],
    expectedInsights: ["price-sensitive office ranking"]
  },
  {
    id: "scn-finance-paper",
    userId: "user-finance-maria",
    query: "бумага для архива",
    description: "Финансовый блок закупает бумагу под долгий жизненный цикл документов.",
    targetCategories: ["paper"],
    targetConcepts: ["archive", "daily_supply"],
    expectedInsights: ["archive concept with finance bias"]
  },
  {
    id: "scn-finance-coffee",
    userId: "user-finance-maria",
    query: "кофе для переговорной",
    description: "Нужен премиальный кофе для внешних встреч.",
    targetCategories: ["coffee"],
    targetConcepts: ["guest_zone", "premium_experience"],
    expectedInsights: ["premium coffee reranking"]
  },
  {
    id: "scn-finance-chair",
    userId: "user-finance-maria",
    query: "кресло для кабинета руководителя",
    description: "Финансовый директор обновляет мебель в кабинете.",
    targetCategories: ["chairs"],
    targetConcepts: ["premium_experience", "ergonomic"],
    expectedInsights: ["premium seating preference"]
  },
  {
    id: "scn-cold-chair",
    userId: "user-cold-kirill",
    query: "кресло для нового офиса",
    description: "Новый филиал запускается без накопленной истории пользователя.",
    targetCategories: ["chairs"],
    targetConcepts: ["economy", "office_work"],
    expectedInsights: ["cold-start fallback from role priors"]
  },
  {
    id: "scn-cold-coffee",
    userId: "user-cold-kirill",
    query: "кофе в офисную кофемашину",
    description: "Нужно быстро подобрать расход для кухни нового офиса.",
    targetCategories: ["coffee"],
    targetConcepts: ["daily_supply", "economy"],
    expectedInsights: ["cold-start role prior for office manager"]
  }
];

function budgetFit(user: User, price: number): number {
  if (user.budgetTier === "premium") {
    return price > 1500 ? 0.2 : 0.05;
  }
  if (user.budgetTier === "economy") {
    return price < 30000 ? 0.22 : price < 90000 ? 0.08 : -0.18;
  }
  return price < 120000 ? 0.15 : -0.08;
}

function scoreRelevance(product: Product, user: User, template: ScenarioTemplate): number {
  if (!template.targetCategories.includes(product.category)) {
    return 0;
  }

  let score = 0.4;
  for (const concept of product.concepts) {
    if (template.targetConcepts.includes(concept.key)) {
      score += concept.weight;
    }
    if (user.seededInterests.concepts.includes(concept.key)) {
      score += concept.weight * 0.18;
    }
  }

  if (user.seededInterests.brands.includes(product.brand)) {
    score += 0.45;
  }
  if (user.seededInterests.categories.includes(product.category)) {
    score += 0.2;
  }

  score += budgetFit(user, product.price);
  score += product.popularity / 250;

  return score;
}

export function buildScenarios(products: Product[], users: User[]): SearchScenario[] {
  return SCENARIO_TEMPLATES.map((template) => {
    const user = users.find((candidate) => candidate.id === template.userId);
    if (!user) {
      throw new Error(`User not found for scenario: ${template.id}`);
    }

    const relevant = products
      .map((product) => ({ product, score: scoreRelevance(product, user, template) }))
      .filter((entry) => entry.score > 0.7)
      .sort((left, right) => right.score - left.score)
      .slice(0, 8)
      .map((entry, index) => ({
        productId: entry.product.id,
        grade: index < 2 ? 3 : index < 5 ? 2 : 1
      }));

    return {
      id: template.id,
      userId: template.userId,
      query: template.query,
      description: template.description,
      targetCategory: template.targetCategories[0],
      targetConcepts: template.targetConcepts,
      preferredBrands: user.seededInterests.brands,
      relevant,
      expectedInsights: template.expectedInsights
    };
  });
}
