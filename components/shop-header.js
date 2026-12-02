import Link from "next/link";
import { Layers3, MapPin } from "lucide-react";

export default function ShopHeader() {
  return (
    <header className="shop-header">
      <div className="shell topbar">
        <Link className="brand" href="/">
          <span className="brand-mark"><Layers3 size={25} strokeWidth={1.65} /></span>
          Indian Ply Center
        </Link>
        <span className="location"><MapPin size={15} /> Bhatpar Rani, UP</span>
      </div>
    </header>
  );
}
