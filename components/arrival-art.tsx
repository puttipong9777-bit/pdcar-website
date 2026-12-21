import Image from "next/image";
import { arrivalArt } from "@/lib/arrival";
import type { PublicVehicleListing } from "@/lib/types";

export function ArrivalArt({ vehicle }: { vehicle: PublicVehicleListing }) {
  const art = arrivalArt(vehicle.model, vehicle.color);
  return <div className="arrival-art">
    <Image src={art.path} width={640} height={560} unoptimized alt="PD Car Center ภาพประกอบ" />
    <span>ภาพประกอบ {art.swatch && <i style={{ backgroundColor: art.swatch }} />}{vehicle.color}</span>
  </div>;
}
