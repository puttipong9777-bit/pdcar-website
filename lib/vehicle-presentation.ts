import { stripRetiredOfficePhone } from "@/lib/listing-text";
import type { PublicVehicleListing } from "@/lib/types";

const number = new Intl.NumberFormat("th-TH");
const shopSuffix = " | PD Car Center";

const brandThai: Record<string, string> = {
  honda: "ฮอนด้า",
  toyota: "โตโยต้า",
  isuzu: "อีซูซุ",
  ford: "ฟอร์ด",
  mg: "เอ็มจี",
  mazda: "มาสด้า"
};

type NamedVehicle = Pick<PublicVehicleListing, "brand" | "model" | "variant" | "year" | "title" | "description">;

function specSource(vehicle: NamedVehicle) {
  return [vehicle.variant, vehicle.model, vehicle.title].filter(Boolean).join(" ");
}

function thaiBrand(brand: string) {
  const key = brand.trim().toLocaleLowerCase("en-US");
  return brandThai[key] || brand.trim();
}

function thaiModel(vehicle: NamedVehicle) {
  const text = `${vehicle.brand} ${vehicle.model} ${vehicle.title}`;
  if (/hilux|revo/i.test(text)) return "ไฮลักซ์ รีโว่";
  if (/d[-\s]?max/i.test(text)) return "ดีแมคซ์";
  if (/civic/i.test(text)) return "ซีวิค";
  if (/\bcity\b/i.test(text)) return "ซิตี้";
  if (/ranger/i.test(text)) return "เรนเจอร์";
  if (/mazda\s*2|mazda2/i.test(text)) return "มาสด้า 2";
  return (vehicle.model || "").trim();
}

function engineToken(text: string) {
  const match = text.match(/(?<![\d.])(\d\.\d)\s*([A-Za-z]{0,2})(?![A-Za-z])/);
  if (!match) return "";
  return `${match[1]}${(match[2] || "").toUpperCase()}`;
}

function doorToken(text: string) {
  const match = text.match(/(\d)\s*ประตู/);
  return match ? `${match[1]} ประตู` : "";
}

function bodyToken(text: string) {
  return /space\s*cab/i.test(text) ? "สเปซแค็บ" : "";
}

function generationCode(text: string) {
  const match = text.match(/\b(FD|EL|XL|LDA|Wildtrak|Skyactiv(?:e)?)\b/i);
  if (!match) return "";
  if (/^skyactiv/i.test(match[1])) return "Skyactiv";
  if (/^wildtrak/i.test(match[1])) return "Wildtrak";
  return match[1].toUpperCase();
}

function titleSpecs(vehicle: NamedVehicle) {
  const primary = specSource(vehicle);
  const engine = engineToken(primary) || engineToken(vehicle.description || "");
  const body = doorToken(primary) || bodyToken(primary);
  return [generationCode(primary), engine, body].filter(Boolean).slice(0, 2);
}

function headingSpecs(vehicle: NamedVehicle) {
  const code = generationCode(specSource(vehicle));
  if (code && /^[A-Z]{2}$/.test(code)) return [code];
  return titleSpecs(vehicle);
}

function displayName(vehicle: NamedVehicle, specs: string[], includeYear: boolean) {
  const brand = thaiBrand(vehicle.brand);
  const model = thaiModel(vehicle);
  const name = model.startsWith(brand) ? model : `${brand} ${model}`.trim();
  return [name, ...specs, includeYear && vehicle.year > 0 ? String(vehicle.year) : ""].filter(Boolean).join(" ").replace(/\s+/g, " ").trim();
}

export function vehiclePublicHeading(vehicle: PublicVehicleListing) {
  return `${displayName(vehicle, headingSpecs(vehicle), true)} มือสอง`;
}

export function vehicleSeoTitle(vehicle: PublicVehicleListing) {
  const price = vehicle.status === "reserved"
    ? "(ติดจอง)"
    : vehicle.salePrice !== undefined
      ? `${number.format(vehicle.salePrice)} บาท`
      : "";
  const name = displayName(vehicle, titleSpecs(vehicle), true);
  const withLocalPhrase = [name, price, "รถมือสอง นครปฐม"].filter(Boolean).join(" ");
  const withSeparateLocalWords = [name, "มือสอง", price, "นครปฐม"].filter(Boolean).join(" ");
  // Prefer the local phrase while the title stays near the length Google shows.
  // The current Revo title is already 65 characters, so 70 still keeps the model,
  // year and price. Longer names fall back, and the meta description keeps the phrase.
  const base = Array.from(withLocalPhrase).length <= 70 ? withLocalPhrase : withSeparateLocalWords;
  return Array.from(base).length + shopSuffix.length <= 60 ? `${base}${shopSuffix}` : base;
}

