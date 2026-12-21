import type { PublicVehicleListing } from "./types";

export const publicLineOaId = "@pdcar";
export const defaultPublicLineUrl = "https://line.me/R/ti/p/%40pdcar";

export function getVehicleAppointmentUrl(vehicle: PublicVehicleListing, vehicleUrl: string) {
  const model = [vehicle.brand, vehicle.model, vehicle.variant, vehicle.year || undefined].filter(Boolean).join(" ");
  const request = vehicle.status === "incoming" ? "สวัสดี สนใจรถเข้าใหม่คันนี้ ขอรายละเอียดเพิ่มเติม" : vehicle.status === "reserved"
    ? "สวัสดี สนใจรถที่ติดจองคันนี้ หากรถว่างขอนัดดูรถด้วย"
    : "สวัสดี สนใจนัดดูรถคันนี้";
  const message = [request, `รุ่น ${vehicle.model ? model : vehicle.title}`, `รหัสรถ ${vehicle.carId}`, vehicleUrl].join("\n");
  return `https://line.me/R/oaMessage/${encodeURIComponent(publicLineOaId)}/?${encodeURIComponent(message)}`;
}

export function getPublicLineUrl() {
  const configured = process.env.NEXT_PUBLIC_LINE_URL?.trim();
  if (!configured) return defaultPublicLineUrl;

  try {
    const url = new URL(configured);
    return url.protocol === "https:" ? url.toString() : defaultPublicLineUrl;
  } catch {
    return defaultPublicLineUrl;
  }
}
