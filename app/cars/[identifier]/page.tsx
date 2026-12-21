import { ArrowLeft, CalendarDays, Fuel, Gauge, MessageCircle, Palette, Phone, Settings2 } from "lucide-react";
import type { Metadata } from "next";
import { ArrivalArt } from "@/components/arrival-art";
import { arrivalLabel } from "@/lib/arrival";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BusinessNap } from "@/components/business-nap";
import { MetaViewContent } from "@/components/meta-view-content";
import { StandardBenefits } from "@/components/standard-benefits";
import { ContactText } from "@/components/contact-text";
import { VehicleDetailGallery } from "@/components/vehicle-detail-gallery";
import { financeEligibilityText, financeInstallmentNote, businessPhoneDisplay, businessPhoneTel } from "@/lib/business-info";
import { getVehicleAppointmentUrl } from "@/lib/contact-info";
import { isExplicitCashOnly } from "@/lib/vehicle-catalog";
import { getPublicVehicle, VehicleDataUnavailableError } from "@/lib/vehicle-data";
import { missingVehicleMetadata } from "@/lib/vehicle-identifier";
import { relatedVehicles, vehicleIntro, vehicleMetaDescription, vehiclePublicHeading, vehicleSchemaModel, vehicleSeoTitle, visibleListingDescription } from "@/lib/vehicle-presentation";

export const dynamic = "force-dynamic";

const price = new Intl.NumberFormat("th-TH", { style: "currency", currency: "THB", maximumFractionDigits: 0 });
const number = new Intl.NumberFormat("th-TH");

export async function generateMetadata({ params }: { params: Promise<{ identifier: string }> }): Promise<Metadata> {
  const { identifier } = await params;
  const lookup = await getPublicVehicle(decodeURIComponent(identifier));
  if (lookup.status === "unavailable") {
    return { title: "ข้อมูลรถไม่พร้อมใช้งานชั่วคราว", robots: { index: false, follow: false } };
  }
  if (lookup.status === "not_found") return missingVehicleMetadata(decodeURIComponent(identifier));

  const { vehicle } = lookup;
  const heading = vehiclePublicHeading(vehicle);
  if (vehicle.arrivalStatus) return { title: heading, description: arrivalLabel(vehicle.arrivalStatus), alternates: { canonical: `/cars/${encodeURIComponent(vehicle.slug)}` } };
  const title = vehicleSeoTitle(vehicle);
  const description = vehicleMetaDescription(vehicle);
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: `/cars/${encodeURIComponent(vehicle.slug)}` },
    openGraph: {
      title,
      description,
      url: `/cars/${encodeURIComponent(vehicle.slug)}`,
      images: vehicle.coverImageUrl ? [{ url: vehicle.coverImageUrl, alt: heading }] : undefined
    },
    twitter: {
      card: vehicle.coverImageUrl ? "summary_large_image" : "summary",
      title,
      description,
      images: vehicle.coverImageUrl ? [{ url: vehicle.coverImageUrl, alt: heading }] : []
    },
    other: {
      "product:retailer_item_id": vehicle.carId,
      "product:condition": "used",
      "product:availability": vehicle.status === "available" ? "in stock" : "out of stock",
      ...(vehicle.salePrice !== undefined ? {
        "product:price:amount": String(vehicle.salePrice),
        "product:price:currency": "THB"
      } : {})
    }
  };
}

