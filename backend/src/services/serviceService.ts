import fs from "fs";
import path from "path";
import { CategorySummary, GovernmentService } from "../types/service";

const dataFilePath = path.resolve(__dirname, "../data/services.json");

function loadServices(): GovernmentService[] {
  const raw = fs.readFileSync(dataFilePath, "utf-8");
  return JSON.parse(raw) as GovernmentService[];
}

export function getAllServices(): GovernmentService[] {
  return loadServices();
}

export function getServiceById(id: string): GovernmentService | undefined {
  const services = loadServices();
  return services.find((service) => service.id.toLowerCase() === id.toLowerCase());
}

export function getCategories(): CategorySummary[] {
  const services = loadServices();
  const counts = new Map<string, number>();

  for (const service of services) {
    counts.set(service.category, (counts.get(service.category) ?? 0) + 1);
  }

  return Array.from(counts.entries())
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

export function searchServices(query: string): GovernmentService[] {
  const normalized = query.trim().toLowerCase();
  const services = loadServices();

  if (!normalized) {
    return services;
  }

  return services.filter((service) => {
    const searchableText = [
      service.name,
      service.shortName,
      service.category,
      service.authority,
      service.summary,
      service.description,
      ...service.documents.map((doc) => doc.name),
    ]
      .join(" ")
      .toLowerCase();

    return searchableText.includes(normalized);
  });
}

export function getServicesByCategory(category: string): GovernmentService[] {
  const normalized = category.trim().toLowerCase();
  const services = loadServices();

  if (!normalized || normalized === "all") {
    return services;
  }

  return services.filter(
    (service) => service.category.toLowerCase() === normalized
  );
}
