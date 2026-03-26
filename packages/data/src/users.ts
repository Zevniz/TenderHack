import { ROLE_PRIORS } from "../../shared/src/domain";
import { createRandom } from "../../shared/src/random";
import type { Product, User, UserEvent } from "../../shared/src/types";

const USER_FIXTURES: User[] = [
  {
    id: "user-it-alexei",
    name: "Алексей Воронов",
    role: "it_procurement",
    department: "ИТ-закупки",
    region: "Москва",
    budgetTier: "balanced",
    seededInterests: {
      categories: ["laptops", "networking", "printers"],
      brands: ["Lenovo", "MikroTik", "Kyocera"],
      concepts: ["mobile_work", "network_core", "high_volume"]
    }
  },
  {
    id: "user-office-irina",
    name: "Ирина Белова",
    role: "office_manager",
    department: "Офис-менеджмент",
    region: "Санкт-Петербург",
    budgetTier: "balanced",
    seededInterests: {
      categories: ["chairs", "coffee", "paper"],
      brands: ["Everprof", "Lavazza", "SvetoCopy"],
      concepts: ["ergonomic", "guest_zone", "daily_supply"]
    }
  },
  {
    id: "user-clinic-olga",
    name: "Ольга Романова",
    role: "clinic_supply",
    department: "Снабжение клиники",
    region: "Казань",
    budgetTier: "balanced",
    seededInterests: {
      categories: ["medical", "cleaning", "paper"],
      brands: ["Hartmann", "Benovy", "Grass"],
      concepts: ["medical_grade", "sterile", "deep_cleaning"]
    }
  },
  {
    id: "user-warehouse-denis",
    name: "Денис Шаров",
    role: "warehouse_manager",
    department: "Склад и логистика",
    region: "Екатеринбург",
    budgetTier: "economy",
    seededInterests: {
      categories: ["networking", "cleaning", "medical"],
      brands: ["Ubiquiti", "TP-Link", "Grass"],
      concepts: ["warehouse_coverage", "wifi_coverage", "bulk_supply"]
    }
  },
  {
    id: "user-school-svetlana",
    name: "Светлана Киселева",
    role: "school_admin",
    department: "Школьная администрация",
    region: "Новосибирск",
    budgetTier: "economy",
    seededInterests: {
      categories: ["paper", "printers", "laptops"],
      brands: ["HP", "Pantum", "SvetoCopy"],
      concepts: ["economy", "high_volume", "presentation"]
    }
  },
  {
    id: "user-finance-maria",
    name: "Мария Власова",
    role: "finance_manager",
    department: "Финансовый блок",
    region: "Москва",
    budgetTier: "premium",
    seededInterests: {
      categories: ["paper", "chairs", "coffee", "laptops"],
      brands: ["Dell", "Norden", "Julius Meinl"],
      concepts: ["archive", "premium_experience", "ergonomic"]
    }
  },
  {
    id: "user-cold-kirill",
    name: "Кирилл Мартынов",
    role: "office_manager",
    department: "Новый филиал",
    region: "Пермь",
    budgetTier: "balanced",
    seededInterests: {
      categories: ["chairs", "coffee", "paper"],
      brands: ["Brabix", "Jardin"],
      concepts: ["economy", "daily_supply"]
    }
  }
];

const QUERY_BANK: Record<string, string[]> = {
  laptops: [
    "легкий ноутбук для сотрудников",
    "надежный ноут для офиса",
    "мощный ноутбук для аналитика",
    "тонкий ноут для командировок"
  ],
  printers: [
    "мфу для большого потока документов",
    "цветное мфу для презентаций",
    "сетевой принтер в отдел"
  ],
  chairs: [
    "удобное кресло на весь день",
    "кресло в переговорную",
    "бюджетное кресло для оператора"
  ],
  coffee: [
    "кофе для переговорной",
    "кофе в офисную кофемашину",
    "капсулы для гостевой зоны"
  ],
  paper: [
    "бумага для ежедневной печати",
    "бумага для презентаций",
    "бумага для архива"
  ],
  networking: [
    "точка доступа для склада",
    "коммутатор в ядро сети",
    "vpn роутер для филиала"
  ],
  cleaning: [
    "дезинфекция для кабинета",
    "мягкое средство без запаха",
    "сильный очиститель для склада"
  ],
  medical: [
    "нитриловые перчатки для клиники",
    "стерильные салфетки",
    "медицинские маски оптом"
  ]
};

