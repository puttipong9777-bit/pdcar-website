import type { Metadata } from "next";
import { businessLineId, businessPhoneDisplay } from "@/lib/business-info";

// Published car URLs use the ERP id: PD plus four digits today, with room to grow.
const publicVehicleIdentifier = /^pd\d{4,6}$/i;

export function isPublicVehicleIdentifier(value: string) {
  return publicVehicleIdentifier.test(value.trim());
}

export function displayVehicleIdentifier(value: string) {
  return value.trim().toLocaleUpperCase("en-US");
}

export function missingVehicleMetadata(identifier: string): Metadata {
  if (!isPublicVehicleIdentifier(identifier)) {
    return {
      title: { absolute: "ไม่พบหน้าที่ต้องการ" },
      description: "ไม่พบหน้าที่ต้องการบนเว็บไซต์พี.ดี.คาร์เซ็นเตอร์",
      robots: { index: false, follow: true }
    };
  }
  const label = displayVehicleIdentifier(identifier);
  return {
    title: { absolute: `รถคันนี้ขายแล้ว ${label}` },
    description: `รหัส ${label} ปิดการขายแล้วที่พี.ดี.คาร์เซ็นเตอร์ นครปฐม ดูรถที่พร้อมขาย โทร ${businessPhoneDisplay} หรือ LINE ${businessLineId}`,
    robots: { index: false, follow: true }
  };
}
