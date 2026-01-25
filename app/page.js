import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Hammer, ShieldCheck, ChevronRight, Package, Layers, MapPin, Phone, Clock, ArrowRight
} from "lucide-react";

export default function PublicHomepage() {
  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 scroll-smooth selection:bg-indigo-100 selection:text-indigo-900">

      {/* NAVBAR */}
      <nav className="fixed w-full z-50 top-0 border-b border-white/20 bg-white/80 backdrop-blur-xl shadow-sm">
        <div className="max-w-7xl mx-auto px-4 md:px-6 h-20 flex items-center justify-between">

          <Link href="/" className="flex items-center gap-3 hover:opacity-90 transition-opacity group">
             <div className="bg-gradient-to-br from-indigo-600 to-violet-700 rounded-xl p-2.5 shadow-lg shadow-indigo-600/20 group-hover:scale-105 transition-transform">
                <Hammer className="h-5 w-5 text-white" />
             </div>
             <div className="flex flex-col">
               <span className="text-lg font-extrabold tracking-tight text-slate-900 leading-none">INDIAN PLY CENTER</span>
               <span className="text-[10px] text-indigo-600 tracking-widest uppercase font-bold mt-0.5">Bhatpar Rani, UP</span>
             </div>
          </Link>

          <div className="flex items-center gap-3">
            <Link href="/invoice">
                <Button variant="ghost" className="font-bold text-indigo-600 hover:bg-indigo-50">
                    Open Billing Tool
                </Button>
            </Link>
            <a href="tel:09565246252">
                <Button className="bg-slate-900 text-white hover:bg-slate-800 rounded-full px-5 font-bold shadow-md active:scale-95 transition-transform">
                    Call Now
                </Button>
            </a>
          </div>
        </div>
      </nav>

      {/* HERO SECTION */}
      <section className="relative pt-36 pb-20 md:pt-52 md:pb-32 px-6 overflow-hidden bg-white">
        <div className="absolute inset-0 opacity-30 bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:20px_20px]"></div>

        <div className="max-w-5xl mx-auto relative z-10 text-center">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-700 text-sm font-bold mb-8 shadow-sm">
              <ShieldCheck className="w-4 h-4" />
              Verified Supplier
            </div>

            <h1 className="text-5xl md:text-8xl font-extrabold text-slate-900 mb-8 tracking-tighter leading-[1.1]">
                Quality Material for <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-br from-indigo-600 via-blue-600 to-violet-600 drop-shadow-sm">
                    Stronger Homes.
                </span>
            </h1>

            <p className="text-slate-500 text-xl md:text-2xl max-w-2xl mx-auto mb-12 leading-relaxed font-medium">
                Bhatpar Rani's trusted destination for Waterproof Plywood, Designer Mica, Aluminum Sections, and Hardware.
            </p>

            <div className="flex flex-col sm:flex-row justify-center gap-5">
                <Link href="/invoice">
                    <Button size="lg" className="bg-indigo-600 hover:bg-indigo-700 text-white h-16 px-10 text-lg rounded-full shadow-xl shadow-indigo-600/30 w-full sm:w-auto font-bold transition-transform hover:scale-105">
                        <FileText className="mr-2 h-5 w-5" /> Generate Bill
                    </Button>
                </Link>
                <a href="#contact">
                    <Button size="lg" variant="outline" className="border-2 border-slate-200 text-slate-700 hover:border-indigo-600 hover:text-indigo-600 bg-transparent h-16 px-10 text-lg rounded-full w-full sm:w-auto font-bold transition-all">
                        Contact Us <ArrowRight className="ml-2 h-5 w-5" />
                    </Button>
                </a>
            </div>
        </div>
      </section>

      {/* PRODUCTS GRID */}
      <section className="py-24 bg-slate-50">
        <div className="max-w-7xl mx-auto px-6">
            <div className="grid md:grid-cols-4 gap-6">
                {[
                    { title: "Plywood & Board", brand: "Century / Greenply", icon: Package },
                    { title: "Mica & Laminates", brand: "0.8mm - 1.0mm", icon: Layers },
                    { title: "Aluminum Section", brand: "Windows & Doors", icon: Hammer },
                    { title: "Hardware & Locks", brand: "Godrej / Harrison", icon: ShieldCheck }
                ].map((item, i) => (
                    <div key={i} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
                        <div className="w-12 h-12 rounded-xl bg-indigo-50 flex items-center justify-center shrink-0 text-indigo-600">
                            <item.icon className="h-6 w-6" />
                        </div>
                        <div>
                            <h3 className="font-bold text-slate-900 text-lg">{item.title}</h3>
                            <p className="text-slate-500 text-sm">{item.brand}</p>
                        </div>
                    </div>
                ))}
            </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer id="contact" className="bg-slate-950 text-slate-400 py-12 px-6">
         <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="text-center md:text-left">
                <h3 className="text-white font-bold text-lg">Indian Ply Center</h3>
                <p className="text-sm mt-1 opacity-70">Near Sohanpar Dhala, Ratashiya Road, Bhatpar Rani</p>
            </div>
            <div className="text-sm">© {new Date().getFullYear()} All rights reserved.</div>
         </div>
      </footer>
    </div>
  );
}

// Icon Helper (since FileText is used in Button but imported from lucide-react)
import { FileText } from "lucide-react";
