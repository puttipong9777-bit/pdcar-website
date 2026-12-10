import type { Metadata } from "next";
import Link from "next/link";
import { BusinessNap } from "@/components/business-nap";
import { VehicleStories } from "@/components/vehicle-stories";
import { getPublicVehicles } from "@/lib/vehicle-data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "วิดีโอรถมือสอง นครปฐม",
  description: "วิดีโอแนวตั้งของรถในร้านพี.ดี.คาร์เซ็นเตอร์ นครปฐม ดูคลิปแล้วเปิดหน้ารถเพื่อดูราคาและนัดชม",
  alternates: { canonical: "/videos" },
  openGraph: {
    title: "วิดีโอรถมือสอง นครปฐม",
    description: "คลิปรถจากพี.ดี.คาร์เซ็นเตอร์",
    url: "/videos"
  }
};

export default async function VideosPage() {
  const result = await getPublicVehicles();
  const videos = result.source === "supabase" ? result.vehicles.filter((vehicle) => vehicle.youtubeVideoId) : [];

  return (
    <main className="info-page">
      <p className="eyebrow">VIDEOS</p>
      <h1>วิดีโอรถในร้านนครปฐม</h1>
      <p>คลิปแนวตั้งของรถที่พี.ดี.คาร์เซ็นเตอร์เผยแพร่ เปิดหน้ารถแต่ละคันเพื่อดูราคา รูปเพิ่ม และนัดชมที่ ต.โพรงมะเดื่อ</p>
      {videos.length ? <VehicleStories vehicles={videos} /> : <p>ยังไม่มีวิดีโอที่เผยแพร่ในตอนนี้ ดูรูปและราคาได้ที่หน้ารวมรถ</p>}
      <p><Link href="/cars">ดูรถในร้าน</Link></p>
      <BusinessNap />
    </main>
  );
}
