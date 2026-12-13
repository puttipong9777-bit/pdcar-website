import { MessageCircle, Phone } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { businessAddressLine, businessLineId, businessPhoneDisplay, businessPhoneTel } from "@/lib/business-info";
import { displayVehicleIdentifier, isPublicVehicleIdentifier } from "@/lib/vehicle-identifier";

export type MissingVehicleSuggestion = {
  carId: string;
  slug: string;
  heading: string;
  status: "available" | "reserved";
  priceLabel: string;
  coverImageUrl?: string;
};

export function MissingVehicle({
  identifier,
  suggestions,
  lineUrl,
  inventoryReady
}: {
  identifier: string;
  suggestions: MissingVehicleSuggestion[];
  lineUrl: string;
  inventoryReady: boolean;
}) {
  if (!isPublicVehicleIdentifier(identifier)) {
    return (
      <main className="info-page">
        <h1>ไม่พบหน้าที่ต้องการ</h1>
        <p>หน้านี้ไม่มีอยู่ หรือรถคันที่เปิดอาจถูกนำออกจากรายการที่เผยแพร่แล้ว</p>
        <nav className="not-found-links" aria-label="ไปยังหน้าอื่น">
          <Link href="/">หน้าแรก</Link>
          <Link href="/cars">รถในร้าน</Link>
          <Link href="/sell-car">รับซื้อรถมือสอง นครปฐม</Link>
        </nav>
      </main>
    );
  }

  const label = displayVehicleIdentifier(identifier);
  return (
    <main className="info-page sold-vehicle">
      <p className="eyebrow">SOLD</p>
      <h1>รถคันนี้ขายแล้ว</h1>
      <p>รหัส {label} ปิดการขายแล้ว จึงไม่มีราคาและรูปในหน้านี้ เลือกรถที่ยังเปิดขายอยู่ หรือให้ร้านช่วยหารถที่ใกล้เคียง</p>
      <p>พี.ดี.คาร์เซ็นเตอร์ {businessAddressLine}</p>
      <div className="sold-vehicle-actions">
        <Link className="primary-action" href="/cars">ดูรถในร้าน</Link>
        <a className="primary-action" href={`tel:${businessPhoneTel}`} data-analytics="phone_click" data-analytics-placement="inline" data-analytics-car={label}><Phone size={18} aria-hidden="true" />โทร {businessPhoneDisplay}</a>
        <a className="line-action" href={lineUrl} target="_blank" rel="noopener noreferrer" data-analytics="line_click" data-analytics-placement="inline" data-analytics-car={label}><MessageCircle size={18} aria-hidden="true" />LINE {businessLineId}</a>
      </div>
      {inventoryReady && suggestions.length ? <section className="related-vehicles" aria-labelledby="sold-stock-title">
        <h2 id="sold-stock-title">รถในร้านตอนนี้</h2>
        <div className="related-vehicle-grid">{suggestions.map((vehicle) => (
          <article key={vehicle.carId}>
            <Link href={`/cars/${encodeURIComponent(vehicle.slug)}`} className="related-vehicle-image">
              {vehicle.coverImageUrl ? <Image src={vehicle.coverImageUrl} alt={vehicle.heading} fill sizes="(max-width: 700px) 100vw, 33vw" /> : <span>กำลังเพิ่มรูปภาพ</span>}
            </Link>
            <div>
              <span className={`status-badge ${vehicle.status}`}>{vehicle.status === "reserved" ? "ติดจอง" : "พร้อมขาย"}</span>
              <small>{vehicle.carId}</small>
              <h3><Link href={`/cars/${encodeURIComponent(vehicle.slug)}`}>{vehicle.heading}</Link></h3>
              <strong>{vehicle.priceLabel}</strong>
            </div>
          </article>
        ))}</div>
      </section> : null}
      <div className="mobile-sticky-actions" aria-label="ติดต่อร้านเรื่องรถที่ปิดการขาย">
        <a href={`tel:${businessPhoneTel}`} data-analytics="phone_click" data-analytics-placement="sticky_bar" data-analytics-car={label}><Phone size={18} aria-hidden="true" />โทร {businessPhoneDisplay}</a>
        <a href={lineUrl} target="_blank" rel="noopener noreferrer" data-analytics="line_click" data-analytics-placement="sticky_bar" data-analytics-car={label}><MessageCircle size={18} aria-hidden="true" />LINE {businessLineId}</a>
      </div>
    </main>
  );
}
