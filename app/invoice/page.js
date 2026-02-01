"use client";
import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Plus, Trash2, Printer, ArrowLeft, Home, Eye, Lock, Loader2, Download } from "lucide-react";

/* -------------------------------------------------------------------------- */
/* COOKIE UTILS                                */
/* -------------------------------------------------------------------------- */
const setCookie = (name, value, days) => {
  if (typeof document === "undefined") return;
  const expires = new Date(Date.now() + days * 864e5).toUTCString();
  document.cookie = name + '=' + encodeURIComponent(value) + '; expires=' + expires + '; path=/';
};

const getCookie = (name) => {
  if (typeof document === "undefined") return null;
  return document.cookie.split('; ').reduce((r, v) => {
    const parts = v.split('=');
    return parts[0] === name ? decodeURIComponent(parts[1]) : r;
  }, '');
};

const deleteCookie = (name) => {
  setCookie(name, '', -1);
};

/* -------------------------------------------------------------------------- */
/* HELPER FUNCTIONS                                */
/* -------------------------------------------------------------------------- */
const numToWords = (n) => {
  if (!n || n === 0) return "Zero";
  const a = ["","One","Two","Three","Four","Five","Six","Seven","Eight","Nine","Ten","Eleven","Twelve","Thirteen","Fourteen","Fifteen","Sixteen","Seventeen","Eighteen","Nineteen"];
  const b = ["","","Twenty","Thirty","Forty","Fifty","Sixty","Seventy","Eighty","Ninety"];
  const num = parseInt(n);
  if (num < 20) return a[num];
  if (num < 100) return b[Math.floor(num / 10)] + (num % 10 ? " " + a[num % 10] : "");
  if (num < 1000) return a[Math.floor(num / 100)] + " Hundred" + (num % 100 ? " " + numToWords(num % 100) : "");
  if (num < 100000) return numToWords(Math.floor(num / 1000)) + " Thousand" + (num % 1000 ? " " + numToWords(num % 1000) : "");
  return num.toString();
};

