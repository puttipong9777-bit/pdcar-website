import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: { absolute: "ไม่พบหน้าที่ต้องการ" },
  description: "ไม่พบหน้าที่ต้องการบนเว็บไซต์พี.ดี.คาร์เซ็นเตอร์"
};

export default function NotFound() {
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
