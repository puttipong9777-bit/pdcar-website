import type { PublicVehicleListing, PublicVehicleStatus } from "./types";
import { vehiclePublicHeading } from "./vehicle-presentation";

export type CatalogSort = "recommended" | "price-asc" | "price-desc" | "year-desc";
export type CatalogFilters = { query: string; brand: string; year: string; maxPrice: string; status: "all" | PublicVehicleStatus; sort: CatalogSort };
export const defaultCatalogFilters: CatalogFilters = { query: "", brand: "all", year: "all", maxPrice: "all", status: "all", sort: "recommended" };
const catalogPrices = new Set(["300000", "500000", "800000", "1000000", "1500000"]);
const catalogStatuses = new Set<CatalogFilters["status"]>(["all", "incoming", "available", "reserved"]);
const catalogSorts = new Set<CatalogSort>(["recommended", "price-asc", "price-desc", "year-desc"]);

export function brandKey(brand: string): string {
  return brand.trim().toLocaleLowerCase("en-US");
}

export function catalogBrands(vehicles: PublicVehicleListing[]): string[] {
  const labels = new Map<string, string>();
  for (const vehicle of vehicles) {
    const label = vehicle.brand.trim();
    const key = brandKey(label);
    if (key && !labels.has(key)) labels.set(key, label);
  }
  return Array.from(labels.values()).sort();
}

// Only an explicit standalone cash-only declaration is evidence; missing finance
// numbers alone must never be interpreted as cash-only.
export function isExplicitCashOnly(vehicle: PublicVehicleListing): boolean {
  return (vehicle.description || "").split(/\r?\n/).some((line) =>
    /^[\s💰💵✅•*\-\uFE0F]*(?:ขาย)?เงินสดเท่านั้น(?:\s|$)/u.test(line.trim())
  );
}

export function parseCatalogQuery(params: Record<string, string | undefined>, brands: string[], years: number[]): CatalogFilters {
  const brand = (params.brand && brands.find((label) => brandKey(label) === brandKey(params.brand!))) || "all";
  const year = params.year && years.includes(Number(params.year)) ? params.year : "all";
  const maxPrice = params.max && catalogPrices.has(params.max) ? params.max : "all";
  const status = params.status && catalogStatuses.has(params.status as CatalogFilters["status"])
    ? params.status as CatalogFilters["status"]
    : "all";
  const sort = params.sort && catalogSorts.has(params.sort as CatalogSort) ? params.sort as CatalogSort : "recommended";
  return { query: (params.q || "").slice(0, 80), brand, year, maxPrice, status, sort };
}

export function catalogQuery(filters: CatalogFilters): Record<string, string> {
  return Object.fromEntries(([
    ["q", filters.query.trim()],
    ["brand", filters.brand === "all" ? "" : filters.brand],
    ["year", filters.year === "all" ? "" : filters.year],
    ["max", filters.maxPrice === "all" ? "" : filters.maxPrice],
    ["status", filters.status === "all" ? "" : filters.status],
    ["sort", filters.sort === "recommended" ? "" : filters.sort]
  ] as Array<[string, string]>).filter((entry) => entry[1]));
}

export function getCatalogPhotos(vehicle: PublicVehicleListing): string[] {
  return Array.from(new Set([vehicle.coverImageUrl, ...vehicle.photos.map((photo) => photo.url)].filter((url): url is string => Boolean(url))));
}

export function filterCatalog(vehicles: PublicVehicleListing[], filters: CatalogFilters): PublicVehicleListing[] {
  const needle = filters.query.trim().toLocaleLowerCase("th-TH");
  const filtered = vehicles.filter((vehicle) => {
    const haystack = [vehicle.carId, vehicle.title, vehiclePublicHeading(vehicle), vehicle.brand, vehicle.model, vehicle.variant, vehicle.year].filter(Boolean).join(" ").toLocaleLowerCase("th-TH");
    return (filters.status === "all" || vehicle.status === filters.status ||
      (filters.status === "incoming" && Boolean(vehicle.arrivalStatus)))
      && (filters.brand === "all" || brandKey(vehicle.brand) === brandKey(filters.brand))
      && (filters.year === "all" || String(vehicle.year) === filters.year)
      && (filters.maxPrice === "all" || (vehicle.salePrice !== undefined && vehicle.salePrice <= Number(filters.maxPrice)))
      && (!needle || haystack.includes(needle));
  });
  return filtered.sort((a, b) => {
    const arrivalOrder = Number(Boolean(a.arrivalStatus)) - Number(Boolean(b.arrivalStatus));
    if (arrivalOrder !== 0) return arrivalOrder;
    if (filters.sort === "year-desc") return b.year - a.year;
    if (filters.sort === "price-asc" || filters.sort === "price-desc") {
      if (a.salePrice === undefined) return b.salePrice === undefined ? 0 : 1;
      if (b.salePrice === undefined) return -1;
      return filters.sort === "price-asc" ? a.salePrice - b.salePrice : b.salePrice - a.salePrice;
    }
    return 0; // Keep the ERP's featured/latest order without mutating source data.
  });
}
