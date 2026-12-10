import { CheckCircle2 } from "lucide-react";
import { financeEligibilityText, standardBenefits, standardBenefitsHeading } from "@/lib/business-info";

export function StandardBenefits({ headingLevel = "h2" }: { headingLevel?: "h2" | "h3" }) {
  const Heading = headingLevel;
  return (
    <section className="benefits-block" aria-labelledby="standard-benefits-title">
      <Heading id="standard-benefits-title">{standardBenefitsHeading}</Heading>
      <ul>
        {standardBenefits.map((benefit) => <li key={benefit}><CheckCircle2 size={18} aria-hidden="true" />{benefit}</li>)}
      </ul>
      <p>{financeEligibilityText}</p>
    </section>
  );
}
