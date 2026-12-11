import type { Metadata } from "next";
import Link from "next/link";
import { BusinessNap } from "@/components/business-nap";
import { CatalogBrowser } from "@/components/catalog-browser";
import { ContactText } from "@/components/contact-text";
import { MobileContactBar } from "@/components/mobile-contact-bar";
import { businessPhoneDisplay, businessPhoneTel } from "@/lib/business-info";
import { getPublicLineUrl, publicLineOaId } from "@/lib/contact-info";
import { getPublicVehicles } from "@/lib/vehicle-data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "รถมือสอง นครปฐม ดูรถพร้อมขาย",
  description: "ดูรถมือสองพร้อมขายที่พี.ดี.คาร์เซ็นเตอร์ นครปฐม รูปจริง ราคา และสถานะ ก่อนนัดชมที่ ต.โพรงมะเดื่อ โทร 084-007-9122 หรือ LINE @pdcar",
  alternates: { canonical: "/cars" },
  openGraph: {
    title: "รถมือสอง นครปฐม ดูรถพร้อมขาย",
    description: "รายการรถในร้านพี.ดี.คาร์เซ็นเตอร์ นครปฐม พร้อมรูป ราคา และสถานะ",
    url: "/cars"
  }
};

export default async function CarsPage() {
  const result = await getPublicVehicles();
  const lineUrl = getPublicLineUrl();
  const ready = result.source === "supabase";

  return (
    <main className="catalog-page">
      <header className="catalog-page-heading">
        <p className="eyebrow">INVENTORY</p>
        <h1>รถมือสองพร้อมขายในนครปฐม</h1>
        <p>รายการรถที่พี.ดี.คาร์เซ็นเตอร์ (PD Car Center) เผยแพร่บนเว็บไซต์ กรองตามยี่ห้อ งบประมาณ ปี และสถานะได้ สถานะติดจองแสดงบนการ์ดรถ จำนวนคันเปลี่ยนตามสต็อก</p>
      </header>
      {ready ? <CatalogBrowser vehicles={result.vehicles} /> : <p className="setup-notice" role="status">{result.message} <ContactText text={`โทร ${businessPhoneDisplay} หรือ LINE ${publicLineOaId} เพื่อสอบถามรถที่สนใจ`} placement="inline" /></p>}
      {!ready ? <p><a href={`tel:${businessPhoneTel}`} data-analytics="phone_click" data-analytics-placement="inline">โทร {businessPhoneDisplay}</a> · <a href={lineUrl} data-analytics="line_click" data-analytics-placement="inline">LINE {publicLineOaId}</a></p> : null}
      <p className="catalog-page-links"><Link href="/">กลับหน้าแรก</Link></p>
      <BusinessNap />
      <MobileContactBar label="ติดต่อร้าน" />
    </main>
  );
}
