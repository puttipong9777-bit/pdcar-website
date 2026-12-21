import { CheckCircle2 } from "lucide-react";
import { financeEligibilityText, standardBenefits, standardBenefitsHeading } from "@/lib/business-info";

export function StandardBenefits({ headingLevel = "h2", cashOnly = false }: { headingLevel?: "h2" | "h3"; cashOnly?: boolean }) {
  const Heading = headingLevel;
  const benefits = cashOnly ? standardBenefits.filter((benefit) => !/ผ่อน|ไฟแนนซ์/.test(benefit)) : standardBenefits;
  return (
    <section className="benefits-block" aria-labelledby="standard-benefits-title">
      <Heading id="standard-benefits-title">{standardBenefitsHeading}</Heading>
      <ul>
        {benefits.map((benefit) => <li key={benefit}><CheckCircle2 size={18} aria-hidden="true" />{benefit}</li>)}
      </ul>
      {cashOnly ? null : <p>{financeEligibilityText}</p>}
    </section>
  );
}
