import {
  ArrowRight,
  Calculator,
  CarFront,
  CheckCircle2,
  Clock3,
  FileCheck2,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Truck
} from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { BusinessNap } from "@/components/business-nap";
import { CatalogBrowser } from "@/components/catalog-browser";
import { ContactText } from "@/components/contact-text";
import { MobileContactBar } from "@/components/mobile-contact-bar";
import { StandardBenefits } from "@/components/standard-benefits";
import { VehicleStories } from "@/components/vehicle-stories";
import { ShowroomHero } from "@/components/showroom-hero";
import { businessAddressLine, businessPhoneDisplay, businessPhoneTel } from "@/lib/business-info";
import { getPublicLineUrl, publicLineOaId } from "@/lib/contact-info";
import {
  homeBuyingAnswers,
  homeFaqPageSchema,
  homeFaqs,
  homeFinanceLead,
  homeFinancePromo,
  homePageDescription,
  homePageTitle
} from "@/lib/discovery-content";
import { publishedArticles } from "@/lib/published-articles";
import { getPublicVehicles } from "@/lib/vehicle-data";
import "./showroom.css";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: { absolute: homePageTitle },
  description: homePageDescription,
  alternates: { canonical: "/" },
  openGraph: {
    title: homePageTitle,
    description: homePageDescription,
    url: "/",
    images: [{ url: "/og-sell-car.png", width: 1732, height: 908, alt: "พี.ดี.คาร์เซ็นเตอร์ เต็นท์รถมือสอง นครปฐม" }],
    locale: "th_TH",
    type: "website"
  },
  twitter: {
    card: "summary_large_image",
    title: homePageTitle,
    description: homePageDescription,
    images: ["/og-sell-car.png"]
  }
};

