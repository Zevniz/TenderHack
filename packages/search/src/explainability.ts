import { CATEGORY_LABELS } from "../../shared/src/domain";
import type { SearchFactor } from "../../shared/src/types";
import { conceptLabel } from "./semantic";

export interface PersonalizationExplainability {
  categoryAffinity: number;
  brandAffinity: number;
  shortTermBehavior: number;
  longTermProfile: number;
}

export interface ExplainabilityInput {
  mode: "baseline" | "semantic" | "hybrid" | "personalized";
  matchedTerms: string[];
  matchingConcepts: Array<{ concept: string; weight: number }>;
  productCategory: string;
  productBrand: string;
  lexical: number;
  semantic: number;
  personalization: number;
  popularity: number;
  personalReasons: string[];
  personalizationBreakdown: PersonalizationExplainability;
}

function humanCategory(categoryId: string): string {
  return CATEGORY_LABELS[categoryId] ?? categoryId;
}

export function buildSearchExplanations(input: ExplainabilityInput): string[] {
  const explanations: string[] = [];

  if (input.matchedTerms.length) {
    explanations.push(`Запрос совпал по формулировке: ${input.matchedTerms.join(", ")}.`);
  }
  if (input.matchingConcepts.length) {
    explanations.push(
      `Система распознала намерение: ${input.matchingConcepts.map((entry) => conceptLabel(entry.concept)).join(", ")}.`
    );
  }
  if (input.mode === "personalized" && input.personalReasons.length) {
    explanations.push(`Персонализация подняла результат: ${input.personalReasons.join("; ")}.`);
  }
  if (!explanations.length) {
    explanations.push("Результат удержан совокупностью lexical и semantic сигналов.");
  }

  return explanations;
}

export function buildSearchFactors(input: ExplainabilityInput): SearchFactor[] {
  const factors: SearchFactor[] = [
    {
      label: "Лексический интент",
      value: Number(input.lexical.toFixed(4)),
      description: input.matchedTerms.length
        ? `Сильные формулировочные совпадения по термам: ${input.matchedTerms.join(", ")}`
        : "Прямых текстовых совпадений немного"
    }
  ];

  if (input.mode !== "baseline") {
    factors.push({
      label: "Смысловой интент",
      value: Number(input.semantic.toFixed(4)),
      description: input.matchingConcepts.length
        ? `Распознан скрытый procurement intent: ${input.matchingConcepts.map((entry) => conceptLabel(entry.concept)).join(", ")}`
        : "Семантический слой поддержал выдачу без явных concept hits"
    });
  }

  if (input.mode === "personalized") {
    const { categoryAffinity, brandAffinity, shortTermBehavior, longTermProfile } = input.personalizationBreakdown;
    const personalizationFactors: SearchFactor[] = [
      {
        label: "Аффинити к категории",
        value: Number(categoryAffinity.toFixed(4)),
        description: `Профиль тяготеет к категории ${humanCategory(input.productCategory)}`
      },
      {
        label: "Аффинити к бренду",
        value: Number(brandAffinity.toFixed(4)),
        description: `У пользователя есть склонность к бренду ${input.productBrand}`
      },
      {
        label: "Short-term поведение",
        value: Number(shortTermBehavior.toFixed(4)),
        description: "Недавние запросы, клики и просмотры усиливают товар прямо в текущей сессии"
      },
      {
        label: "Long-term профиль",
        value: Number(longTermProfile.toFixed(4)),
        description: "Исторические интересы по концептам и категориям поддерживают ранжирование"
      }
    ].filter((factor) => factor.value > 0.01);
    factors.push(...personalizationFactors);
  }

  factors.push({
    label: "Надежность поставки",
    value: Number(input.popularity.toFixed(4)),
    description: `Популярность товара и стабильность поставки внутри категории ${humanCategory(input.productCategory)}`
  });

  return factors;
}
