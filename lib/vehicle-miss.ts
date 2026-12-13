import { cache } from "react";

// Same-request note for the car not-found boundary. notFound() does not
// receive the dynamic segment, and this stays empty when that boundary
// renders outside the page that recorded the miss.
const vehicleMissState = cache(() => ({ identifier: "" }));

export function rememberVehicleMiss(identifier: string) {
  vehicleMissState().identifier = identifier;
}

export function readVehicleMiss() {
  return vehicleMissState().identifier;
}
