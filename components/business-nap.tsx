import { Clock3, MapPin, MessageCircle, Phone } from "lucide-react";
import {
  businessAddressLine,
  businessDisplayName,
  businessFacebookUrl,
  businessHoursText,
  businessLandmark,
  businessLineId,
  businessMapEmbedUrl,
  businessMapUrl,
  businessPhoneDisplay,
  businessPhoneTel,
  businessYouTubeUrl,
  viewingAppointmentText
} from "@/lib/business-info";
import { getPublicLineUrl } from "@/lib/contact-info";

export function BusinessNap({ heading = "ที่ตั้งร้าน", id = "contact" }: { heading?: string; id?: string }) {
  const lineUrl = getPublicLineUrl();
  return (
    <section className="nap-block" id={id} aria-labelledby={`${id}-title`}>
      <div className="nap-copy">
        <p className="eyebrow">VISIT THE SHOWROOM</p>
        <h2 id={`${id}-title`}>{heading}</h2>
        <p className="nap-name">{businessDisplayName}</p>
        <p><MapPin size={18} aria-hidden="true" />{businessAddressLine}</p>
        <p>{businessLandmark}</p>
        <p><Phone size={18} aria-hidden="true" /><a href={`tel:${businessPhoneTel}`} data-analytics="phone_click" data-analytics-placement="nap">{businessPhoneDisplay}</a></p>
        <p><MessageCircle size={18} aria-hidden="true" /><a href={lineUrl} target="_blank" rel="noopener noreferrer" data-analytics="line_click" data-analytics-placement="nap">LINE {businessLineId}</a></p>
        <p><Clock3 size={18} aria-hidden="true" /><span><strong>{businessHoursText}</strong> {viewingAppointmentText}</span></p>
        <div className="nap-links">
          <a href={businessMapUrl} target="_blank" rel="noopener noreferrer">เปิดแผนที่ร้าน</a>
          <a href={businessFacebookUrl} target="_blank" rel="noopener noreferrer">Facebook</a>
          <a href={businessYouTubeUrl} target="_blank" rel="noopener noreferrer">YouTube</a>
        </div>
      </div>
      <iframe
        className="nap-map"
        title={`แผนที่ ${businessDisplayName}`}
        src={businessMapEmbedUrl}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
      />
    </section>
  );
}
