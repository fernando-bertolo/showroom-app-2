"use client";

import * as React from "react";

import { sendEvent } from "@/lib/tracking";

/** Conta uma visualização da ficha do veículo ao montar. */
export function VehicleViewTracker({ publicId }: { publicId: string }) {
  React.useEffect(() => {
    sendEvent("VEHICLE_VIEW", { vehiclePublicId: publicId });
  }, [publicId]);
  return null;
}
