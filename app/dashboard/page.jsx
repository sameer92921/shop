"use client";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import Sidebar from "@/components/Sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DollarSign, FileText, Activity, Loader2, ArrowUpRight, TrendingUp, Users } from "lucide-react";
import Link from "next/link";

export default function Dashboard() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ revenue: 0, count: 0 });
  const [invoices, setInvoices] = useState([]);

  useEffect(() => {
    async function fetchData() {
      const { data } = await supabase.from('invoices').select('*').order('created_at', { ascending: false });
      if (data) {
        const total = data.reduce((acc, curr) => acc + (Number(curr.amount) || 0), 0);
        setStats({ revenue: total, count: data.length });
        setInvoices(data.slice(0, 5));
      }
      setLoading(false);
    }
    fetchData();
  }, []);

  return (
    <div className="min-h-screen bg-slate-50/50 flex font-sans text-slate-900">
      <Sidebar />
      <main className="flex-1 md:ml-64 p-6 md:p-10 pt-24 md:pt-10">

        <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">Dashboard</h1>
            <p className="text-slate-500 text-sm mt-1">Here is what is happening with your business today.</p>
          </div>
          <div className="text-xs font-medium bg-white px-3 py-1.5 rounded-md border border-slate-200 text-slate-500 shadow-sm">
            {new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </div>
        </div>

        {loading ? (
          <div className="flex h-64 items-center justify-center">
            <Loader2 className="animate-spin h-6 w-6 text-indigo-600"/>
          </div>
        ) : (
          <div className="space-y-6">

            {/* STATS ROW */}
            <div className="grid gap-4 md:grid-cols-3">
              <Card className="shadow-sm hover:shadow-md transition-all border-slate-200">
                <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                  <CardTitle className="text-sm font-medium text-slate-500">Total Revenue</CardTitle>
                  <DollarSign className="h-4 w-4 text-indigo-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-slate-900">₹{stats.revenue.toLocaleString('en-IN')}</div>
                  <p className="text-xs text-slate-500 mt-1 flex items-center">
                    <TrendingUp className="w-3 h-3 mr-1 text-green-500" /> +12% from last month
                  </p>
                </CardContent>
              </Card>

              <Card className="shadow-sm hover:shadow-md transition-all border-slate-200">
                <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                  <CardTitle className="text-sm font-medium text-slate-500">Invoices</CardTitle>
                  <FileText className="h-4 w-4 text-indigo-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-slate-900">{stats.count}</div>
                  <p className="text-xs text-slate-500 mt-1">Sent this year</p>
                </CardContent>
              </Card>

              <Card className="shadow-sm hover:shadow-md transition-all border-slate-200">
                <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                  <CardTitle className="text-sm font-medium text-slate-500">Active Clients</CardTitle>
                  <Users className="h-4 w-4 text-indigo-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-slate-900">Active</div>
                  <p className="text-xs text-slate-500 mt-1">System operational</p>
                </CardContent>
              </Card>
            </div>

            {/* TABLE */}
            <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
              <div className="p-5 border-b border-slate-100 flex justify-between items-center">
                <h3 className="font-semibold text-slate-900">Recent Transactions</h3>
                <Link href="/invoices" className="text-xs font-medium text-indigo-600 hover:text-indigo-800 flex items-center">
                    View History <ArrowUpRight className="h-3 w-3 ml-1" />
                </Link>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="text-xs text-slate-500 uppercase bg-slate-50/50">
                    <tr>
                      <th className="px-6 py-3 font-medium">Client</th>
                      <th className="px-6 py-3 font-medium">Invoice #</th>
                      <th className="px-6 py-3 font-medium">Date</th>
                      <th className="px-6 py-3 font-medium text-right">Amount</th>
                      <th className="px-6 py-3 font-medium text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {invoices.length === 0 ? (
                       <tr><td colSpan={5} className="px-6 py-8 text-center text-slate-400">No invoices yet.</td></tr>
                    ) : (
                      invoices.map((inv) => (
                        <tr key={inv.id} className="hover:bg-slate-50 transition-colors">
                          <td className="px-6 py-4 font-medium text-slate-900">{inv.client_name}</td>
                          <td className="px-6 py-4 text-slate-500 font-mono text-xs">{inv.invoice_number}</td>
                          <td className="px-6 py-4 text-slate-500">{new Date(inv.created_at).toLocaleDateString('en-IN', {month:'short', day:'numeric'})}</td>
                          <td className="px-6 py-4 font-medium text-slate-900 text-right">₹{Number(inv.amount).toLocaleString()}</td>
                          <td className="px-6 py-4 text-right">
                            <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-50 text-green-700">
                              Paid
                            </span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
