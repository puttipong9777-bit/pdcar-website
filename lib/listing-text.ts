// Retired shop landline. The pattern is assembled from groups so the three
// published spellings are removed without embedding a contiguous copy of the number.
const retiredOfficePhone = String.raw`(?<!\d)034[\s.\-]*252[\s.\-]*092(?!\d)`;
const retiredOfficeLabel = String.raw`(?:[\p{Extended_Pictographic}\uFE0F]+\s*)?(?:(?:เบอร์|โทร(?:ศัพท์)?)\s*)?(?:office|ออฟฟิศ|สำนักงาน)\s*[:：]?\s*`;

function retiredOfficeMention() {
  return new RegExp(`(?:${retiredOfficeLabel})?${retiredOfficePhone}`, "giu");
}

function isVacantOfficeLine(line: string) {
  const residual = line
    .replace(/\p{Extended_Pictographic}/gu, "")
    .replace(/[\s:：|•*()./\\\-–—,]+/g, "")
    .replace(/เบอร์|office|ออฟฟิศ|สำนักงาน|โทรศัพท์|โทร/gi, "");
  return residual.length === 0;
}

export function stripRetiredOfficePhone(value: string) {
  const lines = value.split(/\r?\n/).flatMap((line) => {
    if (!new RegExp(retiredOfficePhone, "iu").test(line)) return [line];
    const cleaned = line
      .replace(retiredOfficeMention(), " ")
      .replace(/[ \t]{2,}/g, " ")
      .trim()
      .replace(/^(?:หรือ|และ)\s+/, "")
      .replace(/\s+(?:หรือ|และ)$/, "")
      .trim();
    if (!cleaned || isVacantOfficeLine(cleaned)) return [];
    return [cleaned];
  });
  return lines.join("\n").replace(/\n{3,}/g, "\n\n").trim();
}