/* -------------------------------------------------------------------------- */
/* MAIN COMPONENT                                 */
/* -------------------------------------------------------------------------- */
export default function InvoiceGenerator() {
  /* --- AUTH STATE --- */
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");

  /* --- INVOICE STATE --- */
  const [gstin, setGstin] = useState("09BIHPA4413K1ZE");
  const [invoiceNumber, setInvoiceNumber] = useState("");
  const [invoiceDate, setInvoiceDate] = useState(new Date().toISOString().split("T")[0]);
  const [clientName, setClientName] = useState("");
  const [clientInfo, setClientInfo] = useState("");
  const [viewMode, setViewMode] = useState("editor");
  const [isPrinting, setIsPrinting] = useState(false);

  const [items, setItems] = useState([
    { id: 1, description: "", quantity: "", unit: "Pcs", price: "" },
  ]);

  /* --- EFFECT: CHECK LOGIN --- */
  useEffect(() => {
    const session = getCookie("ipc_session");
    if (session === "active") {
      setIsAuthenticated(true);
    }
    setIsLoading(false);
  }, []);

  /* --- AUTH HANDLERS --- */
  const handleLogin = (e) => {
    e.preventDefault();
    if (username === "Javed" && password === "Javed@786") {
      setCookie("ipc_session", "active", 30); // 30 Days Cookie
      setIsAuthenticated(true);
      setLoginError("");
    } else {
      setLoginError("Invalid Username or Password");
    }
  };

  const handleLogout = () => {
    deleteCookie("ipc_session");
    setIsAuthenticated(false);
    setUsername("");
    setPassword("");
  };

  /* --- CALCULATIONS --- */
  const totalAmount = items.reduce((sum, i) => sum + Number(i.quantity || 0) * Number(i.price || 0), 0);
  const taxableValue = totalAmount / 1.18;
  const totalTax = totalAmount - taxableValue;
  const cgst = totalTax / 2;
  const sgst = totalTax / 2;

  const amountInWords = totalAmount > 0
    ? numToWords(Math.round(totalAmount)).toUpperCase() + " RUPEES ONLY"
    : "";

  /* --- ITEM HANDLERS --- */
  const addItem = () => setItems([...items, { id: Date.now(), description: "", quantity: "", unit: "Pcs", price: "" }]);
  const removeItem = (id) => setItems(items.filter((i) => i.id !== id));
  const updateItem = (id, field, value) => setItems(items.map((i) => (i.id === id ? { ...i, [field]: value } : i)));

  /* --- PAGINATION (20 ITEMS) --- */
  const ITEMS_PER_PAGE = 20;
  const pages = [];
  for (let i = 0; i < items.length; i += ITEMS_PER_PAGE) {
    pages.push(items.slice(i, i + ITEMS_PER_PAGE));
  }
  if (pages.length === 0) pages.push([]);

  /* --- MOBILE-SAFE PRINT HANDLER --- */
  const handlePrint = () => {
    const printContainer = document.getElementById("print-container");
    if (!printContainer) return;

    setIsPrinting(true);

    const originalParent = printContainer.parentNode;
    const nextSibling = printContainer.nextSibling;

    // 1. Move to body root
    document.body.appendChild(printContainer);

    // 2. Wait for repaint
    setTimeout(() => {
      window.print();

      // 3. Cleanup logic
      setTimeout(() => {
        if (document.body.contains(printContainer)) {
          if (nextSibling) {
            originalParent.insertBefore(printContainer, nextSibling);
          } else {
            originalParent.appendChild(printContainer);
          }
        }
        setIsPrinting(false);
      }, 500);
    }, 500);
  };

  // ---------------------------------------------------------
  // 1. LOADING SCREEN
  // ---------------------------------------------------------
  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <Loader2 className="h-10 w-10 animate-spin text-indigo-900" />
      </div>
    );
  }

  // ---------------------------------------------------------
  // 2. LOGIN SCREEN
  // ---------------------------------------------------------
  if (!isAuthenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 p-4">
        <div className="w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
          <div className="bg-indigo-900 p-8 text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-white/10 backdrop-blur-sm">
              <Lock className="h-8 w-8 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-white">Staff Login</h1>
            <p className="mt-2 text-sm text-indigo-200">Indian Ply Center Billing System</p>
          </div>
          <div className="p-8">
            <form onSubmit={handleLogin} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="username">Username</Label>
                <Input
                  id="username"
                  placeholder="Enter username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="h-11"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="Enter password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="h-11"
                />
              </div>
              {loginError && <div className="rounded-lg bg-red-50 p-3 text-center text-sm font-medium text-red-600">{loginError}</div>}
              <Button type="submit" className="h-11 w-full bg-indigo-900 text-lg font-bold text-white hover:bg-indigo-800">Access System</Button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  // ---------------------------------------------------------
  // 3. INVOICE GENERATOR
  // ---------------------------------------------------------
  return (
    <div className="flex min-h-screen flex-col bg-slate-100 font-sans text-slate-900">

      {/* ---- GLOBAL STYLES (Print Fixes) ---- */}
      <style jsx global>{`
        @import url('https://fonts.googleapis.com/css2?family=Tiro+Devanagari+Hindi&family=Noto+Serif+Devanagari:wght@700&display=swap');

        @media print {
          /* 1. Page & Body Reset */
          html, body {
            margin: 0 !important;
            padding: 0 !important;
            background: white !important;
            width: 100% !important;
            height: auto !important;
            overflow: visible !important;
            display: block !important;
          }

          /* 2. Hide UI */
          body > *:not(#print-container) { display: none !important; }

          /* 3. Fluid Container (Static position for flow) */
          #print-container {
            display: block !important;
            visibility: visible !important;
            position: static !important;
            width: 100% !important;
            margin: 0 !important;
            padding: 0 !important;
          }

          /* 4. Page Sizing (Responsive width, centered) */
          .a4-page {
            width: 100% !important;
            max-width: 210mm !important;
            min-height: 297mm;
            margin: 0 auto !important;
            padding: 5mm !important;
            break-after: page;
            page-break-after: always;
            position: relative;
            background: white;
            box-sizing: border-box;
            border: none !important;
          }

          .a4-page:last-child {
            page-break-after: auto;
            break-after: auto;
          }

          /* 5. Colors */
          * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; color: black !important; }
        }
      `}</style>

      {/* --- HEADER --- */}
      <header className="sticky top-0 z-50 flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 print:hidden">
        <div className="flex items-center gap-3">
          <Link href="/">
            <Button variant="ghost" size="icon"><ArrowLeft className="h-5 w-5" /></Button>
          </Link>
          <h1 className="text-lg font-bold text-slate-800">Bill Generator</h1>
        </div>
        <div className="flex gap-2">
          <Button variant="ghost" size="sm" onClick={handleLogout} className="text-red-600 hover:bg-red-50 hover:text-red-700">Logout</Button>
          <Button variant="outline" size="sm" className="gap-2 md:hidden" onClick={() => setViewMode(viewMode === "editor" ? "preview" : "editor")}>
            <Eye className="h-4 w-4" /> {viewMode === "editor" ? "Preview" : "Edit"}
          </Button>
        </div>
      </header>

      <div className="relative flex h-[calc(100vh-64px)] flex-col overflow-hidden lg:flex-row">

        {/* --- EDITOR (Left) --- */}
        <aside className={`absolute z-20 flex h-full w-full flex-col border-r border-slate-200 bg-white shadow-xl transition-transform duration-300 lg:relative lg:w-112 lg:translate-x-0 ${viewMode === "preview" ? "-translate-x-full" : "translate-x-0"}`}>
          <div className="flex-1 space-y-6 overflow-y-auto p-6 pb-24">
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2"><Label className="text-xs font-bold uppercase text-slate-500">Shop GSTIN</Label><Input value={gstin} onChange={(e) => setGstin(e.target.value)} className="font-mono bg-slate-50" /></div>
              <div><Label className="text-xs font-bold uppercase text-slate-500">Date</Label><Input type="date" value={invoiceDate} onChange={(e) => setInvoiceDate(e.target.value)} className="bg-slate-50" /></div>
              <div><Label className="text-xs font-bold uppercase text-slate-500">Invoice No</Label><Input value={invoiceNumber} onChange={(e) => setInvoiceNumber(e.target.value)} className="font-mono bg-slate-50" placeholder="e.g. 101" /></div>
            </div>
            <div className="space-y-4 border-t pt-4">
              <div><Label className="text-xs font-bold uppercase text-slate-500">Customer Name</Label><Input value={clientName} onChange={(e) => setClientName(e.target.value)} placeholder="Enter Name" /></div>
              <div><Label className="text-xs font-bold uppercase text-slate-500">Address / Mobile</Label><Textarea value={clientInfo} onChange={(e) => setClientInfo(e.target.value)} placeholder="Enter Address..." className="min-h-16" /></div>
            </div>
            <div className="space-y-3 border-t pt-4">
              <Label className="text-xs font-bold uppercase text-slate-500">Items ({items.length})</Label>
              {items.map((item, idx) => (
                <div key={item.id} className="relative rounded-lg border border-slate-200 bg-slate-50 p-3">
                  <div className="absolute right-2 top-2">
                    <Button variant="ghost" size="icon" className="h-6 w-6 text-slate-400 hover:text-red-600" onClick={() => removeItem(item.id)}>
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                  <Input className="mb-2 h-8 bg-white text-sm" placeholder="Description" value={item.description} onChange={(e) => updateItem(item.id, "description", e.target.value)} />
                  <div className="flex gap-2">
                    <div className="w-1/3"><Input placeholder="Qty" className="h-8 bg-white text-center text-sm" type="number" value={item.quantity} onChange={(e) => updateItem(item.id, "quantity", e.target.value)} /></div>
                    <div className="w-1/3"><Input placeholder="Unit" className="h-8 bg-white text-center text-sm" value={item.unit} onChange={(e) => updateItem(item.id, "unit", e.target.value)} /></div>
                    <div className="w-1/3"><Input placeholder="Rate" className="h-8 bg-white text-sm" type="number" value={item.price} onChange={(e) => updateItem(item.id, "price", e.target.value)} /></div>
                  </div>
                </div>
              ))}
              <Button variant="outline" className="w-full border-dashed border-slate-300 py-4" onClick={addItem}><Plus className="mr-2 h-4 w-4" /> Add Item</Button>
            </div>
          </div>
          <div className="sticky bottom-0 z-10 border-t bg-white p-4 shadow-inner">
            <Button className="h-12 w-full bg-indigo-900 text-lg font-bold text-white hover:bg-indigo-800" onClick={handlePrint} disabled={isPrinting}>
              {isPrinting ? <span className="flex items-center"><Printer className="mr-2 h-5 w-5 animate-pulse" /> Preparing PDF...</span> : <span className="flex items-center"><Printer className="h-5 w-5 mr-2" /> Save PDF / Print</span>}
            </Button>
          </div>
        </aside>

        {/* --- PREVIEW AREA (Right) --- */}
        <main className="flex-1 bg-slate-200/50 p-4 md:p-8 flex justify-center items-start overflow-auto">
          <div className="origin-top transform transition-transform duration-200 scale-[0.45] sm:scale-[0.6] md:scale-[0.8] lg:scale-100">

            <div id="print-container">

              {pages.map((pageItems, pageIndex) => {
                const isLastPage = pageIndex === pages.length - 1;
                const emptyRows = Math.max(0, ITEMS_PER_PAGE - pageItems.length);

                return (
                  <div key={pageIndex} className="a4-page mb-8 flex flex-col justify-between border border-slate-300 bg-white p-[8mm] font-sans text-black shadow-2xl print:mb-0 print:border-none print:shadow-none">

                    {/* 1. HEADER */}
                    <div className="flex-none">
                      <div className="flex justify-between items-center pb-2 border-b-2 border-black">
                        <div className="font-bold text-sm">GSTIN: {gstin}</div>
                        <div className="font-bold text-sm">MOB: 9565246252</div>
                      </div>
                      <div className="text-center py-2 border-b-2 border-black bg-yellow-50/30 print:bg-transparent">
                        <h1 className="text-5xl font-extrabold tracking-wide text-indigo-950 print:text-black mb-1" style={{fontFamily: '"Tiro Devanagari Hindi", serif'}}>इंडियन प्लाई सेन्टर</h1>
                        <h2 className="text-2xl font-bold mb-1" style={{fontFamily: '"Tiro Devanagari Hindi", serif'}}>ग्लास एवं एल्युमिनियम</h2>
                        <p className="text-xs font-bold text-gray-700">पता: निकट सोहनपार ढाला, रतसिया रोड, भाटपार रानी (देवरिया)</p>
                      </div>
                      <div className="flex justify-between items-center py-1 border-b-2 border-black bg-slate-50 print:bg-transparent">
                        <div className="w-1/3"></div>
                        <div className="w-1/3 text-center font-extrabold text-lg uppercase tracking-widest underline decoration-2 underline-offset-4 font-serif">TAX INVOICE</div>
                        <div className="w-1/3 text-right text-[10px] font-bold">
                          {isLastPage ? "ORIGINAL FOR RECIPIENT" : `PAGE ${pageIndex + 1} OF ${pages.length}`}
                        </div>
                      </div>
                      <div className="flex border-b-2 border-black text-sm">
                        <div className="w-1/2 py-1 font-bold border-r-2 border-black flex items-center">NO: <span className="font-mono text-base ml-2">{invoiceNumber}</span></div>
                        <div className="w-1/2 py-1 font-bold text-right flex items-center justify-end">DATE: <span className="font-mono text-base ml-2">{invoiceDate}</span></div>
                      </div>
                      <div className="py-1 border-b-2 border-black text-sm font-bold min-h-8 flex items-end">
                        <span className="w-10 shrink-0 mb-0.5">M/s:</span><div className="flex-1 uppercase border-b border-dotted border-black mx-1 mb-0.5 pl-2">{clientName}</div>
                      </div>
                      <div className="py-1 border-b-2 border-black text-sm font-bold min-h-8 flex items-end">
                        <span className="w-16 shrink-0 mb-0.5">Address:</span><div className="flex-1 uppercase border-b border-dotted border-black mx-1 mb-0.5 pl-2 text-xs">{clientInfo}</div>
                      </div>
                    </div>

                    {/* 2. TABLE */}
                    <div className="grow flex flex-col relative border-b-2 border-black">
                      <table className="w-full text-xs border-collapse table-fixed">
                        <thead>
                          <tr className="border-b-2 border-black bg-slate-100 print:bg-transparent h-7">
                            <th className="border-r-2 border-black w-10">Sr.</th>
                            <th className="border-r-2 border-black text-left px-2">Description</th>
                            <th className="border-r-2 border-black w-14">Qty</th>
                            <th className="border-r-2 border-black w-20">Rate</th>
                            <th className="w-24 text-center">Amount</th>
                          </tr>
                        </thead>
                        <tbody>
                          {pageItems.map((item, i) => {
                            const globalIndex = (pageIndex * ITEMS_PER_PAGE) + i;
                            const rowTotal = (Number(item?.quantity) || 0) * (Number(item?.price) || 0);
                            return (
                              <tr key={i} className="border-b border-dotted border-black/30 h-5">
                                <td className="border-r-2 border-black text-center font-bold">{globalIndex + 1}</td>
                                <td className="border-r-2 border-black px-2 font-medium uppercase truncate">{item.description}</td>
                                <td className="border-r-2 border-black text-center font-bold">{item.quantity} {item.unit}</td>
                                <td className="border-r-2 border-black text-center font-bold">{item.price}</td>
                                <td className="text-right px-2 font-bold">{rowTotal > 0 ? rowTotal.toFixed(2) : ""}</td>
                              </tr>
                            );
                          })}
                          {/* Fillers */}
                          {Array.from({ length: emptyRows }).map((_, i) => (
                            <tr key={`empty-${i}`} className="border-r-2 border-l-0 border-black h-5">
                              <td className="border-r-2 border-black"></td><td className="border-r-2 border-black"></td>
                              <td className="border-r-2 border-black"></td><td className="border-r-2 border-black"></td><td></td>
                            </tr>
                          ))}
                        </tbody>
                      </table>

                      {isLastPage ? (
                        <div className="border-t-2 border-black flex items-center h-8 mt-auto">
                          <div className="flex-1 text-right pr-3 font-bold text-sm">TOTAL</div>
                          <div className="w-24 border-l-2 border-black text-right px-2 font-bold text-sm bg-gray-100 print:bg-transparent">
                            {Math.round(totalAmount).toLocaleString('en-IN')}
                          </div>
                        </div>
                      ) : (
                        <div className="border-t-2 border-black flex items-center h-8 mt-auto">
                          <div className="flex-1 text-right pr-3 font-bold text-xs italic">...Continued on next page</div>
                        </div>
                      )}
                    </div>

                    {/* 3. FOOTER */}
                    {isLastPage ? (
                      <div className="flex-none pt-1">
                        <div className="border-b-2 border-black py-1 text-xs font-bold">Words: <span className="uppercase italic ml-1">{amountInWords}</span></div>
                        <div className="flex border-b-2 border-black h-20">
                          <div className="w-[60%] border-r-2 border-black pr-2 text-[9px] flex flex-col justify-center leading-snug">
                            <div className="font-bold underline mb-0.5">Bank Details:</div>
                            <div className="grid grid-cols-[50px_1fr]"><span className="font-semibold">Bank:</span> HDFC Bank</div>
                            <div className="grid grid-cols-[50px_1fr]"><span className="font-semibold">Branch:</span> Bhatpar Rani</div>
                            <div className="grid grid-cols-[50px_1fr]"><span className="font-semibold">A/C No:</span> 50200060495532</div>
                            <div className="grid grid-cols-[50px_1fr]"><span className="font-semibold">IFSC:</span> HDFC0007638</div>
                          </div>
                          <div className="w-[40%] text-[9px] flex flex-col justify-between">
                            <div className="flex justify-between border-b border-black px-2 py-0.5"><span className="font-semibold">Taxable</span><span>{taxableValue > 0 ? taxableValue.toFixed(2) : '0.00'}</span></div>
                            <div className="flex justify-between border-b border-black px-2 py-0.5"><span className="font-semibold">CGST 9%</span><span>{cgst > 0 ? cgst.toFixed(2) : '0.00'}</span></div>
                            <div className="flex justify-between border-b border-black px-2 py-0.5"><span className="font-semibold">SGST 9%</span><span>{sgst > 0 ? sgst.toFixed(2) : '0.00'}</span></div>
                            <div className="flex justify-between px-2 py-0.5 font-bold bg-slate-100 print:bg-transparent"><span>G. Total</span><span>₹ {totalAmount.toFixed(2)}</span></div>
                          </div>
                        </div>
                        <div className="pt-1 flex flex-col justify-between h-20">
                          <div className="text-[10px] font-bold leading-tight"><p style={{fontFamily: '"Tiro Devanagari Hindi", serif'}}>नोट: दरवाजा, प्लाई बोर्ड, सनमाईका, शीशा, एल्युमिनियम, किचन बास्केट, लॉक, कब्ज़ा, सिटकिनी, मुठिया, स्क्रू, पर्दा पाईप इत्यादि मिलता है।</p></div>
                          <div className="flex justify-between items-end pb-0">
                            <div className="font-bold text-[10px] border-t border-black px-4 pt-0.5">Customer Signature</div>
                            <div className="text-center"><div className="text-[8px] font-bold mb-4">For, INDIAN PLY CENTER</div><div className="font-bold text-[10px] border-t border-black px-4 pt-0.5">Authorized Signatory</div></div>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="flex-none h-32 flex items-end justify-center">
                        <span className="text-xs font-bold text-gray-400">Page {pageIndex + 1}</span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
