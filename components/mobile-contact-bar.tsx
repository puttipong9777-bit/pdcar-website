import { MessageCircle, Phone } from "lucide-react";
import { businessPhoneDisplay, businessPhoneTel } from "@/lib/business-info";
import { getPublicLineUrl, publicLineOaId } from "@/lib/contact-info";

export function MobileContactBar({ label }: { label: string }) {
  const lineUrl = getPublicLineUrl();
  return (
    <div className="mobile-sticky-actions" aria-label={label}>
      <a href={`tel:${businessPhoneTel}`} data-analytics="phone_click" data-analytics-placement="sticky_bar">
        <Phone size={18} />โทร {businessPhoneDisplay}
      </a>
      <a href={lineUrl} target="_blank" rel="noopener noreferrer" data-analytics="line_click" data-analytics-placement="sticky_bar">
        <MessageCircle size={18} />LINE {publicLineOaId}
      </a>
    </div>
  );
}
