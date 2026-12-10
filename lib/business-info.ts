export const businessNameThai = "พี.ดี.คาร์เซ็นเตอร์";
export const businessNameEnglish = "PD Car Center";
export const businessDisplayName = "พี.ดี.คาร์เซ็นเตอร์ (PD Car Center)";
export const businessStreetAddress = "23/2 หมู่ 13 ตำบลโพรงมะเดื่อ";
export const businessAddressLine = "23/2 หมู่ 13 ต.โพรงมะเดื่อ อ.เมืองนครปฐม จ.นครปฐม 73000";
export const businessLandmark = "เข้าซอยวัดโพรงมะเดื่อ หลังห้างแม็คโครนครปฐม 1 กิโลเมตร";
export const businessPhoneDisplay = "084-007-9122";
export const businessPhoneTel = "0840079122";
export const businessPhoneSchema = "+66-84-007-9122";
export const businessLineId = "@pdcar";
export const businessFacebookUrl = "https://www.facebook.com/pdcarcenter";
export const businessYouTubeUrl = "https://www.youtube.com/@beerlpdcarchannel3069";
export const businessMapUrl = "https://maps.app.goo.gl/nzqpjnq3GD5LNs5W6";

// Embed by the confirmed place name and street address. Coordinates stay out
// until the shop confirms the pin.
export const businessMapEmbedUrl = `https://maps.google.com/maps?q=${encodeURIComponent("พี.ดี.คาร์เซ็นเตอร์ 23/2 หมู่ 13 ตำบลโพรงมะเดื่อ อำเภอเมืองนครปฐม นครปฐม 73000")}&hl=th&z=16&output=embed`;

export const businessHoursText = "เปิดทุกวัน 08:00–17:00 น.";

export const viewingAppointmentText =
  "นอกเวลาทำการ สามารถนัดชมรถล่วงหน้าได้ถึง 19:00 น. เฉพาะเมื่อนัดหมายกับร้านแล้ว";

export const financeEligibilityText =
  "สำหรับรถอายุไม่เกิน 15 ปี (นับจากปีจดทะเบียน) และลูกค้าที่มีประวัติผ่อนเกิน 1 ปี ใช้ได้ทุกคัน และลูกค้าที่ไม่มีประวัติผ่อนต้องมาเช็กเครดิตก่อนว่าได้ตามเงื่อนไขไหม";

export const financeInstallmentNote =
  "ยอดผ่อนและเงินดาวน์เป็นไปตามเครดิตของผู้ซื้อ และเงื่อนไขของธนาคาร";

export const financePromoText =
  `มีโปรโมชันจัดไฟแนนซ์ ดาวน์ 0 บาท ออกรถ 1,000 บาท ${financeEligibilityText}`;

export const standardBenefitsHeading = "ทุกรถของเรามีสิทธิประโยชน์มาตรฐาน";

// Engine warranty and roadside assistance appeared on some listings only.
// Leave them out until the shop confirms they apply to every car.
export const standardBenefits = [
  "มีบริการเงินสด/เงินผ่อน",
  "ฟรีค่าธรรมเนียมการโอน",
  "ภาษี/พ.ร.บ. พร้อมใช้งาน",
  "ฟรีบริการตรวจเช็กช่วงล่างและระบบไฟก่อนส่งมอบ",
  "ฟรีโปรแกรม Car Spa ทำความสะอาดและฆ่าเชื้อโรค",
  "รับประกันไม่มีชนหนักและน้ำท่วม",
  "จัดไฟแนนซ์รับเพิ่ม: ฟรีประกันประเภท 2+"
] as const;

const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

export const businessOpeningHours = {
  "@type": "OpeningHoursSpecification",
  dayOfWeek: days.map((day) => `https://schema.org/${day}`),
  opens: "08:00",
  closes: "17:00"
};

export function businessJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "AutoDealer",
        "@id": "https://www.pdcarcenter.com/#business",
        name: businessNameThai,
        alternateName: businessNameEnglish,
        url: "https://www.pdcarcenter.com/",
        logo: "https://www.pdcarcenter.com/media/site/logo",
        image: "https://www.pdcarcenter.com/media/site/storefront",
        hasMap: businessMapUrl,
        telephone: businessPhoneSchema,
        address: {
          "@type": "PostalAddress",
          streetAddress: businessStreetAddress,
          addressLocality: "เมืองนครปฐม",
          addressRegion: "นครปฐม",
          postalCode: "73000",
          addressCountry: "TH"
        },
        openingHoursSpecification: businessOpeningHours,
        sameAs: [businessFacebookUrl, businessYouTubeUrl],
        areaServed: { "@type": "Country", name: "ประเทศไทย" }
      },
      {
        "@type": "WebSite",
        "@id": "https://www.pdcarcenter.com/#website",
        url: "https://www.pdcarcenter.com/",
        name: businessNameThai,
        alternateName: businessNameEnglish,
        inLanguage: "th-TH",
        publisher: { "@id": "https://www.pdcarcenter.com/#business" }
      }
    ]
  };
}
