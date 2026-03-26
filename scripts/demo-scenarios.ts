const API_BASE = process.env.API_BASE ?? "http://127.0.0.1:3001";

interface SearchResponse {
  results: Array<{
    rank: number;
    product: {
      brand: string;
      title: string;
    };
    explanations: string[];
  }>;
}

const scenarios = [
  {
    title: "Scenario 1 · High-volume MFP",
    query: "мфу для большого потока документов",
    users: [
      { id: "user-it-alexei", label: "Алексей / ИТ-закупки" },
      { id: "user-school-svetlana", label: "Светлана / школа" }
    ]
  },
  {
    title: "Scenario 2 · Warehouse Wi-Fi",
    query: "точка доступа для склада",
    users: [
      { id: "user-it-alexei", label: "Алексей / ИТ-закупки" },
      { id: "user-warehouse-denis", label: "Денис / склад" }
    ]
  },
  {
    title: "Scenario 3 · All-day chair",
    query: "удобное кресло на весь день",
    users: [
      { id: "user-office-irina", label: "Ирина / офис-менеджмент" },
      { id: "user-cold-kirill", label: "Кирилл / cold start" }
    ]
  }
];

async function search(query: string, userId: string, mode: "baseline" | "personalized"): Promise<SearchResponse> {
  const response = await fetch(`${API_BASE}/api/search`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query, userId, mode, topK: 3, recordSearch: false })
  });

  if (!response.ok) {
    throw new Error(`Search failed with ${response.status}`);
  }

  return (await response.json()) as SearchResponse;
}

async function main(): Promise<void> {
  for (const scenario of scenarios) {
    console.log(`\n=== ${scenario.title} ===`);
    console.log(`Query: ${scenario.query}`);

    for (const user of scenario.users) {
      const [baseline, personalized] = await Promise.all([
        search(scenario.query, user.id, "baseline"),
        search(scenario.query, user.id, "personalized")
      ]);

      console.log(`\n${user.label}`);
      console.log(
        `baseline     ${baseline.results.map((row) => `${row.rank}. ${row.product.brand}`).join(" | ")}`
      );
      console.log(
        `personalized ${personalized.results.map((row) => `${row.rank}. ${row.product.brand}`).join(" | ")}`
      );
      console.log(`explain      ${(personalized.results[0]?.explanations ?? ["—"]).join(" / ")}`);
    }
  }
}

void main();
