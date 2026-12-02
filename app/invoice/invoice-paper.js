import { amountInWords, linePaise, money } from "./amounts";

const ROWS_PER_PAGE = 20;

// Keep the original 20-row grid and reserve another row when printed cells wrap.
function paginate(items) {
  const pages = [];
  let page;
  for (const [index, item] of items.entries()) {
    const rows = Math.max(
      Math.ceil(item.description.length / 46),
      Math.ceil((item.quantity.length + 1 + item.unit.length) / 8),
      Math.ceil(money(linePaise(item)).length / 11),
    );
    if (!page || page.used + rows > ROWS_PER_PAGE) {
      page = { start: index, used: 0, items: [] };
      pages.push(page);
    }
    page.items.push(item);
    page.used += rows;
  }
  return pages;
}

export default function InvoicePaper({ details, items, totals }) {
  const { gstin, invoiceNumber, invoiceDate, clientName, clientInfo } = details;
  const { total, taxable, cgst, sgst } = totals;
  const pages = paginate(items);

  return (
    <div id="print-container">
      {pages.map((page, pageIndex) => {
        const isLastPage = pageIndex === pages.length - 1;
        const emptyRows = ROWS_PER_PAGE - page.used;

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
                  {page.items.map((item, i) => {
                    const globalIndex = page.start + i;
                    const rowTotal = linePaise(item);
                    return (
                      <tr key={item.id} className="border-b border-dotted border-black/30 h-5">
                        <td className="border-r-2 border-black text-center font-bold">{globalIndex + 1}</td>
                        <td className="border-r-2 border-black px-2 font-medium uppercase break-words">{item.description}</td>
                        <td className="border-r-2 border-black text-center font-bold">{item.quantity} {item.unit}</td>
                        <td className="border-r-2 border-black text-center font-bold">{item.price}</td>
                        <td className="text-right px-2 font-bold">{money(rowTotal)}</td>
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
                    {money(total)}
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
                <div className="border-b-2 border-black py-1 text-xs font-bold">Words: <span className="uppercase italic ml-1">{amountInWords(total)}</span></div>
                <div className="flex border-b-2 border-black h-20">
                  <div className="w-[60%] border-r-2 border-black pr-2 text-[9px] flex flex-col justify-center leading-snug">
                    <div className="font-bold underline mb-0.5">Bank Details:</div>
                    <div className="grid grid-cols-[50px_1fr]"><span className="font-semibold">Bank:</span> HDFC Bank</div>
                    <div className="grid grid-cols-[50px_1fr]"><span className="font-semibold">Branch:</span> Bhatpar Rani</div>
                    <div className="grid grid-cols-[50px_1fr]"><span className="font-semibold">A/C No:</span> 50200060495532</div>
                    <div className="grid grid-cols-[50px_1fr]"><span className="font-semibold">IFSC:</span> HDFC0007638</div>
                  </div>
                  <div className="w-[40%] text-[9px] flex flex-col justify-between">
                    <div className="flex justify-between border-b border-black px-2 py-0.5"><span className="font-semibold">Taxable</span><span>{money(taxable)}</span></div>
                    <div className="flex justify-between border-b border-black px-2 py-0.5"><span className="font-semibold">CGST 9%</span><span>{money(cgst)}</span></div>
                    <div className="flex justify-between border-b border-black px-2 py-0.5"><span className="font-semibold">SGST 9%</span><span>{money(sgst)}</span></div>
                    <div className="flex justify-between px-2 py-0.5 font-bold bg-slate-100 print:bg-transparent"><span>G. Total</span><span>₹ {money(total)}</span></div>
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
  );
}