export default async function HomePage() {
  const result = await getPublicVehicles();
  const lineUrl = getPublicLineUrl();
  const videos = result.vehicles.filter((vehicle) => vehicle.youtubeVideoId);
  const inventoryAvailable = result.source === "supabase";
  const countLabel = inventoryAvailable ? `${result.vehicles.length} คันในเว็บไซต์` : "ข้อมูลสต็อกไม่พร้อมใช้งาน";

  return (
    <main className="showroom-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(homeFaqPageSchema()).replace(/</g, "\\u003c") }} />
      <ShowroomHero count={inventoryAvailable ? result.vehicles.length : undefined} />

      <section className="stock-highlights" aria-label="ข้อมูลเด่นของพี.ดี.คาร์เซ็นเตอร์">
        <div><CarFront /><p><strong>{inventoryAvailable ? result.vehicles.length : "—"}</strong><span>{inventoryAvailable ? "คันพร้อมเลือกบนเว็บไซต์" : "กำลังตรวจสอบข้อมูลสต็อก"}</span></p></div>
        <div><Clock3 /><p><strong>08:00–17:00 น.</strong><span>เปิดทุกวัน นัดดูรถได้ถึง 19:00 น.</span></p></div>
        <div><Smartphone /><p><strong>ดูง่ายทุกจอ</strong><span>คอมพิวเตอร์ ไอแพด และมือถือ</span></p></div>
        <div><Truck /><p><strong>จัดส่งทั่วประเทศ</strong><span>จัดส่งฟรีภายในระยะที่กำหนด</span></p></div>
      </section>

      <section className="inventory-section" id="inventory">
        <div className="section-heading wide-heading">
          <div>
            <p className="eyebrow">CARS IN NAKHON PATHOM</p>
            <h2>รถมือสองพร้อมขายในนครปฐม</h2>
            <p>เลือกยี่ห้อ ตั้งงบ แล้วเปิดดูรูปจริง ราคา และสถานะของแต่ละคัน สถานะติดจองแสดงไว้ที่การ์ดรถ</p>
          </div>
          <span>{countLabel}</span>
        </div>
        {!inventoryAvailable ? <div className="setup-notice" role="status"><strong>{result.message}</strong><span>ยังยืนยันจำนวนและสถานะรถไม่ได้ในขณะนี้ กรุณาลองโหลดหน้าใหม่ภายหลัง หรือติดต่อร้านเพื่อตรวจสอบรถที่สนใจ</span></div> : null}
        {inventoryAvailable ? <CatalogBrowser vehicles={result.vehicles} /> : <div className="inventory-unavailable-actions"><a className="phone-action" href={`tel:${businessPhoneTel}`} data-analytics="phone_click" data-analytics-placement="inline"><Phone size={18} />โทรตรวจสอบสต็อก {businessPhoneDisplay}</a><a className="line-action" href={lineUrl} target="_blank" rel="noopener noreferrer" data-analytics="line_click" data-analytics-placement="inline"><MessageCircle size={18} />เปิด LINE {publicLineOaId}</a></div>}
      </section>

      <section className="buyer-service-section" aria-labelledby="finance-delivery-title">
        <div className="section-heading">
          <div>
            <p className="eyebrow">FINANCE AND DELIVERY</p>
            <h2 id="finance-delivery-title">จัดไฟแนนซ์และจัดส่งรถทั่วประเทศ</h2>
          </div>
        </div>
        <p><ContactText text={homeFinanceLead} placement="inline" /></p>
        <p>{homeFinancePromo}</p>
      </section>

      <StandardBenefits />

      <BusinessNap heading="ที่ตั้งร้านนครปฐม" />

      <section className="sell-link-section" id="sell-car">
        <p>มีรถอยากขาย? ดูขั้นตอน<Link href="/sell-car">รับซื้อรถมือสอง นครปฐม</Link> และส่งรูปประเมินได้ที่หน้าขายรถให้เรา</p>
      </section>

      <section className="local-answer-section" aria-labelledby="local-buying-title">
        <div className="section-heading">
          <div>
            <p className="eyebrow">USED CAR GUIDE · NAKHON PATHOM</p>
            <h2 id="local-buying-title">ซื้อรถมือสองในนครปฐม เริ่มอย่างไร</h2>
            <p>ดูข้อมูลรถที่ร้านเผยแพร่ เปรียบเทียบสิ่งสำคัญ แล้วนัดดูรถจริงก่อนตัดสินใจ</p>
          </div>
        </div>
        <div className="local-answer-grid">
          {homeBuyingAnswers.map((item) => (
            <article className="local-answer-card" key={item.question}>
              <h3>{item.question}</h3>
              <p>{item.answer}</p>
              <Link href={item.href}>{item.linkLabel}<ArrowRight size={17} /></Link>
            </article>
          ))}
        </div>
      </section>

      <section className="about-showcase" id="about">
        <div className="about-showcase-image">
          <Image src="/media/site/storefront" alt="รถภายในร้านพี.ดี.คาร์เซ็นเตอร์ นครปฐม" fill sizes="(max-width: 820px) 100vw, 52vw" />
        </div>
        <div className="about-showcase-copy">
          <p className="eyebrow light">WELCOME TO PD CAR CENTER</p>
          <h2>ยินดีต้อนรับสู่<br /><em>พี.ดี.คาร์เซ็นเตอร์ (PD Car Center)</em></h2>
          <p>เต็นท์รถมือสองที่ ต.โพรงมะเดื่อ อ.เมืองนครปฐม ดูสต็อก ราคา ภาพจริง และข้อมูลสำคัญได้ก่อนเดินทางมาที่ร้าน แล้วค่อยนัดชมรถคันที่สนใจ</p>
          <div className="about-points">
            <span><CheckCircle2 />เลือกรถจากหน้าร้านจริง</span>
            <span><CheckCircle2 />สอบถามรายละเอียดกับผู้ดูแลโดยตรง</span>
          </div>
          <Link className="secondary-action" href="/about">เกี่ยวกับร้านและที่ตั้ง <ArrowRight size={17} /></Link>
        </div>
      </section>

      {videos.length ? <section className="stories-section" id="videos">
        <div className="stories-heading">
          <div>
            <p className="eyebrow light">VERTICAL CAR VIDEOS · 9:16</p>
            <h2>ชมรถจริงให้ใกล้ขึ้น<br />ผ่านวิดีโอแนวตั้ง</h2>
          </div>
          <p>วิดีโอของรถแต่ละคันแสดงในสัดส่วน 9:16 เหมาะกับการรับชมบนโทรศัพท์ และเลื่อนชมคันถัดไปได้อย่างเป็นธรรมชาติ</p>
        </div>
        <VehicleStories vehicles={videos} />
      </section> : null}

      <section className="knowledge-section" id="articles">
        <div className="section-heading knowledge-heading">
          <div>
            <p className="eyebrow">PDCAR KNOWLEDGE</p>
            <h2>บทความน่ารู้ก่อนซื้อรถ</h2>
          </div>
          <p>คู่มือสั้นบนหน้านี้ และบทความฉบับเต็มที่ตรวจทานแล้ว</p>
        </div>

        <div className="article-grid">
          <article className="article-card featured-article">
            <div className="article-icon"><ShieldCheck /></div>
            <div className="article-meta"><span>คู่มือเลือกรถ</span><span>อ่าน 4 นาที</span></div>
            <h3>7 จุดสำคัญที่ควรตรวจ ก่อนตัดสินใจซื้อรถมือสอง</h3>
            <p>เริ่มจากประวัติรถ สภาพตัวถัง ห้องเครื่อง ช่วงล่าง ไปจนถึงเอกสาร เพื่อให้คุณเห็นภาพรวมก่อนทดลองขับและวางเงินจอง</p>
            <details>
              <summary>อ่านคำแนะนำ <ArrowRight size={17} /></summary>
              <ul>
                <li>เทียบเลขตัวถังและเลขเครื่องกับเล่มทะเบียนทุกครั้ง</li>
                <li>ทดลองขับทั้งความเร็วต่ำและถนนโล่ง ฟังเสียงช่วงล่างและเกียร์</li>
                <li>ขอรายละเอียดเงื่อนไขรับประกันและค่าใช้จ่ายทั้งหมดเป็นลายลักษณ์อักษร</li>
              </ul>
            </details>
          </article>

          <article className="article-card">
            <div className="article-icon"><Calculator /></div>
            <div className="article-meta"><span>วางแผนการเงิน</span><span>อ่าน 3 นาที</span></div>
            <h3>ค่างวดรถควรอยู่ที่เท่าไร จึงผ่อนได้สบายทุกเดือน</h3>
            <p>อย่าดูเฉพาะค่างวด ควรรวมค่าน้ำมัน ประกัน ภาษี และค่าบำรุงรักษา เพื่อให้ค่าใช้รถไม่กระทบเงินสำรอง</p>
            <details>
              <summary>อ่านคำแนะนำ <ArrowRight size={17} /></summary>
              <ul>
                <li>ตั้งงบค่าใช้รถทั้งหมดให้เหมาะกับรายรับสุทธิของครอบครัว</li>
                <li>เตรียมเงินสำรองอย่างน้อย 3–6 เดือนก่อนรับภาระระยะยาว</li>
                <li>เปรียบเทียบยอดจัด ระยะเวลา และดอกเบี้ย ไม่ดูเพียงตัวเลขค่างวด</li>
              </ul>
            </details>
          </article>

          <article className="article-card">
            <div className="article-icon"><FileCheck2 /></div>
            <div className="article-meta"><span>เตรียมไฟแนนซ์</span><span>อ่าน 2 นาที</span></div>
            <h3>เตรียมเอกสารอย่างไร ให้ยื่นไฟแนนซ์ได้คล่องขึ้น</h3>
            <p>เอกสารที่ครบและข้อมูลที่ตรงกันช่วยลดเวลาตรวจสอบ ทั้งผู้มีรายได้ประจำ เจ้าของกิจการ และอาชีพอิสระ</p>
            <details>
              <summary>อ่านคำแนะนำ <ArrowRight size={17} /></summary>
              <ul>
                <li>เตรียมบัตรประชาชน ทะเบียนบ้าน และเอกสารแสดงรายได้ฉบับล่าสุด</li>
                <li>ตรวจชื่อ ที่อยู่ และเบอร์โทรในเอกสารให้เป็นปัจจุบัน</li>
                <li>แจ้งรายได้และภาระผ่อนตามจริง เพื่อประเมินแผนที่เหมาะกับคุณ</li>
              </ul>
            </details>
          </article>
        </div>
        <div className="article-full-links">
          {publishedArticles.map((article) => <Link key={article.slug} href={`/articles/${article.slug}`}>{article.heading}</Link>)}
        </div>
      </section>

      <section className="confidence-section">
        <div className="confidence-copy">
          <p className="eyebrow">WHY PD CAR CENTER</p>
          <h2>ทำไมต้องพี.ดี.คาร์เซ็นเตอร์</h2>
          <p>เว็บไซต์นี้ช่วยให้คุณเตรียมข้อมูลให้พร้อม ก่อนนัดเข้ามาดูและทดลองขับรถจริงที่ร้านนครปฐม</p>
        </div>
        <div className="confidence-list">
          <div><CheckCircle2 /><p><strong>ข้อมูลตรงกับหน้าร้าน</strong><span>แสดงเฉพาะรถที่ร้านอนุญาตให้เผยแพร่</span></p></div>
          <div><CheckCircle2 /><p><strong>ราคาและค่างวดอ่านง่าย</strong><span>ดูข้อมูลสำคัญก่อนติดต่อสอบถามเพิ่มเติม</span></p></div>
          <div><CheckCircle2 /><p><strong>ติดต่อผู้ดูแลได้โดยตรง</strong><span>โทรหรือ LINE ตามช่องทางที่ร้านแสดง</span></p></div>
          <div><CheckCircle2 /><p><strong>ใช้งานได้ทุกอุปกรณ์</strong><span>จัดวางเหมาะกับคอมพิวเตอร์ ไอแพด และโทรศัพท์</span></p></div>
        </div>
      </section>

      <section className="faq-section" aria-labelledby="home-faq-title">
        <div className="section-heading">
          <div>
            <p className="eyebrow">QUESTIONS</p>
            <h2 id="home-faq-title">คำถามที่พบบ่อยก่อนซื้อรถ</h2>
          </div>
        </div>
        <div className="sell-faq-list">
          {homeFaqs.map(({ question, answer }) => (
            <details key={question}>
              <summary>{question}<ArrowRight size={18} /></summary>
              <p><ContactText text={answer} placement="faq" /></p>
            </details>
          ))}
        </div>
      </section>

      <section className="contact-band">
        <Image src="/media/site/storefront" alt="" fill sizes="100vw" aria-hidden="true" />
        <div className="contact-band-shade" aria-hidden="true" />
        <div className="contact-band-copy">
          <p>กำลังหารถมือสองในนครปฐม</p>
          <h2>นัดดูรถกับพี.ดี.คาร์เซ็นเตอร์</h2>
          <div className="contact-actions">
            <a className="phone-action" href={`tel:${businessPhoneTel}`} data-analytics="phone_click" data-analytics-placement="contact_band"><Phone size={19} />{businessPhoneDisplay}</a>
            <a className="line-action" href={lineUrl} target="_blank" rel="noopener noreferrer" data-analytics="line_click" data-analytics-placement="contact_band">นัดดูรถทาง LINE {publicLineOaId} <ArrowRight size={18} /></a>
          </div>
        </div>
      </section>

      <footer className="site-footer">
        <div className="footer-brand">
          <div><Sparkles size={18} /><strong>พี.ดี.คาร์เซ็นเตอร์ (PD Car Center)</strong></div>
          <p>เต็นท์รถมือสองที่ ต.โพรงมะเดื่อ อ.เมืองนครปฐม ดูรูปจริงและราคาได้ก่อนนัดชม</p>
        </div>
        <div className="footer-links">
          <strong>เมนูหลัก</strong>
          <Link href="/cars">รถในร้าน</Link>
          <Link href="/about">เกี่ยวกับเรา</Link>
          <Link href="/videos">วิดีโอ</Link>
          <Link href="/articles">บทความ</Link>
          <Link href="/admin">ผู้ดูแลเว็บไซต์</Link>
        </div>
        <div className="footer-contact">
          <strong>ติดต่อเรา</strong>
          <a href={`tel:${businessPhoneTel}`} data-analytics="phone_click" data-analytics-placement="footer"><Phone size={16} />{businessPhoneDisplay}</a>
          <a href={lineUrl} target="_blank" rel="noopener noreferrer" data-analytics="line_click" data-analytics-placement="footer"><MessageCircle size={16} />LINE {publicLineOaId}</a>
          <p><MapPin size={16} />{businessAddressLine}</p>
        </div>
      </footer>
      <MobileContactBar label="ติดต่อพี.ดี.คาร์เซ็นเตอร์" />
    </main>
  );
}
