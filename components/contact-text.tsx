import { Fragment } from "react";
import { businessPhoneDisplay, businessPhoneTel } from "@/lib/business-info";
import { getPublicLineUrl } from "@/lib/contact-info";

const mention = /(084-007-9122|@pdcar)/g;

export function ContactText({ text, placement = "inline", carId }: { text: string; placement?: string; carId?: string }) {
  const lineUrl = getPublicLineUrl();
  return (
    <>
      {text.split(mention).map((part, index) => {
        if (!part) return null;
        if (part === businessPhoneDisplay) {
          return (
            <a
              key={`phone-${index}`}
              className="contact-mention"
              href={`tel:${businessPhoneTel}`}
              data-analytics="phone_click"
              data-analytics-placement={placement}
              {...(carId ? { "data-analytics-car": carId } : {})}
            >
              {part}
            </a>
          );
        }
        if (part === "@pdcar") {
          return (
            <a
              key={`line-${index}`}
              className="contact-mention"
              href={lineUrl}
              target="_blank"
              rel="noopener noreferrer"
              data-analytics="line_click"
              data-analytics-placement={placement}
              {...(carId ? { "data-analytics-car": carId } : {})}
            >
              {part}
            </a>
          );
        }
        return <Fragment key={`text-${index}`}>{part}</Fragment>;
      })}
    </>
  );
}
