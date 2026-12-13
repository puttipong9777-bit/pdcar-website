import { rememberVehicleMiss } from "@/lib/vehicle-miss";

export default async function VehicleLayout({
  children,
  params
}: {
  children: React.ReactNode;
  params: Promise<{ identifier: string }>;
}) {
  // The not-found boundary renders with this layout, after the page render that
  // called notFound() has already ended. Record the id here so that boundary
  // can tell a removed car from a random slug.
  rememberVehicleMiss(decodeURIComponent((await params).identifier));
  return children;
}
