import React, { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  LayoutGrid,
  BriefcaseBusiness,
  FileText,
  Layers3,
  Megaphone,
  CalendarDays,
  Share2,
  Ellipsis,
  Star,
  Eye,
  Search,
  CheckCircle2,
  X,
  Download,
  ArrowRight,
  ChevronDown,
} from "lucide-react";
import api from "../services/api";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import hero from "../assets/template-library/hero.webp";
const imageModules = import.meta.glob("../assets/template-library/**/*.webp", { eager: true, query: "?url", import: "default" });
const categories = [
 ["All Templates", LayoutGrid, "#8620ed"], ["Business Kits", BriefcaseBusiness, "#8620ed"],
 ["Digital Products", FileText, "#8620ed"], ["Branding", Layers3, "#165de7"],
 ["Marketing", Megaphone, "#d020e6"], ["Favorites", Star, "#8620ed"]
];
const panel =
  "rounded-[18px] border border-[#e9e3f7] bg-white/75 shadow-[0_4px_12px_#4d2b7f0c]";
const primary =
  "inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#aa42f5] to-[#7114dd] px-4 py-2.5 text-[14px] font-semibold text-white shadow-sm transition hover:brightness-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#8435e4]";
const secondary =
  "inline-flex items-center justify-center gap-2 rounded-xl border border-[#e1d7f5] bg-white px-4 py-2.5 text-[14px] font-semibold text-[#6421c4] transition hover:bg-[#f1e8ff]";