export default async function VehiclePage({ params }: { params: Promise<{ identifier: string }> }) {
  const { identifier } = await params;
  const lookup = await getPublicVehicle(decodeURIComponent(identifier));
  if (lookup.status === "unavailable") throw new VehicleDataUnavailableError(lookup.message);
  if (lookup.status === "not_found") notFound();

  const { vehicle, vehicles } = lookup;
  const vehicleUrl = `https://www.pdcarcenter.com/cars/${encodeURIComponent(vehicle.slug)}`;
  const lineUrl = getVehicleAppointmentUrl(vehicle, vehicleUrl);
  const heading = vehiclePublicHeading(vehicle);
  if (vehicle.arrivalStatus) return (
    <main className="detail-page">
      <Link className="back-link" href="/#inventory"><ArrowLeft size={18} />กลับไปดูรถทั้งหมด</Link>
      <div className="detail-layout">
        <ArrivalArt vehicle={vehicle} />
        <aside className="vehicle-summary">
          <span className="status-badge">รถเข้าใหม่</span>
          <p className="car-id">{vehicle.carId}</p>
          <h1>{heading}</h1>
          <p>ปี {vehicle.year} {vehicle.color}</p>
          <p className="arrival-note">{arrivalLabel(vehicle.arrivalStatus)}</p>
          <a className="line-action full" href={lineUrl} data-analytics="line_click" data-analytics-car={vehicle.carId} data-analytics-placement="card"><MessageCircle size={19} />สอบถามล่วงหน้าทาง LINE</a>
        </aside>
      </div>
    </main>
  );
  const gallery = vehicle.photos.length
    ? vehicle.photos
    : vehicle.coverImageUrl
      ? [{ fileId: "cover", url: vehicle.coverImageUrl, isPrimary: true, sortOrder: 0 }]
      : [];
  const suggestions = relatedVehicles(vehicle, vehicles);
  const listingDescription = visibleListingDescription(vehicle.description);
  // TODO(registration-year): สลับ "ขายเงินสดเท่านั้น" กับบล็อกไฟแนนซ์จากปีจดทะเบียน
  // เมื่อมีฟิลด์ปีจดทะเบียนแยกจากปีรุ่น อายุ = ปีปัจจุบัน − ปีจดทะเบียน
  // เกิน 15 ปีจึงเป็นขายเงินสดเท่านั้น ตอนนี้ห้ามเดาจากปีรุ่น
  const cashOnly = isExplicitCashOnly(vehicle);
  const hasFinance = !cashOnly && [vehicle.downPayment, vehicle.financeAmount, vehicle.installment, vehicle.monthlyPayment].some((value) => value !== undefined);
  const description = vehicleMetaDescription(vehicle);
  const productJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
    {
    "@type": ["Product", "Vehicle"],
    "@id": `${vehicleUrl}#vehicle`,
    name: heading,
    description,
    image: gallery.map((photo) => photo.url),
    sku: vehicle.carId,
    brand: vehicle.brand ? { "@type": "Brand", name: vehicle.brand } : undefined,
    model: vehicleSchemaModel(vehicle),
    vehicleModelDate: vehicle.year ? String(vehicle.year) : undefined,
    color: vehicle.color,
    fuelType: vehicle.fuelType,
    vehicleTransmission: vehicle.transmission,
    mileageFromOdometer: vehicle.mileage !== undefined ? { "@type": "QuantitativeValue", value: vehicle.mileage, unitCode: "KMT" } : undefined,
    itemCondition: "https://schema.org/UsedCondition",
    offers: vehicle.salePrice !== undefined ? {
      "@type": "Offer",
      price: vehicle.salePrice,
      priceCurrency: "THB",
      availability: vehicle.status === "available" ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      url: vehicleUrl,
      seller: { "@id": "https://www.pdcarcenter.com/#business" }
    } : undefined
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "หน้าแรก", item: "https://www.pdcarcenter.com/" },
        { "@type": "ListItem", position: 2, name: "รถในร้าน", item: "https://www.pdcarcenter.com/cars" },
        { "@type": "ListItem", position: 3, name: heading, item: vehicleUrl }
      ]
    }
    ]
  };

  return (
    <main className="detail-page" data-analytics-vehicle={vehicle.carId} data-analytics-identifier={decodeURIComponent(identifier)}>
      <MetaViewContent carId={vehicle.carId} title={vehicle.title} value={vehicle.salePrice} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd).replace(/</g, "\\u003c") }} />
      <nav className="vehicle-breadcrumb" aria-label="เส้นทางในเว็บ">
        <Link href="/">หน้าแรก</Link>
        <span aria-hidden="true">/</span>
        <Link href="/cars">รถในร้าน</Link>
        <span aria-hidden="true">/</span>
        <span>{heading}</span>
      </nav>
      <Link className="back-link" href="/cars"><ArrowLeft size={18} />กลับไปดูรถทั้งหมด</Link>

      <div className="detail-layout">
        <section className="gallery" aria-label={`รูปภาพ ${vehicle.title}`}>
          <VehicleDetailGallery title={vehicle.title} photos={gallery} carId={vehicle.carId} />
        </section>

        <aside className="vehicle-summary">
          <span className={`status-badge ${vehicle.status}`}>{vehicle.status === "reserved" ? "ติดจอง" : "พร้อมขาย"}</span>
          <p className="car-id">{vehicle.carId}</p>
          <h1>{heading}</h1>
          {vehicle.title !== heading ? <p className="vehicle-english-title">{vehicle.title}</p> : null}
          <strong className="detail-price">{vehicle.salePrice !== undefined ? price.format(vehicle.salePrice) : "สอบถามราคา"}</strong>
          {cashOnly ? <p className="cash-only-note">ขายเงินสดเท่านั้น</p> : null}
          <p className="vehicle-intro">{vehicleIntro(vehicle, gallery.length)}</p>
          <div className="spec-list">
            {vehicle.year > 0 ? <span><CalendarDays size={20} /><small>ปีรุ่น</small><b>{vehicle.year}</b></span> : null}
            {vehicle.mileage !== undefined ? <span><Gauge size={20} /><small>เลขไมล์</small><b>{number.format(vehicle.mileage)} กม.</b></span> : null}
            {vehicle.fuelType ? <span><Fuel size={20} /><small>เชื้อเพลิง</small><b>{vehicle.fuelType}</b></span> : null}
            {vehicle.transmission ? <span><Settings2 size={20} /><small>เกียร์</small><b>{vehicle.transmission}</b></span> : null}
            {vehicle.color ? <span><Palette size={20} /><small>สี</small><b>{vehicle.color}</b></span> : null}
          </div>
          {vehicle.conditionSummary ? <p className="condition-summary"><strong>สภาพรถโดยสรุป</strong>{vehicle.conditionSummary}</p> : null}
          {hasFinance ? <div className="finance-box">
            <span>ข้อมูลไฟแนนซ์จากประกาศ</span>
            {vehicle.monthlyPayment !== undefined ? <strong>{price.format(vehicle.monthlyPayment)}/เดือน</strong> : null}
            <dl>
              {vehicle.downPayment !== undefined ? <><dt>เงินดาวน์</dt><dd>{price.format(vehicle.downPayment)}</dd></> : null}
              {vehicle.financeAmount !== undefined ? <><dt>ยอดจัด</dt><dd>{price.format(vehicle.financeAmount)}</dd></> : null}
              {vehicle.installment !== undefined ? <><dt>ระยะผ่อน</dt><dd>{number.format(vehicle.installment)} งวด</dd></> : null}
            </dl>
            <small>{financeEligibilityText} {financeInstallmentNote} ไม่ใช่คำรับรองผลอนุมัติ</small>
          </div> : null}
          <p className="contact-context">{vehicle.status === "reserved"
            ? <>รถคันนี้ติดจอง ฝากความสนใจหรือสอบถามคิวกับร้านได้</>
            : <>นัดดูรถกับร้านผ่าน LINE หรือโทรแจ้งรหัส <strong>{vehicle.carId}</strong></>}
            <small>เมื่อเปิด LINE บนมือถือ จะมีข้อมูลรถให้พร้อมส่ง เพิ่มวันและเวลาที่สะดวกได้เลย</small>
          </p>
          <div className="detail-actions">
            <a className="primary-action full" href={`tel:${businessPhoneTel}`} data-analytics="phone_click" data-analytics-car={vehicle.carId} data-analytics-placement="card"><Phone size={19} />สอบถามรถคันนี้ {businessPhoneDisplay}</a>
            <a className="line-action full" href={lineUrl} target="_blank" rel="noopener noreferrer" data-analytics="line_click" data-analytics-car={vehicle.carId} data-analytics-placement="card"><MessageCircle size={19} />นัดดูรถทาง LINE</a>
          </div>
          <p className="vehicle-visit-line"><ContactText carId={vehicle.carId} placement="inline" text={`พร้อมชมที่ นครปฐม ต.โพรงมะเดื่อ นัดล่วงหน้าทาง LINE @pdcar หรือโทร ${businessPhoneDisplay}`} /></p>
        </aside>
      </div>

      {vehicle.youtubeVideoId ? <section className="vehicle-video-section" aria-label={`วิดีโอ ${vehicle.title}`}>
        <h2>ชมรถคันนี้ผ่านวิดีโอ</h2>
        <div className="vehicle-video"><iframe src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(vehicle.youtubeVideoId)}?playsinline=1&rel=0`} title={`วิดีโอ ${vehicle.title}`} loading="lazy" allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture" allowFullScreen /></div>
      </section> : null}

      <StandardBenefits headingLevel="h2" cashOnly={cashOnly} />

      <section className="vehicle-detail-notes" aria-label="รายละเอียดและเงื่อนไขรถ">
        {listingDescription ? <details className="vehicle-description">
          <summary>อ่านรายละเอียดจากประกาศ</summary>
          <p>{listingDescription}</p>
        </details> : null}
        <p className="trade-in-link">อยากขายรถหรือเทิร์นรถ? <Link href="/sell-car">ดูขั้นตอนรับซื้อ</Link></p>
      </section>

      {suggestions.length ? <section className="related-vehicles" aria-labelledby="related-title">
        <div><p className="eyebrow">MORE CARS</p><h2 id="related-title">รถคันอื่นที่น่าสนใจ</h2></div>
        <div className="related-vehicle-grid">{suggestions.map((candidate) => (
          <article key={candidate.carId}>
            <Link href={`/cars/${encodeURIComponent(candidate.slug)}`} className="related-vehicle-image">
              {candidate.coverImageUrl ? <Image src={candidate.coverImageUrl} alt={candidate.title} fill loading="lazy" sizes="(max-width: 700px) 100vw, 33vw" /> : <span>กำลังเพิ่มรูปภาพ</span>}
            </Link>
            <div><span className={`status-badge ${candidate.status}`}>{candidate.status === "reserved" ? "ติดจอง" : "พร้อมขาย"}</span><small>{candidate.carId}</small><h3><Link href={`/cars/${encodeURIComponent(candidate.slug)}`}>{vehiclePublicHeading(candidate)}</Link></h3><strong>{candidate.salePrice !== undefined ? price.format(candidate.salePrice) : "สอบถามราคา"}</strong></div>
          </article>
        ))}</div>
      </section> : null}

      <BusinessNap id="vehicle-visit" heading="ที่ตั้งร้านสำหรับนัดดูรถ" />

      <div className="mobile-sticky-actions" aria-label="ติดต่อสอบถามรถคันนี้">
        <a href={`tel:${businessPhoneTel}`} data-analytics="phone_click" data-analytics-car={vehicle.carId} data-analytics-placement="sticky_bar"><Phone size={18} />โทร · {vehicle.carId}</a>
        <a href={lineUrl} target="_blank" rel="noopener noreferrer" data-analytics="line_click" data-analytics-car={vehicle.carId} data-analytics-placement="sticky_bar"><MessageCircle size={18} />นัดดูรถทาง LINE</a>
      </div>
    </main>
  );
}
