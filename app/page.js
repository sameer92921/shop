import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Layers3, PanelsTopLeft, Grid2X2, KeyRound, ReceiptText, Phone } from "lucide-react";
import ShopHeader from "@/components/shop-header";

const materials = [
  { name: "Plywood & board", detail: "Century / Greenply", icon: Layers3 },
  { name: "Mica & laminates", detail: "0.8 mm & 1.0 mm sheets", icon: PanelsTopLeft },
  { name: "Aluminium sections", detail: "Windows & doors", icon: Grid2X2 },
  { name: "Hardware & locks", detail: "Godrej / Harrison", icon: KeyRound },
];

export default function Home() {
  return (
    <div className="storefront">
      <ShopHeader />
      <main className="shell">
        <section className="store-hero">
          <div className="hero-copy">
            <p className="eyebrow"><span /> Plywood &amp; hardware</p>
            <h1>Indian Ply<br /><em>Center</em></h1>
            <p className="hero-hindi" lang="hi">इंडियन प्लाई सेन्टर</p>
            <p className="intro">Plywood, laminates, glass and hardware on Ratashiya Road, Bhatpar Rani.</p>
            <Link href="/invoice" className="action generate"><ReceiptText size={19} />Generate Bill<ArrowUpRight size={18} /></Link>
          </div>
          <figure className="material-photo">
            <Image src="/plywood.webp" alt="Stacked veneer boards with their plywood layers exposed" fill priority sizes="(max-width: 680px) 90vw, 53vw" />
          </figure>
        </section>
        <section className="materials">
          <h2>Our materials</h2>
          <ul>{materials.map(({ name, detail, icon: Icon }) => (
            <li key={name}><Icon size={23} strokeWidth={1.55} /><div><h3>{name}</h3><p>{detail}</p></div></li>
          ))}</ul>
        </section>
      </main>
      <footer className="store-footer">
        <div className="shell footer-content">
          <div><strong>Visit the shop</strong><p>Near Sohanpar Dhala, Ratashiya Road<br />Bhatpar Rani, Deoria, Uttar Pradesh</p></div>
          <a href="tel:+919565246252"><Phone size={16} />95652 46252</a>
        </div>
      </footer>
    </div>
  );
}