export function vehicleMetaDescription(vehicle: PublicVehicleListing) {
  const prerunner = /prerunner|pre-runner/i.test(specSource(vehicle)) ? "พรีรันเนอร์" : "";
  const lead = [displayName(vehicle, titleSpecs(vehicle), false), prerunner, vehicle.year > 0 ? `ปี ${vehicle.year}` : ""].filter(Boolean).join(" ");
  const facts = [
    vehicle.status === "reserved" ? "ติดจอง" : "",
    vehicle.salePrice !== undefined ? `ราคา ${number.format(vehicle.salePrice)} บาท` : "",
    vehicle.mileage !== undefined ? `เลขไมล์ ${number.format(vehicle.mileage)} กม.` : "",
    vehicle.fuelType || "",
    vehicle.transmission ? `เกียร์${vehicle.transmission}` : "",
    vehicle.color ? `สี${vehicle.color}` : "",
    isCashOnlyListing(vehicle) ? "ขายเงินสดเท่านั้น" : ""
  ].filter(Boolean);
  return `${lead} รถมือสอง นครปฐม ${facts.join(" ")} ที่ พี.ดี.คาร์เซ็นเตอร์ นัดดูรถทาง LINE @pdcar หรือโทร 084-007-9122`.replace(/\s+/g, " ").trim();
}

export function vehicleIntro(vehicle: PublicVehicleListing, photoCount: number) {
  const name = [displayName(vehicle, headingSpecs(vehicle), false), vehicle.year > 0 ? `ปี ${vehicle.year}` : ""].filter(Boolean).join(" ");
  const facts = [
    vehicle.status === "reserved" ? "ติดจอง" : "",
    vehicle.status !== "reserved" && vehicle.salePrice !== undefined ? `ราคา ${number.format(vehicle.salePrice)} บาท` : "",
    vehicle.mileage !== undefined ? `เลขไมล์ ${number.format(vehicle.mileage)} กม.` : "",
    vehicle.fuelType ? `เครื่อง${vehicle.fuelType}` : "",
    vehicle.transmission ? `เกียร์${vehicle.transmission}` : "",
    vehicle.color ? `สี${vehicle.color}` : "",
    isCashOnlyListing(vehicle) ? "ขายเงินสดเท่านั้น" : "",
    photoCount > 0 ? `ดูรูปจริง ${number.format(photoCount)} ภาพ` : ""
  ].filter(Boolean);
  return `${name} รถมือสอง นครปฐม${facts.length ? ` ${facts.join(" ")}` : ""} นัดชมรถได้ที่ร้าน`.replace(/\s+/g, " ").trim();
}

const repeatedBenefitLine = /ฟรีโปรแกรม\s*car\s*spa|ฟรีบริการตรวจเช็กช่วงล่าง|รับประกันไม่มีชนหนัก|ฟรีค่าธรรมเนียมการโอน|ภาษี\s*\/\s*พ\.?\s*ร\.?\s*บ|มีบริการเงินสด\s*\/\s*เงินผ่อน|ฟรีประกันเครื่องยนต์|ช่วยเหลือฉุกเฉิน|ฟรีประกันประเภท\s*2/i;

export function visibleListingDescription(description?: string) {
  if (!description) return undefined;
  const sanitized = stripRetiredOfficePhone(description);
  if (!sanitized) return undefined;
  const lines = sanitized.split(/\n/).flatMap((line) => {
    const cleaned = line.replace(/#[^\s#]+/g, "").replace(/\p{Extended_Pictographic}/gu, "").trim();
    if (!cleaned || repeatedBenefitLine.test(cleaned)) return [];
    return [cleaned];
  });
  const text = lines.join("\n").replace(/\n{3,}/g, "\n\n").trim();
  return text || undefined;
}

export function vehicleSchemaModel(vehicle: Pick<PublicVehicleListing, "brand" | "model" | "variant" | "title">) {
  const families: Array<[RegExp, string]> = [
    [/d[-\s]?max/i, "D-MAX"],
    [/civic/i, "Civic"],
    [/hilux|revo/i, "Hilux Revo"],
    [/\bcity\b/i, "City"],
    [/ranger/i, "Ranger"],
    [/mazda\s*2|mazda2/i, "Mazda2"]
  ];
  const text = `${vehicle.brand} ${vehicle.model} ${vehicle.title}`;
  const family = families.find(([pattern]) => pattern.test(text))?.[1];
  const detail = [vehicle.model, vehicle.variant].filter(Boolean).join(" ").replace(/\s+/g, " ").trim();
  if (!family) return vehicle.model || undefined;
  if (detail.toLocaleLowerCase("en-US").includes(family.toLocaleLowerCase("en-US"))) return detail;
  return [family, detail].filter(Boolean).join(" ");
}

function isCashOnlyListing(vehicle: Pick<PublicVehicleListing, "description">) {
  return (vehicle.description || "").split(/\r?\n/).some((line) =>
    /^[\s💰💵✅•*\-\uFE0F]*(?:ขาย)?เงินสดเท่านั้น(?:\s|$)/u.test(line.trim())
  );
}

export function inStockSuggestions(vehicles: PublicVehicleListing[], limit = 3) {
  return [...vehicles.filter((vehicle) => vehicle.status === "available"), ...vehicles.filter((vehicle) => vehicle.status === "reserved")].slice(0, limit);
}

export function relatedVehicles(vehicle: PublicVehicleListing, vehicles: PublicVehicleListing[], limit = 3) {
  return vehicles
    .filter((candidate) => candidate.status !== "incoming" && candidate.carId !== vehicle.carId)
    .map((candidate, index) => ({
      candidate,
      index,
      score: Number(candidate.brand === vehicle.brand) * 2 + Number(candidate.status === "available")
    }))
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .slice(0, limit)
    .map(({ candidate }) => candidate);
}
