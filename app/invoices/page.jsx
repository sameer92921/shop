"use client";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import Sidebar from "@/components/Sidebar";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Search, Loader2 } from "lucide-react";

export default function HistoryPage() {
  const [loading, setLoading] = useState(true);
  const [invoices, setInvoices] = useState([]);
  const [search, setSearch] = useState("");

  useEffect(() => {
    async function fetch() { const { data } = await supabase.from('invoices').select('*').order('created_at', { ascending: false }); if (data) setInvoices(data); setLoading(false); }
    fetch();
  }, []);

  const filtered = invoices.filter(i => i.client_name?.toLowerCase().includes(search.toLowerCase()) || i.invoice_number?.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="min-h-screen bg-slate-50 flex font-sans text-slate-900">
      <Sidebar />
      <main className="flex-1 md:ml-64 p-4 md:p-8 pt-20 md:pt-8 transition-all">

        <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-[#020617] tracking-tight">Invoice History</h1>
            <p className="text-slate-500 mt-1 font-medium">Search past transactions.</p>
          </div>
        </div>

        <div className="relative mb-6">
            <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
            <Input
                placeholder="Search Client or Invoice Number..."
                className="pl-10 bg-white border-slate-200 shadow-sm focus-visible:ring-yellow-400 font-medium max-w-md"
                value={search}
                onChange={e=>setSearch(e.target.value)}
            />
        </div>

        <Card className="shadow-lg border border-slate-200 overflow-hidden rounded-lg">
          <CardContent className="p-0">
            <Table>
              <TableHeader className="bg-[#020617]">
                <TableRow className="hover:bg-[#020617]">
                  <TableHead className="font-extrabold text-white pl-6">Invoice ID</TableHead>
                  <TableHead className="font-extrabold text-white">Client</TableHead>
                  <TableHead className="font-extrabold text-white">Date</TableHead>
                  <TableHead className="font-extrabold text-white text-right pr-6">Amount</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow><TableCell colSpan={4} className="text-center h-24"><Loader2 className="animate-spin h-6 w-6 inline text-[#020617]"/></TableCell></TableRow>
                ) : filtered.length === 0 ? (
                  <TableRow><TableCell colSpan={4} className="text-center h-24 text-slate-400 font-medium">No records found.</TableCell></TableRow>
                ) : filtered.map(i => (
                    <TableRow key={i.id} className="hover:bg-slate-50 transition-colors border-b border-slate-100">
                        <TableCell className="font-mono text-xs font-bold text-slate-500 pl-6">{i.invoice_number}</TableCell>
                        <TableCell className="font-bold text-[#020617]">{i.client_name}</TableCell>
                        <TableCell className="text-slate-500 font-medium">{new Date(i.created_at).toLocaleDateString()}</TableCell>
                        <TableCell className="text-right font-extrabold text-[#020617] pr-6">₹{Number(i.amount).toFixed(2)}</TableCell>
                    </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
