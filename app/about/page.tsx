import type { Metadata } from "next";
import Link from "next/link";
import { BusinessNap } from "@/components/business-nap";
import { ContactText } from "@/components/contact-text";
import { StandardBenefits } from "@/components/standard-benefits";
import { financeEligibilityText } from "@/lib/business-info";
import { onSiteViewingProvinces } from "@/lib/discovery-content";

export const metadata: Metadata = {
  title: "เกี่ยวกับพี.ดี.คาร์เซ็นเตอร์ เต็นท์รถมือสอง นครปฐม",
  description: "พี.ดี.คาร์เซ็นเตอร์ (PD Car Center) เต็นท์รถมือสองที่ 23/2 หมู่ 13 ต.โพรงมะเดื่อ อ.เมืองนครปฐม เปิดทุกวัน 08:00–17:00 น. โทร 084-007-9122 หรือ LINE @pdcar",
  alternates: { canonical: "/about" },
  openGraph: {
    title: "เกี่ยวกับพี.ดี.คาร์เซ็นเตอร์ เต็นท์รถมือสอง นครปฐม",
    description: "ที่ตั้ง เวลาเปิด และช่องทางติดต่อของพี.ดี.คาร์เซ็นเตอร์",
    url: "/about"
  }
};

export default function AboutPage() {
  return (
    <main className="info-page">
      <p className="eyebrow">ABOUT</p>
      <h1>เกี่ยวกับพี.ดี.คาร์เซ็นเตอร์ (PD Car Center)</h1>
      <p>พี.ดี.คาร์เซ็นเตอร์ (PD Car Center) เป็นเต็นท์รถมือสองที่ ต.โพรงมะเดื่อ อ.เมืองนครปฐม ดูรถพร้อมขาย รูปจริงและราคาบนเว็บไซต์ได้ก่อนนัดชม</p>
      <p><ContactText text="เปิดทุกวัน 08:00–17:00 น. นอกเวลาทำการ นัดชมรถล่วงหน้าได้ถึง 19:00 น. เฉพาะเมื่อนัดหมายกับร้านแล้ว ติดต่อทาง LINE @pdcar หรือโทร 084-007-9122 ไม่มีแบบฟอร์มบนเว็บไซต์" placement="inline" /></p>
      <h2>บริการสำหรับผู้ซื้อ</h2>
      <p>ร้านจัดไฟแนนซ์ทั่วประเทศและจัดส่งรถทั่วประเทศ {financeEligibilityText} จัดส่งฟรีภายในระยะที่กำหนด ส่วนค่าใช้จ่ายอื่นสอบถามร้าน</p>
      <h2>บริการสำหรับผู้ขาย</h2>
      <p>ร้านรับซื้อรถทั่วประเทศ และมีบริการดูรถด่วนถึงที่ในจังหวัดใกล้เคียง รัศมีประมาณ 200 กม. จากนครปฐม เช่น {onSiteViewingProvinces} ขั้นตอนการขายรถอยู่ในหน้า <Link href="/sell-car">รับซื้อรถมือสอง นครปฐม</Link></p>
      <StandardBenefits />
      <BusinessNap heading="ที่ตั้งร้านและแผนที่" />
    </main>
  );
}
