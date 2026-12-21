import sharp from "sharp";
const logo = await sharp("public/images/pd-logo.jpg").resize(88,88,{fit:"contain",background:"#ffffff"}).png().toBuffer();
const roofs = {
  car:"L165 310 Q230 254 297 251 L372 251 Q401 251 489 314",
  pickup:"L129 298 L249 298 L282 238 Q294 224 402 229 L488 300",
  suv:"L105 294 L134 237 Q153 214 394 226 L490 303",
  van:"L90 300 L98 202 Q107 185 440 202 L520 310"
};
for(const [shape,roof] of Object.entries(roofs)){
  const svg = `<svg width="640" height="560" xmlns="http://www.w3.org/2000/svg">
    <defs><linearGradient id="body" x2="0" y2="1"><stop stop-color="#34557b"/><stop offset="1" stop-color="#0b1a32"/></linearGradient></defs>
    <rect width="640" height="560" fill="#f2f6fb"/>
    <ellipse cx="320" cy="417" rx="274" ry="12" fill="#dae3ef"/>
    <path d="M56 380 L60 316 Q61 306 84 305 ${roof} Q577 314 580 346 L585 382 L542 389 L95 389Z" fill="url(#body)"/>
    <path d="M60 330h46l-10 13H59" fill="#ef2639"/><path d="M575 335h-51l18 13h37" fill="#fff"/>
    ${[155,485].map(x=>`<circle cx="${x}" cy="375" r="49" fill="#0c182d" stroke="#f2f6fb" stroke-width="5"/><circle cx="${x}" cy="375" r="27" fill="#a8bcce"/><circle cx="${x}" cy="375" r="16" fill="#284564"/>`).join("")}
    <path d="M240 478h160" stroke="#dc243b" stroke-width="6"/>
  </svg>`;
  await sharp(Buffer.from(svg)).composite([{input:logo,top:43,left:276}]).png().toFile("public/images/arrival-"+shape+".png");
}
