"use client";
import { useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Hammer, Loader2, AlertCircle, CheckCircle } from "lucide-react";

export default function AuthPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true); setError(null); setSuccessMsg(null);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) { setError(error.message); setLoading(false); }
    else { router.push("/dashboard"); }
  };

  const handleSignUp = async (e) => {
    e.preventDefault();
    setLoading(true); setError(null); setSuccessMsg(null);
    const { error } = await supabase.auth.signUp({ email, password });
    if (error) { setError(error.message); setLoading(false); }
    else { setSuccessMsg("Account created!"); setLoading(false); }
  };

  return (
    // BG: Deep Blue Gradient
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#020617] to-[#1e293b] px-4">
      <Card className="w-full max-w-md border-blue-900 bg-[#0f172a] text-slate-100 shadow-2xl relative z-10">
        <CardHeader className="text-center space-y-4 pb-6">
          <Link href="/" className="mx-auto block w-fit cursor-pointer hover:scale-105 transition-transform">
            {/* ICON: Yellow on Dark */}
            <div className="mx-auto bg-yellow-400/10 p-4 rounded-full w-fit mb-2 ring-1 ring-yellow-400/30">
                <Hammer className="w-8 h-8 text-yellow-400" />
            </div>
          </Link>
          <div>
            <CardTitle className="text-2xl font-bold text-white tracking-tight">Staff Portal</CardTitle>
            <CardDescription className="text-slate-400">Indian Ply Center</CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="login" className="w-full">
            <TabsList className="grid w-full grid-cols-2 bg-[#020617] mb-6 border border-blue-900">
              <TabsTrigger value="login" className="data-[state=active]:bg-yellow-400 data-[state=active]:text-blue-950 font-bold">Login</TabsTrigger>
              <TabsTrigger value="signup" className="data-[state=active]:bg-yellow-400 data-[state=active]:text-blue-950 font-bold">Sign Up</TabsTrigger>
            </TabsList>
            {error && <div className="mb-4 bg-red-900/20 border border-red-500/50 p-3 rounded-md flex items-center gap-2 text-red-400 text-sm"><AlertCircle className="w-4 h-4"/> {error}</div>}
            {successMsg && <div className="mb-4 bg-green-900/20 border border-green-500/50 p-3 rounded-md flex items-center gap-2 text-green-400 text-sm"><CheckCircle className="w-4 h-4"/> {successMsg}</div>}

            <TabsContent value="login">
              <form onSubmit={handleLogin} className="space-y-4">
                <div className="space-y-2"><Label>Email</Label><Input type="email" value={email} onChange={(e)=>setEmail(e.target.value)} className="bg-[#020617] border-blue-900 text-white focus-visible:ring-yellow-400" required/></div>
                <div className="space-y-2"><Label>Password</Label><Input type="password" value={password} onChange={(e)=>setPassword(e.target.value)} className="bg-[#020617] border-blue-900 text-white focus-visible:ring-yellow-400" required/></div>
                <Button className="w-full bg-yellow-400 hover:bg-yellow-500 text-blue-950 font-bold mt-4" disabled={loading}>{loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Secure Login"}</Button>
              </form>
            </TabsContent>
            <TabsContent value="signup">
              <form onSubmit={handleSignUp} className="space-y-4">
                <div className="space-y-2"><Label>Email</Label><Input type="email" value={email} onChange={(e)=>setEmail(e.target.value)} className="bg-[#020617] border-blue-900 text-white focus-visible:ring-yellow-400" required/></div>
                <div className="space-y-2"><Label>Password</Label><Input type="password" value={password} onChange={(e)=>setPassword(e.target.value)} className="bg-[#020617] border-blue-900 text-white focus-visible:ring-yellow-400" required/></div>
                <Button className="w-full bg-blue-700 hover:bg-blue-600 text-white font-bold mt-4" disabled={loading}>{loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Create Account"}</Button>
              </form>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
