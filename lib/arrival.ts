// Keep in sync with the ERP LINE menu. Unknown models get the generic silhouette.
export function arrivalArt(model: string, color = "") {
  const shape =
    /hilux|revo|vigo|d[- ]?max|ranger|triton|navara|bt[- ]?50|กระบะ/i.test(
      model
    )
      ? "pickup"
      : /commuter|hiace|alphard|vellfire|รถตู้/i.test(model)
        ? "van"
        : /fortuner|fortunner|pajero|mu[- ]?x|everest|cross|cr-?v|hr-?v|suv/i.test(
              model
            )
          ? "suv"
          : "car";
  const colors: [RegExp, string][] = [
    [/ขาว|white/i, "#ffffff"],
    [/ดำ|black/i, "#191e29"],
    [/เทา|grey|gray/i, "#78808c"],
    [/เงิน|silver|บรอนซ์เงิน/i, "#c6ceda"],
    [/แดง|red/i, "#c51c32"],
    [/น้ำเงิน|blue/i, "#2055a2"],
    [/ฟ้า/i, "#7ec9ee"],
    [/น้ำตาล|brown/i, "#865136"],
    [/เขียว|green/i, "#257655"],
    [/ส้ม|orange/i, "#f48627"],
    [/ทอง|gold/i, "#cda354"],
    [/เหลือง|yellow/i, "#f3cd3a"]
  ];
  return {
    path: "/images/arrival-" + shape + ".png",
    swatch: colors.find(([re]) => re.test(color))?.[1]
  };
}
export function arrivalLabel(status: string) {
  if (status === "reserved") return "ติดจอง";
  return status === "new_arrival"
    ? "รถกำลังจะเข้า"
    : "อยู่ระหว่างตรวจเช็กและปรับสภาพ";
}
