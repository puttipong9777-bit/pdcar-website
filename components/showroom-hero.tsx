"use client";

import { ArrowDown, ArrowUpRight, MapPin, MessageCircle, Phone } from "lucide-react";
import Image from "next/image";
import { useRef } from "react";
import { ContactText } from "@/components/contact-text";
import { businessPhoneDisplay, businessPhoneTel } from "@/lib/business-info";
import { getPublicLineUrl, publicLineOaId } from "@/lib/contact-info";
import { homeHeroHeading, homeHeroLead, homeHeroTagline } from "@/lib/discovery-content";

export function ShowroomHero({ count }: { count?: number }) {
  const photo = useRef<HTMLDivElement>(null);

  return (
    <section className="discovery-hero" id="showroom" aria-labelledby="showroom-title">
      <div className="discovery-copy">
        <p className="discovery-kicker"><span /> พี.ดี.คาร์เซ็นเตอร์ · นครปฐม</p>
        <h1 id="showroom-title">{homeHeroHeading}</h1>
        <p className="discovery-tagline">{homeHeroTagline}</p>
        <p className="discovery-description"><ContactText text={homeHeroLead} placement="hero" /></p>
        <div className="discovery-actions">
          <a className="primary-action" href="#inventory">ดูรถในร้าน <ArrowDown size={19} /></a>
          <a className="phone-action" href={`tel:${businessPhoneTel}`} data-analytics="phone_click" data-analytics-placement="hero"><Phone size={18} />โทร {businessPhoneDisplay}</a>
          <a className="line-action" href={getPublicLineUrl()} target="_blank" rel="noopener noreferrer" data-analytics="line_click" data-analytics-placement="hero">นัดดูรถทาง LINE {publicLineOaId} <MessageCircle size={18} /></a>
        </div>
      </div>
      <div
        ref={photo}
        className="discovery-photo"
        onPointerMove={(event) => {
          if (event.pointerType !== "mouse") return;
          const bounds = event.currentTarget.getBoundingClientRect();
          photo.current?.style.setProperty("--spot-x", `${event.clientX - bounds.left}px`);
          photo.current?.style.setProperty("--spot-y", `${event.clientY - bounds.top}px`);
        }}
      >
        <Image className="discovery-photo-base" src="/media/site/storefront" alt="รถที่หน้าร้าน PD Car Center นครปฐม" fill loading="eager" fetchPriority="high" sizes="(max-width: 760px) 100vw, 56vw" />
        <div className="discovery-spotlight" aria-hidden="true" />
        <div className="discovery-photo-shade" aria-hidden="true" />
        <span className="discovery-location"><MapPin size={15} /> นครปฐม</span>
        <div className="discovery-photo-caption"><span>YOUR NEXT CHAPTER STARTS HERE</span><p>มาดูคันจริง<br />แล้วค่อยตัดสินใจ</p></div>
        <a className="discovery-stock" href="#inventory"><span>{count === undefined ? <><strong>ดูสต็อก</strong> เมื่อระบบพร้อม</> : <><strong>{count.toLocaleString("th-TH")}</strong> คันในเว็บไซต์</>}</span><ArrowUpRight size={26} /><span className="sr-only">ดูแคตาล็อกรถทั้งหมด</span></a>
      </div>
    </section>
  );
}
