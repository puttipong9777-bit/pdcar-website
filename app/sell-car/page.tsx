import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Banknote,
  Camera,
  CarFront,
  CheckCircle2,
  ClipboardCheck,
  Clock3,
  FileText,
  Gauge,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck
} from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { BusinessNap } from "@/components/business-nap";
import { ContactText } from "@/components/contact-text";
import { businessLandmark, businessMapUrl, businessPhoneDisplay, businessPhoneTel } from "@/lib/business-info";
import { getPublicLineUrl, publicLineOaId } from "@/lib/contact-info";
import {
  clearTitleSaleDocuments,
  financedSaleDocuments,
  payoutWhenDocumentsComplete,
  payoutWithinThirtyMinutes,
  saleDayAccessories,
  sellAppointmentNote,
  sellCarFaqPageSchema,
  sellCarFaqs,
  sellOnSiteAreas,
  sellPageDescription,
  sellPageHeading,
  sellPageTitle
} from "@/lib/discovery-content";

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

function SellActions({ lineUrl, placement, includeMap = false }: { lineUrl: string; placement: string; includeMap?: boolean }) {
  return (
    <div className="sell-hero-actions">
      <a className="line-action" href={lineUrl} target="_blank" rel="noopener noreferrer" data-analytics="line_click" data-analytics-placement={placement}><MessageCircle size={19} />ส่งรูปประเมินทาง LINE {publicLineOaId}</a>
      <a className="phone-action" href={`tel:${businessPhoneTel}`} data-analytics="phone_click" data-analytics-placement={placement}><Phone size={19} />โทร {businessPhoneDisplay}</a>
      {includeMap ? (
        <a className="map-action" href={businessMapUrl} target="_blank" rel="noopener noreferrer"><MapPin size={19} />เปิดแผนที่ ขับมาที่ร้าน</a>
      ) : null}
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
        name: "รับซื้อรถมือสอง นครปฐม ขับมาขายที่ร้านพี.ดี.คาร์เซ็นเตอร์",
        serviceType: "รับซื้อรถมือสอง ขับมาขายที่ร้าน และประเมินรถเบื้องต้น",
        provider: { "@id": "https://www.pdcarcenter.com/#business" },
        areaServed: { "@type": "Country", name: "ประเทศไทย" },
        url: "https://www.pdcarcenter.com/sell-car",
        description: "พี.ดี.คาร์เซ็นเตอร์รับซื้อรถมือสอง นครปฐม ขับมาขายที่ร้านหรือนัดดูรถถึงที่ ประเมินฟรีทาง LINE @pdcar และปิดจบรับเงินไม่เกิน 30 นาทีสำหรับรถที่เอกสารพร้อม"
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
        <Image src="/media/site/storefront" alt="พี.ดี.คาร์เซ็นเตอร์ รับซื้อรถมือสอง นครปฐม ขับมาขายที่ร้าน" fill priority sizes="100vw" />
        <div className="sell-page-hero-shade" aria-hidden="true" />
        <div className="sell-page-hero-inner">
          <Link className="sell-back-link" href="/"><ArrowLeft size={18} />กลับหน้าแรก</Link>
          <div className="sell-page-hero-grid">
            <div>
              <p className="hero-kicker"><span />รับซื้อรถมือสอง · นครปฐม · ขับมาขายที่ร้าน</p>
              <h1>{sellPageHeading}</h1>
              <p><ContactText placement="hero" text={`พี.ดี.คาร์เซ็นเตอร์ (PD Car Center) รับซื้อรถมือสอง นครปฐม ขับมาขายที่ร้านได้ที่ ต.โพรงมะเดื่อ อ.เมืองนครปฐม ส่งรูปประเมินฟรีทาง LINE ${publicLineOaId} หรือโทร ${businessPhoneDisplay} แนะนำให้นัดเวลาเข้ามาก่อน แล้วขับรถมาตรวจสภาพ ${payoutWithinThirtyMinutes}.`} /></p>
              <SellActions lineUrl={lineUrl} placement="hero" includeMap />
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

      <section className="sell-trust-strip" aria-label="จุดเด่นของการขับรถมาขายที่ร้าน">
        <div><CarFront /><p><strong>ขับมาขายที่ร้าน</strong><span>ต.โพรงมะเดื่อ อ.เมืองนครปฐม</span></p></div>
        <div><BadgeCheck /><p><strong>ประเมินเบื้องต้นฟรี</strong><span>ส่งรูปทาง LINE {publicLineOaId}</span></p></div>
        <div><Banknote /><p><strong>ปิดจบไม่เกิน 30 นาที</strong><span>สำหรับรถที่เอกสารพร้อม</span></p></div>
      </section>

      <section className="sell-process-section">
        <div className="sell-section-heading">
          <p className="eyebrow">HOW IT WORKS</p>
          <h2>ขั้นตอนขับรถมาขายที่ร้าน</h2>
          <p>ส่งรูปประเมินก่อน นัดเวลา แล้วขับมาปิดจบที่ร้าน</p>
        </div>
        <div className="sell-process-grid">
          <article>
            <span>01</span><Camera /><h3>ส่งรูปประเมินฟรี</h3>
            <p><ContactText placement="inline" text={`ส่งรูปและข้อมูลรถทาง LINE ${publicLineOaId} เพื่อประเมินราคาเบื้องต้นฟรี แจ้งยี่ห้อ รุ่น ปีจดทะเบียน เลขไมล์ จังหวัดที่รถอยู่ และสถานะไฟแนนซ์`} /></p>
          </article>
          <article>
            <span>02</span><Clock3 /><h3>นัดเวลาเข้ามาก่อน</h3>
            <p>แนะนำให้นัดเวลาเข้ามาก่อน เปิดทุกวัน 08:00–17:00 น. นัดหมายล่วงหน้าได้ถึง 19:00 น.</p>
          </article>
          <article>
            <span>03</span><CarFront /><h3>ขับรถมาตรวจที่ร้าน</h3>
            <p>ขับรถมาตรวจสภาพที่ร้าน ต.โพรงมะเดื่อ อ.เมืองนครปฐม ใช้เวลาประเมินไม่นาน</p>
          </article>
          <article>
            <span>04</span><ClipboardCheck /><h3>ตกลงราคา รับเงิน</h3>
            <p>ตกลงราคา รถติดไฟแนนซ์ร้านช่วยปิดให้ และ{payoutWithinThirtyMinutes}</p>
          </article>
        </div>
        <SellActions lineUrl={lineUrl} placement="inline" />
      </section>

      <section className="sell-options-section" aria-labelledby="sell-options-title">
        <div className="sell-section-heading">
          <p className="eyebrow">TWO WAYS TO SELL</p>
          <h2 id="sell-options-title">ขายรถได้สองทาง</h2>
          <p>เลือกขับมาที่ร้านนครปฐม หรือนัดให้ร้านไปดูรถถึงที่</p>
        </div>
        <div className="sell-options-grid">
          <article className="sell-option-card is-drive-in">
            <p className="sell-option-kicker">ทางเลือก A</p>
            <h3>ขับรถมาขายที่ร้าน</h3>
            <p>พี.ดี.คาร์เซ็นเตอร์ นครปฐม ต.โพรงมะเดื่อ อ.เมืองนครปฐม เปิดทุกวัน 08:00–17:00 น. นัดหมายล่วงหน้าได้ถึง 19:00 น. {businessLandmark}</p>
            <a className="map-action" href={businessMapUrl} target="_blank" rel="noopener noreferrer"><MapPin size={18} />เปิดแผนที่ ขับมาที่ร้าน</a>
          </article>
          <article className="sell-option-card">
            <p className="sell-option-kicker">ทางเลือก B</p>
            <h3>นัดดูรถถึงที่</h3>
            <p>นัดดูรถถึงที่ด่วนในรัศมีประมาณ 200 กม. จากนครปฐม ({sellOnSiteAreas}) และรับซื้อทั่วประเทศ</p>
            <p><ContactText placement="inline" text={`แจ้งที่อยู่รถทาง LINE ${publicLineOaId} หรือโทร ${businessPhoneDisplay}`} /></p>
          </article>
        </div>
      </section>

      <section className="sell-docs-section" id="documents" aria-labelledby="sell-docs-title">
        <div className="sell-section-heading">
          <p className="eyebrow">WHAT TO BRING</p>
          <h2 id="sell-docs-title">เอกสารและอุปกรณ์<span className="keep-phrase">วันขายรถ</span></h2>
          <p>{sellAppointmentNote}</p>
        </div>
        <div className="sell-docs-grid">
          <article className="sell-docs-card">
            <p className="eyebrow">รถปลอดภาระ</p>
            <h3>เอกสารวันขายรถ</h3>
            <ul>
              {clearTitleSaleDocuments.map((item) => <li key={item}><CheckCircle2 aria-hidden="true" />{item}</li>)}
            </ul>
          </article>
          <article className="sell-docs-card">
            <p className="eyebrow">รถติดไฟแนนซ์</p>
            <h3>เอกสารวันขายรถ</h3>
            <ul>
              {financedSaleDocuments.map((item) => <li key={item}><CheckCircle2 aria-hidden="true" />{item}</li>)}
            </ul>
          </article>
          <article className="sell-docs-card is-shared">
            <p className="eyebrow">ทั้งสองกรณี</p>
            <h3>อุปกรณ์รถที่ควรเตรียมมาทั้งสองกรณี</h3>
            <ul>
              {saleDayAccessories.map((item) => <li key={item}><CheckCircle2 aria-hidden="true" />{item}</li>)}
            </ul>
          </article>
        </div>
        <aside className="sell-docs-privacy">
          <ShieldCheck size={28} aria-hidden="true" />
          <div>
            <h3>ขั้นประเมินยังไม่ต้องส่งเอกสารส่วนตัว</h3>
            <p>การประเมินเบื้องต้นไม่ต้องส่งภาพบัตรประชาชน สำเนาทะเบียนบ้าน รหัสผ่าน หรือ OTP เอกสารวันขายรถให้นำมาที่ร้านในวันที่นัด</p>
          </div>
        </aside>
      </section>

      <section className="sell-copy-section">
        <h2>ราคารับซื้อรถมือสองขึ้นอยู่กับอะไร</h2>
        <p>ราคาประเมินเบื้องต้นขึ้นกับปีรถ เลขไมล์ สภาพตัวถังและภายใน เครื่องยนต์ เกียร์ ประวัติการชนหรือน้ำท่วม สภาพเอกสาร และจำนวนเจ้าของ ราคาจากรูปยังไม่ใช่ราคาสุดท้าย ต้องดูสภาพรถและเอกสารหลังขับรถมาตรวจที่ร้าน</p>
      </section>

      <section className="sell-copy-section">
        <h2>รถแบบไหนที่ PD Car Center รับซื้อ และไม่รับซื้อ</h2>
        <p>รับซื้อรถเก่าปีเก่าที่สภาพดี และรับเทิร์น ไม่รับรถอุบัติเหตุหนัก และไม่รับรถน้ำท่วม</p>
      </section>

      <section className="sell-copy-section">
        <h2>ขายรถที่ยังผ่อนไม่หมด ติดไฟแนนซ์ ทำอย่างไร</h2>
        <p><ContactText placement="inline" text={`รถติดไฟแนนซ์ร้านช่วยปิดให้ วันขายรถให้เตรียม${financedSaleDocuments[0]}, ${financedSaleDocuments[1]} และ${financedSaleDocuments[2]} แจ้งยอดคงเหลือโดยประมาณและชื่อไฟแนนซ์ทาง LINE ${publicLineOaId} หรือโทร ${businessPhoneDisplay} ก่อนนัดเข้ามา`} /></p>
      </section>

      <section className="sell-copy-section">
        <h2>การรับเงินและเวลาจ่ายเงิน</h2>
        <p>{payoutWhenDocumentsComplete} และ{payoutWithinThirtyMinutes}</p>
      </section>

      <section className="sell-copy-section" id="service-area">
        <h2>พื้นที่รับซื้อรถ</h2>
        <p><ContactText placement="inline" text={`ขับมาขายที่ร้าน พี.ดี.คาร์เซ็นเตอร์ นครปฐม ได้ทุกวัน หรือนัดดูรถถึงที่ด่วนในรัศมีประมาณ 200 กม. จากนครปฐม เช่น ${sellOnSiteAreas} และรับซื้อทั่วประเทศ ส่งรูปประเมินฟรีทาง LINE ${publicLineOaId} หรือโทร ${businessPhoneDisplay}`} /></p>
        <p>ร้านอยู่ที่ ต.โพรงมะเดื่อ อ.เมืองนครปฐม {businessLandmark} รับซื้อรถคือทั่วประเทศ ส่วนดูรถด่วนถึงที่คือพื้นที่ในรัศมีประมาณ 200 กม. จากนครปฐม</p>
      </section>

      <section className="sell-copy-section">
        <h2>ทำไมควรขายรถให้ PD Car Center</h2>
        <ul className="sell-reason-list">
          <li>ขับรถมาขายที่ร้าน พี.ดี.คาร์เซ็นเตอร์ นครปฐม</li>
          <li>มีหน้าร้านจริงที่ ต.โพรงมะเดื่อ อ.เมืองนครปฐม</li>
          <li><ContactText placement="inline" text={`ประเมินเบื้องต้นฟรีทาง LINE ${publicLineOaId}`} /></li>
          <li>{payoutWithinThirtyMinutes}</li>
          <li>นัดดูรถถึงที่ด่วนในรัศมีประมาณ 200 กม. จากนครปฐม</li>
          <li>รับซื้อรถทั่วประเทศ</li>
          <li>รถติดไฟแนนซ์ร้านช่วยปิดให้</li>
          <li>รับซื้อรถเก่าปีเก่าที่สภาพดี และรับเทิร์น</li>
          <li>คุยกับผู้ดูแลโดยตรง ไม่ต้องส่งข้อมูลส่วนตัวสำคัญในขั้นประเมิน</li>
        </ul>
      </section>

      <BusinessNap heading="ที่ตั้งร้านสำหรับขับรถมาขาย" />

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
          <p>พร้อมขับรถมาขาย?</p>
          <h2><ContactText placement="footer" text={`ส่งรูปประเมินทาง LINE ${publicLineOaId} หรือโทร ${businessPhoneDisplay}`} /></h2>
          <span>เปิดทุกวัน 08:00–17:00 น. นัดหมายล่วงหน้าได้ถึง 19:00 น.</span>
        </div>
        <SellActions lineUrl={lineUrl} placement="footer" includeMap />
      </section>

      <div className="mobile-sticky-actions" aria-label="ติดต่อขายรถ">
        <a href={`tel:${businessPhoneTel}`} data-analytics="phone_click" data-analytics-placement="sticky_bar"><Phone size={18} />โทรหาร้าน</a>
        <a href={lineUrl} target="_blank" rel="noopener noreferrer" data-analytics="line_click" data-analytics-placement="sticky_bar"><MessageCircle size={18} />LINE {publicLineOaId}</a>
      </div>
    </main>
  );
}
