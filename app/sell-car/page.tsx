import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Banknote,
  Camera,
  CarFront,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  Gauge,
  MessageCircle,
  Phone,
  ShieldCheck
} from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { BusinessNap } from "@/components/business-nap";
import { ContactText } from "@/components/contact-text";
import { businessPhoneDisplay, businessPhoneTel } from "@/lib/business-info";
import { getPublicLineUrl, publicLineOaId } from "@/lib/contact-info";
import { onSiteViewingProvinces, sellCarFaqPageSchema, sellCarFaqs, sellPageDescription, sellPageHeading, sellPageTitle } from "@/lib/discovery-content";

export const metadata: Metadata = {
  title: { absolute: sellPageTitle },
  description: sellPageDescription,
  alternates: { canonical: "/sell-car" },
  openGraph: {
    title: sellPageTitle,
    description: sellPageDescription,
    url: "/sell-car",
    images: [{ url: "/og-sell-car.png", width: 1732, height: 908, alt: "รับซื้อรถมือสอง นครปฐม พี.ดี.คาร์เซ็นเตอร์" }]
  },
  twitter: {
    card: "summary_large_image",
    title: sellPageTitle,
    description: sellPageDescription,
    images: ["/og-sell-car.png"]
  }
};

function SellActions({ lineUrl, placement }: { lineUrl: string; placement: string }) {
  return (
    <div className="sell-hero-actions">
      <a className="line-action" href={lineUrl} target="_blank" rel="noopener noreferrer" data-analytics="line_click" data-analytics-placement={placement}><MessageCircle size={19} />ส่งรูปประเมินทาง LINE</a>
      <a className="phone-action" href={`tel:${businessPhoneTel}`} data-analytics="phone_click" data-analytics-placement={placement}><Phone size={19} />โทรหาร้าน {businessPhoneDisplay}</a>
    </div>
  );
}

