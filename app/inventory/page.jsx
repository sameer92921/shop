"use client";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import Sidebar from "@/components/Sidebar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Plus, Search, Trash2, Loader2, Save, Package } from "lucide-react";

export default function InventoryPage() {
  const [loading, setLoading] = useState(true);
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [isAdding, setIsAdding] = useState(false);
  const [newProduct, setNewProduct] = useState({ name: "", category: "", price: "", stock: "" });

  async function fetchProducts() {
    setLoading(true);
    const { data } = await supabase.from('products').select('*').order('name');
    if (data) setProducts(data);
    setLoading(false);
  }
  useEffect(() => { fetchProducts(); }, []);

  async function handleAddProduct() {
    if (!newProduct.name || !newProduct.price) return alert("Name/Price required");
    const { error } = await supabase.from('products').insert({
      name: newProduct.name, category: newProduct.category, price: Number(newProduct.price), stock: Number(newProduct.stock) || 0
    });
    if (!error) { setIsAdding(false); setNewProduct({ name:"", category:"", price:"", stock:"" }); fetchProducts(); }
  }

  async function handleDelete(id) {
    if (!confirm("Delete this product?")) return;
    const { error } = await supabase.from('products').delete().eq('id', id);
    if (!error) fetchProducts();
  }

  const filtered = products.filter(p => p.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="min-h-screen bg-slate-50 flex font-sans text-slate-900">
      <Sidebar />
      <main className="flex-1 md:ml-64 p-4 md:p-8 pt-20 md:pt-8 transition-all">

        {/* HEADER */}
        <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-[#020617] tracking-tight">Inventory</h1>
            <p className="text-slate-500 mt-1 font-medium">Manage stock levels and pricing.</p>
          </div>
          <Button onClick={() => setIsAdding(!isAdding)} className={`${isAdding ? "bg-slate-200 text-slate-800 hover:bg-slate-300" : "bg-yellow-400 hover:bg-yellow-500 text-[#020617]"} font-bold transition-colors shadow-sm`}>
            {isAdding ? "Cancel" : <><Plus className="mr-2 h-4 w-4"/> Add New Product</>}
          </Button>
        </div>

        {/* ADD FORM */}
        {isAdding && (
          <div className="mb-8 animate-in fade-in slide-in-from-top-4 duration-300">
            <Card className="border-yellow-400 bg-yellow-50/50 shadow-sm border-l-4">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-bold uppercase tracking-wider text-[#020617] flex items-center gap-2">
                  <Package className="h-4 w-4" /> New Item Details
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-5 gap-4 items-end">
                  <div className="md:col-span-2 space-y-1.5">
                    <Label className="text-xs font-bold text-slate-600 uppercase">Product Name</Label>
                    <Input value={newProduct.name} onChange={e=>setNewProduct({...newProduct, name:e.target.value})} className="bg-white border-slate-300 focus-visible:ring-yellow-400 text-[#020617] font-medium" placeholder="e.g. 19mm Century Ply"/>
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-bold text-slate-600 uppercase">Category</Label>
                    <Input value={newProduct.category} onChange={e=>setNewProduct({...newProduct, category:e.target.value})} className="bg-white border-slate-300 focus-visible:ring-yellow-400" placeholder="e.g. Laminate"/>
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-bold text-slate-600 uppercase">Price (₹)</Label>
                    <Input type="number" value={newProduct.price} onChange={e=>setNewProduct({...newProduct, price:e.target.value})} className="bg-white border-slate-300 focus-visible:ring-yellow-400" placeholder="0.00"/>
                  </div>
                  <div className="space-y-1.5">
                     <Label className="text-xs font-bold text-slate-600 uppercase">Stock Qty</Label>
                     <div className="flex gap-2">
                       <Input type="number" value={newProduct.stock} onChange={e=>setNewProduct({...newProduct, stock:e.target.value})} className="bg-white border-slate-300 focus-visible:ring-yellow-400" placeholder="0"/>
                       <Button onClick={handleAddProduct} className="bg-[#020617] text-white hover:bg-blue-900 font-bold"><Save className="h-4 w-4"/></Button>
                     </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* SEARCH & TABLE */}
        <div className="relative mb-6">
            <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
            <Input
                placeholder="Search products..."
                className="pl-10 bg-white border-slate-200 shadow-sm focus-visible:ring-yellow-400 max-w-md font-medium"
                value={search}
                onChange={e=>setSearch(e.target.value)}
            />
        </div>

        <Card className="shadow-lg border border-slate-200 overflow-hidden rounded-lg">
          <CardContent className="p-0">
            <Table>
              {/* THEME: Dark Navy Header */}
              <TableHeader className="bg-[#020617]">
                <TableRow className="hover:bg-[#020617]">
                  <TableHead className="font-extrabold text-white">Product Name</TableHead>
                  <TableHead className="font-extrabold text-white">Category</TableHead>
                  <TableHead className="font-extrabold text-white text-right">Price</TableHead>
                  <TableHead className="font-extrabold text-white text-center">Stock Status</TableHead>
                  <TableHead className="font-extrabold text-white text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow><TableCell colSpan={5} className="text-center h-32"><Loader2 className="animate-spin h-6 w-6 inline text-[#020617]"/></TableCell></TableRow>
                ) : filtered.length === 0 ? (
                  <TableRow><TableCell colSpan={5} className="text-center h-32 text-slate-400 font-medium">No products found.</TableCell></TableRow>
                ) : filtered.map(p => (
                    <TableRow key={p.id} className="hover:bg-slate-50 transition-colors border-b border-slate-100">
                        <TableCell className="font-bold text-[#020617]">{p.name}</TableCell>
                        <TableCell>
                            <span className="inline-flex items-center px-2 py-1 rounded text-xs font-bold bg-slate-100 text-slate-600 border border-slate-200">
                                {p.category || 'General'}
                            </span>
                        </TableCell>
                        <TableCell className="text-right font-bold text-[#020617]">₹{p.price}</TableCell>
                        <TableCell className="text-center">
                            {p.stock > 10 ? (
                                <span className="inline-flex items-center px-2.5 py-0.5 rounded text-xs font-bold bg-green-100 text-green-800 border border-green-200">
                                    In Stock ({p.stock})
                                </span>
                            ) : p.stock > 0 ? (
                                <span className="inline-flex items-center px-2.5 py-0.5 rounded text-xs font-bold bg-yellow-100 text-yellow-800 border border-yellow-200">
                                    Low Stock ({p.stock})
                                </span>
                            ) : (
                                <span className="inline-flex items-center px-2.5 py-0.5 rounded text-xs font-bold bg-red-100 text-red-800 border border-red-200">
                                    Out of Stock
                                </span>
                            )}
                        </TableCell>
                        <TableCell className="text-right">
                            <Button variant="ghost" size="icon" onClick={()=>handleDelete(p.id)} className="h-8 w-8 text-slate-400 hover:text-red-600 hover:bg-red-50">
                                <Trash2 className="h-4 w-4"/>
                            </Button>
                        </TableCell>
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
