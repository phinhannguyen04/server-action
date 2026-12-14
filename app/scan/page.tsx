import type { Metadata } from "next";
import { Shell } from "../_shoe/shell";
import { Station } from "./station";

export const metadata: Metadata = { title: "Quét tem giày" };

export default function ScanPage() {
  return (
    <Shell title="Quét tem giày" link={{ href: "/labels", label: "Tạo tem QR" }}>
      <Station />
    </Shell>
  );
}