export default function SellCarPage() {
  const lineUrl = getPublicLineUrl();
  const serviceJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Service",
        "@id": "https://www.pdcarcenter.com/sell-car#service",
        name: "บริการรับซื้อรถมือสอง พี.ดี.คาร์เซ็นเตอร์",
        serviceType: "รับซื้อรถมือสองและประเมินรถเบื้องต้น",
        provider: { "@id": "https://www.pdcarcenter.com/#business" },
        areaServed: { "@type": "Country", name: "ประเทศไทย" },
        url: "https://www.pdcarcenter.com/sell-car",
        description: "พี.ดี.คาร์เซ็นเตอร์รับซื้อรถทั่วประเทศ ประเมินเบื้องต้นจากข้อมูลและรูป แล้วนัดตรวจรถเมื่อผู้ขายพร้อมขาย"
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "หน้าแรก", item: "https://www.pdcarcenter.com/" },
          { "@type": "ListItem", position: 2, name: "รับซื้อรถมือสอง นครปฐม", item: "https://www.pdcarcenter.com/sell-car" }
        ]
      },
      sellCarFaqPageSchema()
    ]
  };

  return (
    <main className="sell-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceJsonLd).replace(/</g, "\\u003c") }} />

      <section className="sell-page-hero">
        <Image src="/media/site/storefront" alt="พี.ดี.คาร์เซ็นเตอร์ รับซื้อรถมือสอง นครปฐม" fill priority sizes="100vw" />
        <div className="sell-page-hero-shade" aria-hidden="true" />
        <div className="sell-page-hero-inner">
          <Link className="sell-back-link" href="/"><ArrowLeft size={18} />กลับหน้าแรก</Link>
          <div className="sell-page-hero-grid">
            <div>
              <p className="hero-kicker"><span />รับซื้อรถมือสอง · นครปฐม</p>
              <h1>{sellPageHeading}</h1>
              <p><ContactText placement="hero" text={`พี.ดี.คาร์เซ็นเตอร์ (PD Car Center) รับซื้อรถมือสองในนครปฐม เริ่มจากส่งยี่ห้อ รุ่น ปี เลขไมล์ และรูปรถทาง LINE ${publicLineOaId} หรือโทร ${businessPhoneDisplay} เพื่อประเมินเบื้องต้น แล้วค่อยนัดตรวจรถจริงเมื่อพร้อมขาย ประเมินเบื้องต้นฟรี ไม่มีค่าใช้จ่าย`} /></p>
              <SellActions lineUrl={lineUrl} placement="hero" />
            </div>
            <aside className="sell-quick-card">
              <span>ข้อมูลที่ควรส่ง</span>
              <ul>
                <li><CarFront />ยี่ห้อ รุ่น รุ่นย่อย และปีรถ</li>
                <li><Gauge />เลขไมล์และจังหวัดที่รถอยู่</li>
                <li><Camera />รูปภายนอก ภายใน และหน้าปัด</li>
                <li><FileText />สถานะเล่มทะเบียนและไฟแนนซ์</li>
              </ul>
              <small>ไม่ต้องส่งภาพบัตรประชาชน สำเนาทะเบียนบ้าน รหัสผ่าน หรือ OTP ในขั้นประเมิน</small>
            </aside>
          </div>
        </div>
      </section>

      <section className="sell-trust-strip" aria-label="จุดเด่นของการติดต่อขายรถ">
        <div><BadgeCheck /><p><strong>คุยกับร้านโดยตรง</strong><span>ไม่มีแบบฟอร์มบนหน้านี้</span></p></div>
        <div><Banknote /><p><strong>ประเมินเบื้องต้นฟรี</strong><span>ไม่มีค่าใช้จ่ายในขั้นส่งรูป</span></p></div>
        <div><ShieldCheck /><p><strong>มีหน้าร้านจริง</strong><span>ต.โพรงมะเดื่อ อ.เมืองนครปฐม</span></p></div>
      </section>

      <section className="sell-process-section">
        <div className="sell-section-heading">
          <p className="eyebrow">HOW IT WORKS</p>
          <h2>ขั้นตอนขายรถให้ PD Car Center</h2>
          <p>เริ่มจากข้อมูลที่มีอยู่ แล้วค่อยนัดตรวจรถเมื่อพร้อมขาย</p>
        </div>
        <div className="sell-process-grid">
          <article>
            <span>01</span><Camera /><h3>ส่งข้อมูลรถ</h3>
            <p><ContactText placement="inline" text={`ส่งยี่ห้อ รุ่น รุ่นย่อย ปีจดทะเบียน เลขไมล์ สี จังหวัดที่รถอยู่ รูปด้านหน้า หลัง ซ้าย ขวา และภายใน รูปหน้าปัดเลขไมล์ ตำหนิที่เห็นชัด สถานะเล่มทะเบียน และยอดไฟแนนซ์โดยประมาณ ทาง LINE ${publicLineOaId} หรือโทร ${businessPhoneDisplay}`} /></p>
          </article>
          <article>
            <span>02</span><Banknote /><h3>ประเมินเบื้องต้น</h3>
            <p>ร้านประเมินจากข้อมูลและรูปที่ส่งมา ประเมินเบื้องต้นฟรี ไม่มีค่าใช้จ่าย ราคาจากรูปเป็นเพียงเบื้องต้น ยังไม่ใช่ราคาสุดท้าย</p>
          </article>
          <article>
            <span>03</span><ClipboardCheck /><h3>นัดตรวจรถจริง</h3>
            <p>ตรวจสภาพรถ เลขตัวถัง และเล่มทะเบียน ร้านรับตรวจรถถึงที่เมื่อผู้ขายพร้อมขาย</p>
          </article>
          <article>
            <span>04</span><FileText /><h3>ตกลงและทำเอกสาร</h3>
            <p>เมื่อตกลงกันแล้ว ทางร้านแจ้งว่าโอนเงินภายใน 30 นาทีเมื่อเอกสารครบ รายการเอกสารตอนซื้อขายจริง [รอร้านยืนยัน: รายการเอกสาร]</p>
          </article>
        </div>
        <SellActions lineUrl={lineUrl} placement="inline" />
      </section>

      <section className="sell-copy-section">
        <h2>ราคารับซื้อรถมือสองขึ้นอยู่กับอะไร</h2>
        <p>ราคาประเมินเบื้องต้นขึ้นกับปีรถ เลขไมล์ สภาพตัวถังและภายใน เครื่องยนต์ เกียร์ ประวัติการชนหรือน้ำท่วม สภาพเอกสาร และจำนวนเจ้าของ ราคาจากรูปยังไม่ใช่ราคาสุดท้าย ต้องดูสภาพรถและเอกสารหลังตรวจรถจริง</p>
      </section>

      <section className="sell-copy-section">
        <h2>รถแบบไหนที่ PD Car Center รับซื้อ และไม่รับซื้อ</h2>
        <p>รับซื้อรถเก่าปีเก่าที่สภาพดี และรับเทิร์น ไม่รับรถอุบัติเหตุหนัก และไม่รับรถน้ำท่วม</p>
      </section>

      <section className="sell-prepare-section">
        <div className="sell-prepare-card">
          <p className="eyebrow light">DOCUMENTS</p>
          <h2>เอกสารที่ต้องเตรียมเมื่อขายรถ</h2>
          <div className="sell-checklist">
            <span><CheckCircle2 />ยี่ห้อ รุ่น รุ่นย่อย ปีจดทะเบียน</span>
            <span><CheckCircle2 />เลขไมล์ สี และจังหวัดที่รถอยู่</span>
            <span><CheckCircle2 />รูปด้านหน้า หลัง ซ้าย ขวา และภายใน</span>
            <span><CheckCircle2 />รูปหน้าปัดเลขไมล์และตำหนิที่เห็นชัด</span>
            <span><CheckCircle2 />สถานะเล่มทะเบียนและยอดไฟแนนซ์โดยประมาณ</span>
          </div>
          <p>รายการด้านบนใช้สำหรับประเมินเบื้องต้น เอกสารตอนซื้อขายจริง [รอร้านยืนยัน: รายการเอกสาร]</p>
        </div>
        <div className="sell-privacy-card">
          <ShieldCheck size={34} />
          <h3>เริ่มต้นโดยไม่ส่งข้อมูลส่วนตัวสำคัญ</h3>
          <p>ขั้นตอนประเมินเบื้องต้นไม่จำเป็นต้องส่งภาพบัตรประชาชน สำเนาทะเบียนบ้าน รหัสผ่าน หรือรหัส OTP หากต้องใช้เอกสารภายหลัง ควรยืนยันกับผู้ดูแลร้านก่อนทุกครั้ง</p>
        </div>
      </section>

      <section className="sell-copy-section">
        <h2>ขายรถที่ยังผ่อนไม่หมด ติดไฟแนนซ์ ทำอย่างไร</h2>
        <p>PD Car Center รับซื้อรถที่ยังผ่อนอยู่และปิดไฟแนนซ์ได้ แจ้งยอดคงเหลือโดยประมาณและชื่อไฟแนนซ์ให้ร้านทราบก่อน ร้านไม่ได้บอกรายละเอียดขั้นตอนปิดยอดบนหน้านี้</p>
      </section>

      <section className="sell-copy-section">
        <h2>ตรวจสภาพและประเมินรถ ที่ร้าน หรือถึงที่</h2>
        <p>ผู้ขายส่งข้อมูลและรูปเพื่อประเมินเบื้องต้นก่อน แล้วเมื่อพร้อมขายจึงนัดตรวจรถถึงที่ ร้านรับตรวจรถถึงที่เมื่อผู้ขายพร้อมขาย คำว่าฟรีที่ยืนยันแล้วคือการประเมินเบื้องต้น</p>
      </section>

      <section className="sell-copy-section">
        <h2>การรับเงินและเวลาจ่ายเงิน</h2>
        <p>ทางร้านแจ้งว่าโอนเงินภายใน 30 นาทีเมื่อเอกสารครบ นับเมื่อเอกสารครบ</p>
      </section>

      <section className="sell-copy-section" id="service-area">
        <h2>พื้นที่รับซื้อรถ</h2>
        <p><ContactText placement="inline" text={`พี.ดี.คาร์เซ็นเตอร์ (PD Car Center) รับซื้อรถทั่วประเทศ และมีบริการดูรถด่วนถึงที่ในจังหวัดใกล้เคียง รัศมีประมาณ 200 กม. จากนครปฐม เช่น ${onSiteViewingProvinces} ส่งข้อมูลรถทาง LINE ${publicLineOaId} หรือโทร ${businessPhoneDisplay} เพื่อประเมินเบื้องต้น`} /></p>
        <p>รับซื้อรถคือทั่วประเทศ ดูรถด่วนถึงที่คือจังหวัดใกล้เคียงในรัศมีประมาณ 200 กม. จากนครปฐม รายชื่อจังหวัดเป็นตัวอย่าง ไม่ใช่รายการครบ ร้านอยู่ที่ {`ต.โพรงมะเดื่อ เข้าซอยวัดโพรงมะเดื่อ หลังห้างแม็คโครนครปฐม 1 กิโลเมตร`}</p>
      </section>

      <section className="sell-copy-section">
        <h2>ทำไมควรขายรถให้ PD Car Center</h2>
        <ul className="sell-reason-list">
          <li>มีหน้าร้านจริงที่ ต.โพรงมะเดื่อ อ.เมืองนครปฐม</li>
          <li>คุยกับผู้ดูแลโดยตรง ไม่ต้องส่งข้อมูลส่วนตัวสำคัญในขั้นแรก</li>
          <li>ประเมินเบื้องต้นฟรี</li>
          <li>รับตรวจรถถึงที่เมื่อพร้อมขาย</li>
          <li>รับซื้อรถทั่วประเทศ</li>
          <li>ดูรถด่วนถึงที่ในจังหวัดใกล้เคียง รัศมีประมาณ 200 กม. จากนครปฐม</li>
          <li>รับรถติดไฟแนนซ์และปิดไฟแนนซ์ได้</li>
          <li>รับเทิร์น</li>
        </ul>
      </section>

      <BusinessNap heading="ที่ตั้งร้านสำหรับนัดตรวจรถ" />

      <section className="sell-faq-section">
        <div className="sell-section-heading">
          <p className="eyebrow">QUESTIONS BEFORE SELLING</p>
          <h2>คำถามที่พบบ่อยก่อนขายรถ</h2>
        </div>
        <div className="sell-faq-list">
          {sellCarFaqs.map(({ question, answer }) => (
            <details key={question}>
              <summary>{question}<ArrowRight size={18} /></summary>
              <p><ContactText text={answer} placement="faq" /></p>
            </details>
          ))}
        </div>
        <nav className="sell-related-links" aria-label="ข้อมูลที่เกี่ยวข้อง">
          <Link href="/cars">ดูรถมือสองที่พร้อมขาย</Link>
          <Link href="/#articles">อ่านคู่มือก่อนซื้อรถ</Link>
          <Link href="#contact">ข้อมูลติดต่อและเวลาเปิดร้าน</Link>
        </nav>
      </section>

      <section className="sell-final-cta">
        <div>
          <p>มีข้อมูลรถพร้อมแล้ว?</p>
          <h2><ContactText placement="footer" text={`ส่งรูปประเมินทาง LINE ${publicLineOaId} หรือโทร ${businessPhoneDisplay}`} /></h2>
          <span>เปิด 08:00–17:00 น. และนัดดูรถเพิ่มเติมได้ถึง 19:00 น.</span>
        </div>
        <SellActions lineUrl={lineUrl} placement="footer" />
      </section>

      <div className="mobile-sticky-actions" aria-label="ติดต่อขายรถ">
        <a href={`tel:${businessPhoneTel}`} data-analytics="phone_click" data-analytics-placement="sticky_bar"><Phone size={18} />โทรหาร้าน</a>
        <a href={lineUrl} target="_blank" rel="noopener noreferrer" data-analytics="line_click" data-analytics-placement="sticky_bar"><MessageCircle size={18} />LINE {publicLineOaId}</a>
      </div>
    </main>
  );
}