function affinityScore(product: Product, user: User): number {
  const rolePrior = ROLE_PRIORS[user.role] ?? { categories: {}, concepts: {} };
  const categoryBoost = user.seededInterests.categories.includes(product.category) ? 1.25 : rolePrior.categories[product.category] ?? 0;
  const brandBoost = user.seededInterests.brands.includes(product.brand) ? 0.85 : 0;
  const conceptBoost = product.concepts.reduce((sum, concept) => {
    const userInterest = user.seededInterests.concepts.includes(concept.key) ? 0.6 : 0;
    return sum + concept.weight * ((rolePrior.concepts[concept.key] ?? 0) + userInterest);
  }, 0);
  const budgetPenalty =
    user.budgetTier === "economy" ? Math.max(0, (product.price - 40000) / 100000) :
    user.budgetTier === "premium" ? 0 :
    Math.max(0, (product.price - 90000) / 180000);

  return categoryBoost + brandBoost + conceptBoost - budgetPenalty + product.popularity / 200;
}

function topProductsForCategory(products: Product[], user: User, category: string): Product[] {
  return products
    .filter((product) => product.category === category)
    .sort((left, right) => affinityScore(right, user) - affinityScore(left, user));
}

function daysAgoToIso(daysAgo: number): string {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() - daysAgo);
  date.setUTCHours(9 + (daysAgo % 7), 15, 0, 0);
  return date.toISOString();
}

export function buildUsers(): User[] {
  return USER_FIXTURES;
}

export function buildEvents(products: Product[], users: User[], seed: string): UserEvent[] {
  const events: UserEvent[] = [];
  let counter = 1;

  for (const user of users) {
    if (user.id === "user-cold-kirill") {
      continue;
    }

    const rng = createRandom(`${seed}:${user.id}:events`);
    const categories = user.seededInterests.categories;

    for (let sessionIndex = 0; sessionIndex < 10; sessionIndex += 1) {
      const category = rng.weightedPick(
        categories.map((value, index) => ({ value, weight: categories.length - index }))
      );
      const query = rng.pick(QUERY_BANK[category]);
      const topProducts = topProductsForCategory(products, user, category);
      const primary = topProducts[0];
      const secondary = topProducts[1];
      const recentBias = sessionIndex < 3 ? sessionIndex * 3 + rng.int(0, 6) : 18 + sessionIndex * 6 + rng.int(0, 8);

      events.push({
        id: `event-${String(counter).padStart(4, "0")}`,
        userId: user.id,
        type: "search",
        ts: daysAgoToIso(recentBias),
        query
      });
      counter += 1;

      events.push({
        id: `event-${String(counter).padStart(4, "0")}`,
        userId: user.id,
        type: "view",
        ts: daysAgoToIso(recentBias),
        query,
        productId: primary.id
      });
      counter += 1;

      events.push({
        id: `event-${String(counter).padStart(4, "0")}`,
        userId: user.id,
        type: "click",
        ts: daysAgoToIso(recentBias),
        query,
        productId: primary.id
      });
      counter += 1;

      if (secondary) {
        events.push({
          id: `event-${String(counter).padStart(4, "0")}`,
          userId: user.id,
          type: "view",
          ts: daysAgoToIso(recentBias + 1),
          query,
          productId: secondary.id
        });
        counter += 1;
      }

      if (rng.next() > 0.35) {
        events.push({
          id: `event-${String(counter).padStart(4, "0")}`,
          userId: user.id,
          type: "purchase",
          ts: daysAgoToIso(recentBias + 1),
          query,
          productId: primary.id,
          metadata: { price: primary.price }
        });
        counter += 1;
      }
    }
  }

  return events.sort((left, right) => left.ts.localeCompare(right.ts));
}