export default function TemplateLibrary() {
  const navigate = useNavigate();
  const [category, setCategory] = useState("All Templates");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("popular");
  const [current, setCurrent] = useState(null);
  const [collections,setCollections] = useState([]);
  const [loading,setLoading] = useState(true);
  const [loadError,setLoadError] = useState("");
  const [reload,setReload] = useState(0);
  const [page,setPage] = useState(1);
  const [sub,setSub] = useState("all");
  const [favorites,setFavorites] = useState(()=>{try{const v=JSON.parse(localStorage.getItem("venture-template-favorites")||"[]");return Array.isArray(v)?v:[];}catch{return [];}});
  useEffect(()=>{try{localStorage.setItem("venture-template-favorites",JSON.stringify(favorites));}catch{}},[favorites]);
  useEffect(()=>{let active=true;const controller=new AbortController();setLoading(true);setLoadError("");
    api.get("/venture-templates",{signal:controller.signal}).then(({data})=>{
      if(data?.success===false || !Array.isArray(data?.data)) throw Error(data?.message||"Invalid response");
      if(active) setCollections(data.data.map(item=>({...item,image:imageModules[`../assets/template-library/${item.imagePath}`]})).filter(item=>item.image));
    }).catch(e=>{if(active)setLoadError(e.response?.data?.message||"Unable to load template library.");}).finally(()=>{if(active)setLoading(false);});
    return()=>{active=false;controller.abort();};},[reload]);
  useEffect(()=>{setPage(1);},[category,query,sort,sub]);
  useEffect(()=>{setSub("all");},[category]);
  const toggleFavorite=(id)=>setFavorites(old=>old.includes(id)?old.filter(x=>x!==id):[...old,id]);
  const subcategories=[...new Set(collections.filter(item=>category==="All Templates"||category==="Favorites"||item.categories.includes(category)).map(item=>item.subcategory))].sort();
  const searchRef = useRef(null);
  const closeRef = useRef(null);
  const previousFocus = useRef(null);
  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = collections.filter(
      (item) =>
        (category === "All Templates" || (category === "Favorites" ? favorites.includes(item.id) : item.categories.includes(category))) && (sub === "all" || item.subcategory === sub) &&
        (!q ||
          `${item.title} ${item.templateTitle} ${item.categories.join(" ")} ${item.description} ${item.subcategory}`
            .toLowerCase()
            .includes(q)),
    );
    if (sort === "az") list.sort((a, b) => a.title.localeCompare(b.title));
    if (sort === "za") list.sort((a, b) => b.title.localeCompare(a.title));
    return list;
  }, [category, query, sort, collections, favorites, sub]);
  const pageCount=Math.max(1,Math.ceil(visible.length/12));
  const currentPage=Math.min(page,pageCount);
  const close = () => {
    setCurrent(null);
    requestAnimationFrame(() => previousFocus.current?.focus());
  };
  useEffect(() => {
    const key = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k" && !current) {
        e.preventDefault();
        searchRef.current?.focus();
      }
      if (e.key === "Escape" && current) close();
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [current]);
  useEffect(() => {
    if (!current) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => {
      document.body.style.overflow = previous;
    };
  }, [current]);
  const open = (item, event) => {
    previousFocus.current = event.currentTarget;
    setCurrent(item);

  };
  return (
    <div className="min-h-screen bg-[#f3f1fc] font-sans text-[#15102d]">
      <Sidebar />
      <div className="min-w-0 md:ml-[18rem]">
        <Navbar />
        <main className="mx-auto max-w-[1800px] p-3 sm:p-4 lg:p-[18px]">
          <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(245px,24%)]">
            <div className="flex min-w-0 flex-col gap-4">
              <section className="relative isolate flex min-h-[240px] items-center overflow-hidden rounded-[17px] bg-[linear-gradient(115deg,#100951,#271078_55%,#7619c9)] text-white shadow-sm">
                <img
                  src={hero}
                  alt="Business plan, invoice, marketing kit and brand kit mockups"
                  className="pointer-events-none absolute inset-0 -z-10 h-full w-full object-cover object-right opacity-35 md:opacity-100"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-r from-[#150b58]/95 via-[#1c0c65]/65 to-transparent md:via-[#1c0c65]/0"
                />
                <div className="w-full px-5 py-6 md:w-[64%] lg:px-8">
                  <span className="inline-flex items-center gap-2 rounded-full bg-[#9141e5]/75 px-4 py-2 text-[14px] font-semibold">
                    <LayoutGrid size={21} /> Template Library
                  </span>
                  <h1 className="!my-2 !text-[clamp(27px,2.1vw,38px)] !font-extrabold !leading-[1.15] !tracking-[-.6px] !text-white">
                    Ready-to-Use Business
                    <span className="block text-[#ffda3e]">Templates</span>
                  </h1>
                  <p className="max-w-[550px] text-[16px] leading-relaxed text-white/95">
                    Explore a collection of professional, customizable
                    templates for business, branding, marketing and more.
                  </p>
                  <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-[14px]">
                    {[
                      "Professionally Designed",
                      "Customizable with AI",
                      "Ready-to-use ideas",
                    ].map((t) => (
                      <span key={t} className="inline-flex items-center gap-2">
                        <CheckCircle2
                          size={23}
                          className="shrink-0 text-[#d6a4ff]"
                        />
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              </section>
              <div
                className="grid grid-cols-3 gap-4 sm:grid-cols-6"
                aria-label="Template categories"
              >
                {categories.map(([name, Icon, color]) => (
                  <button
                    type="button"
                    key={name}
                    aria-pressed={category === name}
                    onClick={() => setCategory(name)}
                    className={`flex min-h-[49px] min-w-0 items-center justify-center gap-2 rounded-[13px] border px-2 py-2.5 text-center text-[14px] font-semibold leading-tight shadow-sm transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#7620e8] ${category === name ? "border-[#be83f7] bg-gradient-to-r from-[#aa43f5] to-[#7415df] text-white shadow-[0_5px_12px_#7620e833]" : "border-[#ebe5f7] bg-white/80 hover:bg-[#eee4ff]"}`}
                  >
                    <Icon
                      size={23}
                      className="shrink-0"
                      style={{ color: category === name ? "white" : color }}
                    />
                    <span>{name}</span>
                  </button>
                ))}
              </div>
              <section className={`${panel} p-3 sm:p-4 lg:p-[18px]`}>
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex min-w-0 items-start gap-3">
                    <Star
                      size={33}
                      className="shrink-0 text-[#f3ad0b]"
                      strokeWidth={1.9}
                    />
                    <div>
                      <h2 className="!m-0 !text-[22px] !font-extrabold !leading-tight !tracking-[-.35px]">
                        Browse Templates
                      </h2>
                      <p className="mt-1 text-[14px] leading-snug text-[#514768]">
                        Choose from ready-made templates and customize them for
                        your business.
                      </p>
                    </div>
                  </div>
                  <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
                    <div className="relative min-w-[160px] flex-1 sm:w-[235px]">
                      <Search
                        size={17}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-[#514768]"
                      />
                      <input
                        ref={searchRef}
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Search templates..."
                        aria-label="Search templates"
                        className="h-10 w-full rounded-full border border-[#e2dbf2] bg-white/90 pl-9 pr-9 text-[14px] outline-none focus:border-[#9c51ed] focus:ring-2 focus:ring-purple-200"
                      />
                      {query && (
                        <button
                          type="button"
                          aria-label="Clear search"
                          onClick={() => setQuery("")}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-[#625b80]"
                        >
                          <X size={16} />
                        </button>
                      )}
                    </div>
                    <div className="relative">
                      <select
                        value={sort}
                        onChange={(e) => setSort(e.target.value)}
                        aria-label="Sort templates"
                        className="h-10 appearance-none rounded-full border border-[#e2dbf2] bg-white/90 pl-4 pr-9 text-[14px] font-semibold shadow-sm outline-none focus:border-[#9c51ed]"
                      >
                        <option value="popular">Default order</option>
                        <option value="az">Name A–Z</option>
                        <option value="za">Name Z–A</option>
                      </select>
                      <ChevronDown
                        size={16}
                        className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2"
                      />
                    </div>
                  </div>
                </div>
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-sm">
                  <select aria-label="Template type" value={sub} onChange={e=>setSub(e.target.value)} className="rounded-xl border border-purple-100 bg-white p-2"><option value="all">All types</option>{subcategories.map(t=><option key={t} value={t}>{t.replace(/-/g," ")}</option>)}</select>
                  <span>{visible.length} templates</span>
                </div>
                {loading && <p role="status" className="p-6 text-center">Loading templates…</p>}
                {loadError && <div role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{loadError} <button className={secondary} onClick={()=>setReload(n=>n+1)}>Retry</button></div>}
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 min-[1600px]:grid-cols-4 lg:gap-4">
                  {visible.slice((currentPage-1)*12,currentPage*12).map((item) => (
                    <button
                      type="button"
                      key={item.id}
                      onClick={(e) => open(item, e)}
                      className="group min-w-0 overflow-hidden rounded-[15px] border border-[#e4dcf6] bg-white/90 text-left shadow-[0_3px_7px_#5c368016] transition hover:-translate-y-0.5 hover:border-[#b786ed] hover:shadow-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#7620e8]"
                    >
                      <div className="relative aspect-[2/3] overflow-hidden bg-[#eee6fc]">
                        <img
                          src={item.image}
                          alt={`${item.title} template collection artwork`}
                          className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-[1.025]"
                          loading="lazy"
                        />
                      </div>
                      <div className="flex min-h-[58px] items-center justify-between gap-2 px-3 py-2.5">
                        <div className="min-w-0">
                          <h3 className="!m-0 !text-[15px] !font-bold !leading-tight !tracking-normal">
                            {item.title}
                          </h3>
                          <p className="text-[12px] leading-tight text-[#625b80]">{item.productType}</p>
                        </div>
                        <Eye
                          size={22}
                          strokeWidth={2}
                          className="shrink-0 text-[#6421c4]"
                        />
                      </div>
                    </button>
                  ))}
                </div>
                {pageCount>1 && <div className="mt-4 flex items-center justify-between gap-2 text-sm"><button className={secondary} disabled={currentPage===1} onClick={()=>setPage(currentPage-1)}>Previous</button><span>Page {currentPage} of {pageCount}</span><button className={secondary} disabled={currentPage===pageCount} onClick={()=>setPage(currentPage+1)}>Next</button></div>}
                {!loading && !loadError && !visible.length && (
                  <div className="rounded-xl border border-dashed border-[#d9caef] py-12 text-center text-[#625b80]">
                    <Search className="mx-auto mb-3" size={30} />
                    <p>No matching templates found.</p>
                    <button
                      type="button"
                      onClick={() => {
                        setCategory("All Templates");
                        setSub("all");
                        setQuery("");
                      }}
                      className={`${secondary} mt-4`}
                    >
                      Clear filters
                    </button>
                  </div>
                )}
              </section>
            </div>
            <aside className="flex min-w-0 flex-col gap-4 sm:grid sm:grid-cols-2 xl:flex">
              <section className={`${panel} p-4`}>
                <h2 className="!m-0 flex items-center gap-2 !text-[20px] !font-extrabold">
                  <Layers3 size={25} className="text-[#7620e8]" /> Library
                  Overview
                </h2>
                <p className="mt-1 text-[13px] text-[#625b80]">
                  Explore your available starter templates.
                </p>
                <div className="mt-4 grid grid-cols-2 gap-2">
                  {[
                    [collections.length, "Templates"],
                    [categories.length - 2, "Categories"],
                  ].map(([value, label]) => (
                    <div
                      key={label}
                      className="rounded-xl border border-[#e8e2f8] bg-[#f6f0ff] p-3 text-center"
                    >
                      <strong className="block text-[24px] text-[#7620e8]">
                        {value}
                      </strong>
                      <span className="text-[13px]">{label}</span>
                    </div>
                  ))}
                </div>
              </section>
              <section className={`${panel} p-4`}>
                <h2 className="!m-0 flex items-center gap-2 !text-[20px] !font-extrabold">
                  <Star size={25} className="text-[#efa90d]" /> Featured
                  Templates
                </h2>
                <p className="mt-1 text-[13px] text-[#625b80]">
                  Start with a featured collection.
                </p>
                <div className="mt-3 space-y-2">
                  {collections.slice(0, 4).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={(e) => open(item, e)}
                      className="flex w-full items-center gap-3 overflow-hidden rounded-xl border border-[#e9e3f5] bg-white text-left shadow-sm transition hover:bg-[#f0e6ff]"
                    >
                      <img
                        src={item.image}
                        alt=""
                        className="h-[48px] w-[76px] shrink-0 object-cover"
                      />
                      <span className="min-w-0 flex-1 text-[13px] font-semibold">
                        {item.title}
                      </span>
                      <ArrowRight
                        size={16}
                        className="mr-3 shrink-0 text-[#7620e8]"
                      />
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  className={`${secondary} mt-3 w-full`}
                  onClick={() => {
                    setCategory("All Templates");
                    setSub("all");
                    setQuery("");
                    searchRef.current?.focus();
                  }}
                >
                  Browse All Templates <ArrowRight size={16} />
                </button>
              </section>
              <section className="overflow-hidden rounded-[17px] border border-[#a981ef] bg-[linear-gradient(145deg,#281568,#6421b4_60%,#2c116b)] p-5 text-white shadow-sm">
                <h2 className="!m-0 !text-[21px] !font-extrabold text-white">
                  Create Your Own Templates
                </h2>
                <p className="mt-2 text-[14px] leading-relaxed text-white/90">
                  Turn your business ideas into customized resources with
                  VentureCraft AI.
                </p>
                <div className="mt-4 space-y-3 text-[14px]">
                  {[
                    "Business plans & guides",
                    "Branding & marketing assets",
                    "Planners & digital products",
                  ].map((t) => (
                    <div key={t} className="flex items-center gap-2">
                      <CheckCircle2
                        size={20}
                        className="shrink-0 text-[#ffda45]"
                      />
                      {t}
                    </div>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => navigate("/business-kit-creator")}
                  className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-white/15 px-3 py-3 text-[14px] font-semibold hover:bg-white/25"
                >
                  Create Business Kit <ArrowRight size={17} />
                </button>
              </section>
            </aside>
          </div>
        </main>
      </div>
      {current && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-[#100a2b]/65 p-3 backdrop-blur-sm"
          onClick={close}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="template-title"
            className="max-h-[92dvh] w-full max-w-[780px] overflow-y-auto rounded-[20px] border border-[#d8c8f3] bg-[#faf8ff] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
            onKeyDown={(e) => {
              if (e.key !== "Tab") return;
              const list = e.currentTarget.querySelectorAll(
                "button:not([disabled]), textarea, a[href]",
              );
              if (!list.length) return;
              const first = list[0],
                last = list[list.length - 1];
              if (e.shiftKey && document.activeElement === first) {
                e.preventDefault();
                last.focus();
              } else if (!e.shiftKey && document.activeElement === last) {
                e.preventDefault();
                first.focus();
              }
            }}
          >
            <header className="flex items-start justify-between gap-3 border-b border-[#e7ddf4] p-5">
              <div>
                <h2
                  id="template-title"
                  className="!m-0 !text-[22px] !font-bold"
                >
                  {current.templateTitle}
                </h2>
                <p className="mt-1 text-[14px] text-[#625b80]">
                  Preview this template and customize it in the creation studio.
                </p>
              </div>
              <button
                ref={closeRef}
                type="button"
                onClick={close}
                aria-label="Close preview"
                className="rounded-lg p-2 text-[#625b80] hover:bg-[#eee4ff]"
              >
                <X size={22} />
              </button>
            </header>
            <div className="p-5">
              <div className="grid gap-5 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
                <img src={current.image} alt={current.title} className="mx-auto max-h-[60vh] w-full rounded-xl object-contain" />
                <div className="space-y-3">
                  <span className="text-sm font-semibold text-purple-700">{current.productType}</span>
                  <p className="text-sm text-[#514768]">{current.description}</p>
                  <p className="text-sm">This is preview artwork. Use the template to prefill the generation form and customize the final output.</p>
                  {current.warning && <p className="rounded-xl bg-amber-50 p-3 text-xs text-amber-900">{current.warning}</p>}
                  <button type="button" className={secondary} aria-pressed={favorites.includes(current.id)} onClick={()=>toggleFavorite(current.id)}><Star size={17} fill={favorites.includes(current.id)?"currentColor":"none"}/> {favorites.includes(current.id)?"Remove favorite":"Add to favorites"}</button>
                  {current.route && <button type="button" className={`${primary} w-full`} onClick={()=>navigate(current.route === "/ai-design-studio" ? "/designe-studio" : current.route, { state: { aiPrefill: current.prefill } })}>Use This Template <ArrowRight size={17}/></button>}
                </div>
              </div>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
