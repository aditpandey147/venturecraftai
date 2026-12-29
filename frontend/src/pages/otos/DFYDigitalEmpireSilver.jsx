import React, { useEffect, useMemo, useRef, useState } from "react";
import { Package, Download, Search, ChevronLeft, ChevronRight, CheckCircle2, ShieldCheck, RefreshCw, Loader2 } from "lucide-react";
import Sidebar from "../../components/Sidebar";
import Navbar from "../../components/Navbar";
import api from "../../services/api";
import hero from "../../assets/dfy-digital-empire-silver/hero.webp";

const covers = import.meta.glob("../../assets/dfy-digital-empire-silver/covers/*.webp", { eager:true, query:"?url", import:"default" });
const PAGE_SIZE = 12;
const button = "inline-flex items-center justify-center gap-2 rounded-xl border border-[#e3d9f5] bg-white px-4 py-2.5 text-sm font-semibold text-[#6421b4] transition hover:bg-[#f2eaff] disabled:cursor-not-allowed disabled:opacity-40";
const formatSize = bytes => Number.isFinite(bytes) ? `${(bytes/1048576).toFixed(2)} MB` : "ZIP";
export default function DFYDigitalEmpireSilver() {
  const [products,setProducts] = useState([]);
  const [enabled,setEnabled] = useState(false);
  const [loading,setLoading] = useState(true);
  const [error,setError] = useState("");
  const [downloadError,setDownloadError] = useState("");
  const [retry,setRetry] = useState(0);
  const [search,setSearch] = useState("");
  const [category,setCategory] = useState("all");
  const [page,setPage] = useState(1);
  const [busy,setBusy] = useState("");
  const gridRef = useRef(null);
  const downloading = useRef(false);
  useEffect(()=>{
    let active=true; const controller=new AbortController();
    setLoading(true); setError(""); setEnabled(false);
    api.get("/dfy-digital-empire-silver",{signal:controller.signal}).then(({data})=>{
      if(!data?.success || !Array.isArray(data.data)) throw new Error("Invalid product catalog.");
      if(active){setProducts(data.data.map(p=>({...p,image:covers[`../../assets/dfy-digital-empire-silver/${p.coverImage}`]})));setEnabled(data.downloadsEnabled===true);setPage(1);}
    }).catch(e=>{if(active){setProducts([]);setError(e.response?.data?.message || e.message || "Unable to load products.");}}).finally(()=>{if(active)setLoading(false);});
    return ()=>{active=false;controller.abort();};
  },[retry]);
  const categories=useMemo(()=>[...new Set(products.map(p=>p.category))],[products]);
  const filtered=useMemo(()=>{const q=search.trim().toLowerCase();return products.filter(p=>(category==="all"||p.category===category)&&(!q||`${p.title} ${p.description} ${p.category}`.toLowerCase().includes(q)));},[products,search,category]);
  const count=Math.max(1,Math.ceil(filtered.length/PAGE_SIZE));
  const current=Math.min(page,count);
  const start=(current-1)*PAGE_SIZE;
  const visible=filtered.slice(start,start+PAGE_SIZE);
  const go=n=>{setPage(Math.max(1,Math.min(count,n)));gridRef.current?.scrollIntoView({behavior:"smooth",block:"start"});};
  async function download(p){
    if(!enabled||downloading.current)return;
    downloading.current=true;setBusy(p.id);setDownloadError("");
    try {
      const response=await api.get(`/dfy-digital-empire-silver/${encodeURIComponent(p.id)}/download`,{responseType:"blob"});
      const blob=response.data;
      if(!(blob instanceof Blob)||!blob.size||/json|html/i.test(blob.type))throw new Error("Invalid ZIP response.");
      const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download=`${p.slug}.zip`;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);
    }catch(e){let message=e.message;try{const body=e.response?.data; if(body instanceof Blob)message=JSON.parse(await body.text()).message||message;else message=body?.message||message;}catch{}setDownloadError(message||"Download failed. Please try again.");}
    finally{downloading.current=false;setBusy("");}
  }
  return <div className="min-h-screen bg-[#f3f1fc] font-sans text-[#15102d]">
    <Sidebar/><div className="min-w-0 md:ml-[18rem]"><Navbar/>
      <main className="mx-auto max-w-[1800px] space-y-5 p-3 sm:p-4 lg:p-[18px]">
        <section className="relative isolate flex min-h-[270px] items-center overflow-hidden rounded-[20px] bg-[#281568] text-white shadow-sm lg:min-h-[320px]">
          <img src={hero} alt="" className="pointer-events-none absolute inset-0 -z-20 h-full w-full object-cover object-right"/>
          <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#150b58] via-[#281568]/90 to-[#281568]/15"/>
          <div className="max-w-[760px] px-6 py-9 sm:px-10 lg:px-12">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/15 px-4 py-2 text-sm font-semibold"><Package size={20}/> Premium DFY Collection</span>
            <h1 className="!my-3 !text-[clamp(29px,3vw,46px)] !font-extrabold !leading-tight !text-white">DFY Digital Empire <span className="block text-[#ffda45]">Silver Edition</span></h1>
            <p className="max-w-[560px] text-base leading-relaxed text-white/90">Explore 50 ready-made digital product packages with professional covers, content and marketing materials.</p>
            <div className="mt-5 flex flex-wrap gap-4 text-sm">{["Ready-made products","Individual ZIP packages","Marketing kits included"].map(t=><span key={t} className="inline-flex items-center gap-2"><CheckCircle2 size={19} className="text-[#ffda45]"/>{t}</span>)}</div>
          </div>
        </section>
        <section ref={gridRef} className="scroll-mt-24 rounded-[20px] border border-[#e9e3f7] bg-white/80 p-4 shadow-[0_4px_12px_#4d2b7f0c] sm:p-5">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3"><div><h2 className="!m-0 flex items-center gap-2 !text-[23px] !font-extrabold"><Package size={26} className="text-[#8620ed]"/> Digital Product Collection</h2><p className="mt-1 text-sm text-[#625b80]">Download individual product packages directly.</p></div><span className="rounded-full bg-[#f0e6ff] px-3 py-1.5 text-sm font-semibold text-[#6421b4]">{products.length} Products</span></div>
          {!loading&&!error&&!enabled&&<div role="status" className="mb-4 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900"><ShieldCheck size={19} className="shrink-0"/> Commercial license approval is pending. Downloads are temporarily unavailable.</div>}
          {downloadError&&<div role="alert" className="mb-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{downloadError}</div>}
          <div className="mb-5 flex flex-wrap gap-3"><div className="relative min-w-[200px] flex-1"><Search size={18} className="absolute left-3 top-3 text-[#625b80]"/><input aria-label="Search products" value={search} onChange={e=>{setSearch(e.target.value);setPage(1);}} placeholder="Search digital products..." className="h-11 w-full rounded-xl border border-[#e2dbf2] bg-white pl-10 pr-3 text-sm outline-none focus:border-purple-500"/></div><select aria-label="Filter by category" value={category} onChange={e=>{setCategory(e.target.value);setPage(1);}} className="h-11 rounded-xl border border-[#e2dbf2] bg-white px-4 text-sm"><option value="all">All categories</option>{categories.map(c=><option key={c}>{c}</option>)}</select></div>
          {loading?<div role="status" aria-label="Loading products" className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-5">{Array.from({length:PAGE_SIZE},(_,i)=><div key={i} className="aspect-[2/3] animate-pulse rounded-xl bg-[#eee6fa]"/>)}</div>:error?<div role="alert" className="rounded-xl bg-red-50 p-4 text-sm text-red-700">{error} <button className={button} onClick={()=>setRetry(n=>n+1)}><RefreshCw size={16}/>Retry</button></div>:!visible.length?<p className="py-12 text-center text-[#625b80]">No matching products found.</p>:<>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-5 lg:gap-4">
              {visible.map(p=><article key={p.id} className="group flex min-w-0 flex-col overflow-hidden rounded-[16px] border border-[#e4dcf6] bg-white shadow-sm transition hover:border-[#b786ed] hover:shadow-lg">
                <div className="relative aspect-[2/3] overflow-hidden bg-[#eee6fc]">{p.image?<img src={p.image} alt={p.title} loading="lazy" decoding="async" className="h-full w-full object-contain"/>:<div className="flex h-full items-center justify-center p-3 text-center text-sm">Cover unavailable</div>}<span className="absolute right-2 top-2 rounded-full bg-[#6421b4] px-2.5 py-1 text-[10px] font-bold text-white shadow-md">DFY SILVER</span></div>
                <div className="flex flex-1 flex-col gap-2 p-3"><span className="text-[11px] font-semibold text-[#7620e8]">{p.category}</span><h3 className="!m-0 !text-[15px] !font-bold !leading-tight">{p.title}</h3><p className="text-xs leading-relaxed text-[#625b80]">{p.description}</p><div className="mt-auto flex flex-wrap gap-1.5 pt-2">{(p.formats||[]).map(f=><span key={f} className="rounded bg-[#f3eefb] px-1.5 py-1 text-[10px] font-semibold text-[#625b80]">{f}</span>)}</div><p className="text-xs text-[#625b80]">{formatSize(p.fileSizeBytes)}{p.pageCount>0?` · ${p.pageCount} pages`:""}</p>{p.commercialRights&&<span className="flex items-center gap-1 text-xs font-semibold text-emerald-700"><ShieldCheck size={14}/> Non-exclusive commercial license</span>}<button type="button" disabled={!enabled||!!busy} onClick={()=>download(p)} className="mt-1 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#aa42f5] to-[#7114dd] px-2 py-2.5 text-xs font-semibold text-white hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm">{busy===p.id?<><Loader2 size={17} className="animate-spin"/>Downloading...</>:<><Download size={17}/>{enabled?"Download ZIP":"Download unavailable"}</>}</button></div>
              </article>)}
            </div>
            <nav aria-label="Product pagination" className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#eee7f7] pt-4"><p className="text-sm text-[#625b80]">Showing {start+1}–{Math.min(start+PAGE_SIZE,filtered.length)} of {filtered.length}</p><div className="flex flex-wrap items-center gap-2"><button className={button} disabled={current===1} onClick={()=>go(current-1)}><ChevronLeft size={16}/>Previous</button>{Array.from({length:count},(_,i)=>i+1).map(n=><button key={n} aria-current={n===current?"page":undefined} className={n===current?"rounded-xl bg-[#7620e8] px-4 py-2.5 text-sm font-semibold text-white":button} onClick={()=>go(n)}>{n}</button>)}<button className={button} disabled={current===count} onClick={()=>go(current+1)}>Next<ChevronRight size={16}/></button></div></nav>
          </>}
        </section>
      </main>
    </div>
  </div>;
}
