"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";
import { LayoutDashboard, FileText, LogOut, Package, Menu, History, Layers } from "lucide-react";
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { useState } from "react";

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  };

  const menuItems = [
    { name: "Overview", icon: LayoutDashboard, href: "/dashboard" },
    { name: "Create Invoice", icon: FileText, href: "/invoice" },
    { name: "History", icon: History, href: "/invoices" },
    { name: "Inventory", icon: Package, href: "/inventory" },
  ];

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-slate-900 text-slate-300 font-sans border-r border-slate-800">
      <div className="p-6">
        <Link href="/dashboard" className="flex items-center gap-2 mb-6" onClick={() => setOpen(false)}>
            <div className="bg-indigo-600 p-2 rounded-lg">
                <Layers className="h-5 w-5 text-white" />
            </div>
            <div>
                <h2 className="text-lg font-bold text-white tracking-tight leading-none">PlyCenter</h2>
                <p className="text-[10px] text-slate-500 font-medium uppercase tracking-wider mt-1">Admin Console</p>
            </div>
        </Link>
      </div>

      <nav className="flex-1 px-4 space-y-1">
        {menuItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link key={item.name} href={item.href} onClick={() => setOpen(false)}>
              <div className={`flex items-center gap-3 px-3 py-2.5 rounded-md transition-all duration-200 text-sm font-medium ${
                isActive
                  ? "bg-indigo-600 text-white shadow-md shadow-indigo-900/20"
                  : "text-slate-400 hover:bg-slate-800 hover:text-white"
              }`}>
                <item.icon className={`w-4 h-4 ${isActive ? "text-white" : "text-slate-500"}`} />
                <span>{item.name}</span>
              </div>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-slate-800">
        <button onClick={handleLogout} className="w-full flex items-center gap-3 px-3 py-2 text-sm font-medium text-slate-400 hover:text-red-400 transition-colors">
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden md:flex w-64 flex-col h-screen fixed left-0 top-0 z-50">
        <SidebarContent />
      </aside>

      <div className="md:hidden fixed top-0 left-0 right-0 h-16 bg-white z-50 flex items-center px-4 border-b border-slate-200 shadow-sm">
        <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="text-slate-600">
                    <Menu className="h-5 w-5" />
                </Button>
            </SheetTrigger>
            <SheetContent side="left" className="p-0 w-72 border-r-slate-800">
                <SheetTitle className="sr-only">Menu</SheetTitle>
                <SidebarContent />
            </SheetContent>
        </Sheet>
        <span className="ml-4 font-bold text-slate-900 text-lg">PlyCenter</span>
      </div>
    </>
  );
}
