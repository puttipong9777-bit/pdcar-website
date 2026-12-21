import type { Metadata } from "next";
import { MissingVehicle } from "@/components/missing-vehicle";
import { getPublicLineUrl } from "@/lib/contact-info";
import { getPublicVehicles } from "@/lib/vehicle-data";
import { missingVehicleMetadata } from "@/lib/vehicle-identifier";
import { readVehicleMiss } from "@/lib/vehicle-miss";
import { inStockSuggestions, vehiclePublicHeading } from "@/lib/vehicle-presentation";

const price = new Intl.NumberFormat("th-TH", { style: "currency", currency: "THB", maximumFractionDigits: 0 });

// Valid-looking car ids that are gone from public_vehicle_listings stay on this
// URL as HTTP 404 plus noindex. A 200 page would be a soft 404, and a redirect
// would hide the sold explanation. Random slugs keep the plain 404.
export async function generateMetadata({ params }: { params?: Promise<{ identifier: string }> }): Promise<Metadata> {
  const identifier = params ? decodeURIComponent((await params).identifier) : "";
  return missingVehicleMetadata(identifier);
}

export default async function VehicleNotFound() {
  const result = await getPublicVehicles();
  const inventoryReady = result.source === "supabase";
  const suggestions = inventoryReady ? inStockSuggestions(result.vehicles).map((vehicle) => ({
    carId: vehicle.carId,
    slug: vehicle.slug,
    heading: vehiclePublicHeading(vehicle),
    status: vehicle.status === "reserved" ? "reserved" as const : "available" as const,
    priceLabel: vehicle.salePrice !== undefined ? price.format(vehicle.salePrice) : "สอบถามราคา",
    coverImageUrl: vehicle.coverImageUrl
  })) : [];
  return <MissingVehicle identifier={readVehicleMiss()} suggestions={suggestions} lineUrl={getPublicLineUrl()} inventoryReady={inventoryReady} />;
}
