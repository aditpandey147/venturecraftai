import React, { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Folder,
  FolderOpen,
  Layers3,
  Image as ImageIcon,
  Package,
  CheckCircle2,
  Plus,
  Search,
  LayoutGrid,
  List,
  CalendarDays,
  Pencil,
  Download,
  Eye,
  Trash2,
  ChevronLeft,
  ChevronRight,
  X,
  Loader2,
  RefreshCw,
  FileText,
  AlertCircle,
  Mail, Megaphone, Share2, Globe, Copy, FileSpreadsheet,
} from "lucide-react";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import api from "../services/api";
import toast from "react-hot-toast";
import hero from "../assets/my-projects/hero.webp";
import cleaning from "../assets/my-projects/cleaning.webp";
import bakery from "../assets/my-projects/bakery.webp";
import pet from "../assets/my-projects/pet.webp";
import photography from "../assets/my-projects/photography.webp";
import car from "../assets/my-projects/car.webp";
import event from "../assets/my-projects/event.webp";
import marketing from "../assets/my-projects/marketing.webp";

const groups = [
  {
    key: "kit",
    label: "Business Kits",
    singular: "Business Kit",
    endpoint: "/business-kits",
    route: "/business-kit-creator",
    Icon: Layers3,
    badge: "bg-[#7620e8] text-white",
  },
  {
    key: "design",
    label: "Designs",
    singular: "Design",
    endpoint: "/designs",
    route: "/ai-design-studio",
    Icon: ImageIcon,
    badge: "bg-[#86dcf9] text-[#075985]",
  },
  {
    key: "product",
    label: "Products",
    singular: "Product",
    endpoint: "/studio-products",
    route: "/product-studio",
    Icon: Package,
    badge: "bg-[#bf42ec] text-white",
  },
];
const panel =
  "rounded-[16px] border border-[#e8e1f5] bg-white/80 shadow-[0_3px_10px_#4220760c]";
const primary =
  "inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#ad35f6] to-[#6509db] px-4 py-3 text-sm font-bold text-white shadow-[0_4px_10px_#7620e83b] hover:brightness-110 disabled:opacity-50";
const secondary =
  "inline-flex items-center justify-center gap-2 rounded-xl border border-[#e4daf4] bg-white px-3 py-2 text-sm font-semibold text-[#6720ca] hover:bg-[#f4ecff] disabled:opacity-50";
const field =
  "h-11 w-full rounded-xl border border-[#dcd3ef] bg-white/90 px-3 text-sm outline-none focus:ring-2 focus:ring-purple-200";
const groupOf = (p) => groups.find((g) => g.key === p.kind);
const titleOf = (p) => p.title || p.name || "Untitled project";
const dateOf = (p) => p.updatedAt || p.createdAt;
const stamp = (p) => new Date(dateOf(p) || 0).getTime() || 0;
const dateLabel = (p) =>
  dateOf(p) && stamp(p)
    ? new Date(dateOf(p)).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : "—";
const categoryOf = (p) => p.category || p.productType || p.type || groupOf(p).singular;
const statusOf = (p) => p.status || "Saved";
const slug = (s) =>
  String(s)
    .replace(/[^a-z0-9]+/gi, "-")
    .replace(/^-|-$/g, "")
    .toLowerCase() || "project";
function mediaUrl(p) {
  if (!p) return "";
  try {
    const base = new URL(
      api.defaults.baseURL || "/api",
      window.location.origin,
    );
    const u = new URL(p, base.origin);
    return ["https:", "http:"].includes(u.protocol) ? u.href : "";
  } catch {
    return "";
  }
}
// Prefer actual generated images, then images from explicitly linked designs.
function generatedCovers(p) {
  const assets = Array.isArray(p.assets) ? p.assets : [];
  const values = [p.imageUrl, p.coverImage, p.thumbnail, p.logoUrl,
    ...(Array.isArray(p.mockups) ? p.mockups.map(a => a?.path) : []),
    ...(Array.isArray(p.posters) ? p.posters.map(a => a?.path) : []),
    ...assets.map(a => a?.imageUrl)];
  return [...new Set(values.filter(v => typeof v === "string" && v.trim())
    .map(mediaUrl).filter(Boolean))];
}
function coverCandidates(p, projects) {
  const linked = p.kind === "kit" ? projects.filter(d =>
    d.kind === "design" && String(d.projectId?._id || d.projectId || "") === String(p._id)
  ).sort((a, b) => stamp(b) - stamp(a)) : [];
  const fallback = [
    [/clean/, cleaning], [/bakery|cake/, bakery], [/pet|dog/, pet],
    [/photo/, photography], [/car|auto/, car], [/event|party/, event],
    [/market|promo/, marketing],
  ].find(([r]) => r.test(titleOf(p).toLowerCase()))?.[1];
  return [...new Set([...generatedCovers(p), ...linked.flatMap(generatedCovers), fallback].filter(Boolean))];
}
function saveBlob(blob, name) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}
async function errorText(e) {
  const data = e.response?.data;
  if (data instanceof Blob) {
    try {
      return JSON.parse(await data.text()).message || e.message;
    } catch {}
  }
  return data?.message || e.message || "Request failed";
}
function ProjectCover({ p, projects }) {
  const candidates = coverCandidates(p, projects);
  const candidateKey = JSON.stringify(candidates);
  const [failures, setFailures] = useState({ key: "", urls: [] });
  const failed = failures.key === candidateKey ? failures.urls : [];
  const src = candidates.find(url => !failed.includes(url));
  const Icon = groupOf(p).Icon;
  return (
    <div className="grid h-[105px] w-[112px] shrink-0 place-items-center overflow-hidden rounded-xl bg-gradient-to-br from-[#f3e5ff] to-[#dbd0ff]">
      {src ? (
        <img
          key={src}
          src={src}
          alt={titleOf(p)}
          loading="lazy"
          onError={() => setFailures(old => ({ key: candidateKey, urls: [...(old.key === candidateKey ? old.urls : []), src] }))}
          className="h-full w-full object-cover"
        />
      ) : (
        <Icon size={42} className="text-[#8123df]" />
      )}
    </div>
  );
}
function ProductDetails({ p, busy, download, viewFile }) {
  const [active, setActive] = useState("product");
  const marketing = p.marketing || {};
  const list = (v) => Array.isArray(v) ? v : [];
  const seo = marketing.seo || {};
  const excel = p.productType === "spreadsheets" || /\.xlsx$/i.test(p.pdfPath || p.excelPath || "");
  const images = [
    ...(p.coverImage ? [{path:p.coverImage, type:"Product Cover"}] : []),
    ...list(p.mockups).map((a,i) => ({path:a.path, type:`Mockup ${i+1}${a.type ? ` · ${a.type}` : ""}`})),
    ...list(p.posters).map((a,i) => ({path:a.path, type:`Poster ${i+1}${a.type ? ` · ${a.type}` : ""}`})),
  ].filter(a => mediaUrl(a.path));
  const tabs = [["product","Product File",FileText],["images",`Images (${images.length})`,ImageIcon], ["emails","Emails",Mail], ["social","Social Media",Share2], ["ads","Ads",Megaphone], ["seo","SEO",Globe]];
  const copy = async (value) => { try { await navigator.clipboard.writeText(value); toast.success("Copied!"); } catch { toast.error("Unable to copy text"); } };
  const textOf = (v) => typeof v === "string" ? v : Array.isArray(v) ? v.join(", ") : "";
  const empty = <p className="rounded-xl bg-[#faf8ff] p-6 text-center text-sm text-[#625b80]">No saved content available for this section.</p>;
  const cards = (rows) => rows.length ? rows.map(([label, body], i) => <article key={i} className="rounded-xl border border-[#e8e1f5] p-4"><div className="mb-3 flex items-center justify-between gap-2"><h3 className="font-bold text-[#6720ca]">{label}</h3><button type="button" className={secondary} onClick={() => copy(body)}><Copy size={15}/> Copy</button></div><p className="whitespace-pre-wrap break-words text-sm leading-relaxed">{body}</p><button type="button" className={`${secondary} mt-3`} onClick={() => saveBlob(new Blob([body], {type:"text/plain;charset=utf-8"}), `${slug(titleOf(p))}-${slug(label)}-${i+1}.txt`)}><Download size={15}/> Download</button></article>) : empty;
  return <div className="space-y-4">
    <div className="flex flex-wrap gap-2 border-b border-purple-100 pb-3" aria-label="Product sections">{tabs.map(([id,label,Icon]) => <button type="button" key={id} aria-pressed={active===id} onClick={() => setActive(id)} className={active===id ? primary : secondary}><Icon size={17}/>{label}</button>)}</div>
    {active === "product" && <div className="rounded-xl border border-purple-100 p-4 space-y-4"><div className="flex items-center gap-3">{excel ? <FileSpreadsheet size={36} className="text-green-600"/> : <FileText size={36} className="text-red-600"/>}<div><h3 className="font-bold">{titleOf(p)}</h3><p className="text-sm text-[#625b80]">{excel ? "Excel spreadsheet (.xlsx)" : "PDF document"} · {statusOf(p)}</p></div></div>{p.pdfPath ? <div className="flex flex-wrap gap-2">{!excel && <button type="button" disabled={busy} className={secondary} onClick={() => viewFile(p)}><Eye size={17}/> View PDF</button>}<button type="button" disabled={busy} className={primary} onClick={() => download(p)}><Download size={17}/> Download {excel ? "Excel" : "PDF"}</button></div> : empty}</div>}
    {active === "images" && (images.length ? <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{images.map((a,i) => <article key={i} className="overflow-hidden rounded-xl border border-purple-100"><img src={mediaUrl(a.path)} alt={a.type} loading="lazy" className="h-52 w-full bg-[#f5f1fd] object-contain"/><div className="space-y-2 p-3"><h3 className="text-sm font-bold">{a.type}</h3><div className="flex flex-wrap gap-2"><button type="button" disabled={busy} className={secondary} onClick={() => viewFile(p,{path:a.path,label:a.type})}><Eye size={16}/> View</button><button type="button" disabled={busy} className={secondary} onClick={() => download(p,{path:a.path,label:a.type})}><Download size={16}/> Download</button></div></div></article>)}</div> : empty)}
    {active === "emails" && cards(list(marketing.emails).map((a,i) => [a.type || `Email ${i+1}`, `Subject: ${textOf(a.subject)}\n\n${textOf(a.body)}`]))}
    {active === "social" && cards(list(marketing.social).map((a,i) => [a.platform || `Post ${i+1}`, `${textOf(a.content)}\n\n${list(a.hashtags).join(" ")}`]))}
    {active === "ads" && cards(list(marketing.ads).map((a,i) => [a.type || `Ad ${i+1}`, [a.headline,a.body,a.cta].filter(Boolean).join("\n\n")]))}
    {active === "seo" && cards([["Meta Title",textOf(seo.metaTitle)],["Meta Description",textOf(seo.metaDescription)],["Keywords",textOf(seo.keywords)],["Blog Ideas",list(seo.blogIdeas).join("\n")]].filter(([,v]) => v.trim()))}
  </div>;
}

export default function MyProjects() {
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]),
    [loading, setLoading] = useState(true),
    [errors, setErrors] = useState([]),
    [reload, setReload] = useState(0);
  const [tab, setTab] = useState("all"),
    [search, setSearch] = useState(""),
    [category, setCategory] = useState("all"),
    [status, setStatus] = useState("all"),
    [sort, setSort] = useState("modified"),
    [view, setView] = useState("grid"),
    [page, setPage] = useState(1),
    [size, setSize] = useState(8);
  const [modal, setModal] = useState(null),
    [name, setName] = useState(""),
    [busy, setBusy] = useState(false),
    [detailLoading, setDetailLoading] = useState(false),
    [modalError, setModalError] = useState("");
  const lock = useRef(false),
    detailSeq = useRef(0);
  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    setLoading(true);
    setErrors([]);
    Promise.allSettled(
      groups.map(async (g) => {
        const { data } = await api.get(g.endpoint, {
          signal: controller.signal,
        });
        if (data?.success === false) throw Error(data.message);
        const rows = data?.data ?? data;
        if (!Array.isArray(rows)) throw Error("Invalid list response");
        return rows
          .filter((p) => p && p._id)
          .map((p) => ({ ...p, kind: g.key }));
      }),
    ).then((results) => {
      if (!active) return;
      setProjects(
        results.flatMap((r) => (r.status === "fulfilled" ? r.value : [])),
      );
      setErrors(
        results.flatMap((r, i) =>
          r.status === "rejected" ? [groups[i].label] : [],
        ),
      );
      setLoading(false);
    });
    return () => {
      active = false;
      controller.abort();
    };
  }, [reload]);
  useEffect(() => {
    setPage(1);
  }, [tab, search, category, status, sort, size]);
  const counts = useMemo(
    () =>
      Object.fromEntries(
        groups.map((g) => [
          g.key,
          projects.filter((p) => p.kind === g.key).length,
        ]),
      ),
    [projects],
  );
  const categories = useMemo(
    () => [...new Set(projects.map(categoryOf))].sort(),
    [projects],
  );
  const statuses = useMemo(
    () => [...new Set(projects.map(statusOf))].sort(),
    [projects],
  );
  const filtered = useMemo(
    () =>
      projects
        .filter(
          (p) =>
            (tab === "all" || p.kind === tab) &&
            (category === "all" || categoryOf(p) === category) &&
            (status === "all" || statusOf(p) === status) &&
            `${titleOf(p)} ${categoryOf(p)} ${p.brandName || ""}`
              .toLowerCase()
              .includes(search.trim().toLowerCase()),
        )
        .sort((a, b) =>
          sort === "az"
            ? titleOf(a).localeCompare(titleOf(b))
            : sort === "oldest"
              ? stamp(a) - stamp(b)
              : sort === "created"
                ? new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
                : stamp(b) - stamp(a),
        ),
    [projects, tab, category, status, search, sort],
  );
  const pages = Math.max(1, Math.ceil(filtered.length / size)),
    current = Math.min(page, pages),
    visible = filtered.slice((current - 1) * size, current * size);
  const updateLocal = (p) =>
    setProjects((old) =>
      old.map((x) => (x.kind === p.kind && x._id === p._id ? p : x)),
    );
  function close() {
    if (lock.current) return;
    detailSeq.current++;
    setModal(null);
    setModalError("");
    setDetailLoading(false);
  }
  useEffect(() => {
    if (!modal) return;
    const fn = (e) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", fn);
    return () => window.removeEventListener("keydown", fn);
  }, [modal]);
  async function open(p) {
    const seq = ++detailSeq.current;
    setModal({ mode: "open", p });
    setModalError("");
    setDetailLoading(true);
    try {
      const { data } = await api.get(`${groupOf(p).endpoint}/${p._id}`);
      if (seq !== detailSeq.current) return;
      if (data?.success === false) throw Error(data.message);
      const item = data?.data ?? data;
      if (!item?._id) throw Error("Invalid project response");
      setModal({ mode: "open", p: { ...item, kind: p.kind } });
    } catch (e) {
      if (seq === detailSeq.current) setModalError(await errorText(e));
    } finally {
      if (seq === detailSeq.current) setDetailLoading(false);
    }
  }
  function dialog(mode, p) {
    setModalError("");
    setName(p ? titleOf(p) : "");
    setModal({ mode, p });
  }
  async function mutate() {
    if (lock.current || !modal?.p) return;
    const { mode, p } = modal;
    const endpoint = `${groupOf(p).endpoint}/${p._id}`;
    lock.current = true;
    setBusy(true);
    setModalError("");
    try {
      if (mode === "edit") {
        if (!name.trim()) throw Error("Enter a project name");
        const { data } = await api.patch(endpoint, { title: name.trim() });
        if (data?.success === false) throw Error(data.message);
        const item = data?.data ?? data;
        if (!item?._id) throw Error("Invalid update response");
        updateLocal({ ...item, kind: p.kind });
        toast.success("Project renamed");
      } else {
        const { data } = await api.delete(endpoint);
        if (data?.success === false) throw Error(data.message);
        setProjects((old) =>
          old.filter((x) => !(x.kind === p.kind && x._id === p._id)),
        );
        toast.success("Project deleted");
      }
      setModal(null);
    } catch (e) {
      setModalError(await errorText(e));
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  async function getProjectFile(p, index) {
    if (p.kind === "product" && index && typeof index === "object") {
      const url = mediaUrl(index.path);
      if (!url) throw Error("Invalid image URL");
      const response = await fetch(url);
      if (!response.ok) throw Error(`Image unavailable (${response.status})`);
      const blob = await response.blob();
      const ext = {"image/png":"png","image/jpeg":"jpg","image/webp":"webp","image/gif":"gif","image/avif":"avif"}[blob.type.split(";")[0]];
      if (!ext) throw Error("Unsupported image response");
      return {blob,name:`${slug(titleOf(p))}-${slug(index.label)}.${ext}`};
    }
    if (p.kind === "kit") {
      const asset = index == null ? null : p.assets?.[index];
      if (index != null && !asset) throw Error("Resource not found");
      const { data } = await api.get(
        `/business-kits/${p._id}/export/${index == null ? "zip" : index}`,
        { responseType: "blob", timeout: 300000 },
      );
      if (data.type?.includes("json"))
        throw Error(JSON.parse(await data.text()).message || "Export failed");
      const mime = asset
        ? asset.type === "document"
          ? "application/pdf"
          : "image/png"
        : "application/zip";
      if (!data.type?.startsWith(mime))
        throw Error("Unexpected export file type");
      return {
        blob: data,
        name: `${slug(titleOf(p))}${asset ? "-" + slug(asset.name) : ""}.${asset ? (asset.type === "document" ? "pdf" : "png") : "zip"}`,
      };
    }
    if (p.kind === "product") {
      const { data } = await api.get(`/studio-products/${p._id}/download`, { responseType: "blob", timeout: 300000 });
      const ext = data.type === "application/pdf" ? "pdf" : data.type === "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" ? "xlsx" : null;
      if (!ext) throw Error("Unexpected product file type");
      return { blob: data, name: `${slug(titleOf(p))}.${ext}` };
    }
    let item = p;
    if (!item.imageUrl && !item.videoUrl && !item.content) {
      const { data } = await api.get(`${groupOf(p).endpoint}/${p._id}`);
      if (data?.success === false) throw Error(data.message);
      item = data?.data ?? data;
    }
    if (item.videoUrl || item.imageUrl) {
      const url = mediaUrl(item.videoUrl || item.imageUrl);
      if (!url) throw Error("Invalid media URL");
      const response = await fetch(url);
      if (!response.ok) throw Error("Media request failed");
      const blob = await response.blob();
      const extensions = {
        "image/png": "png",
        "image/jpeg": "jpg",
        "image/webp": "webp",
        "image/gif": "gif",
        "image/avif": "avif",
        "image/svg+xml": "svg",
        "video/mp4": "mp4",
        "video/webm": "webm",
        "video/ogg": "ogv",
        "video/quicktime": "mov",
      };
      const ext = extensions[blob.type.split(";")[0]];
      if (!ext) throw Error("Unsupported media response");
      return { blob, name: `${slug(titleOf(p))}.${ext}` };
    }
    if (typeof item.content === "string" && item.content.trim()) {
      return {
        blob: new Blob([item.content], { type: "text/plain;charset=utf-8" }),
        name: `${slug(titleOf(p))}.md`,
      };
    }
    throw Error("No exportable content found");
  }
  async function download(p, index) {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setModalError("");
    try {
      const { blob, name } = await getProjectFile(p, index);
      saveBlob(blob, name);
      toast.success("Download ready");
    } catch (e) {
      const message = await errorText(e);
      setModalError(message);
      toast.error(message);
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  async function viewFile(p, index) {
    if (lock.current) return;
    // Open synchronously so the browser does not block the async preview.
    const preview = window.open("about:blank", "_blank");
    if (!preview) {
      toast.error("Allow pop-ups to view your file.");
      return;
    }
    preview.opener = null;
    preview.document.title = "Loading preview...";
    preview.document.body.textContent = "Preparing your file. Please wait...";
    lock.current = true;
    setBusy(true);
    setModalError("");
    try {
      const { blob } = await getProjectFile(p, index);
      if (preview.closed) return;
      if (blob.type.includes("spreadsheetml")) throw Error("Spreadsheets must be downloaded and opened in a spreadsheet app.");
      // SVG can contain active content: display it as an image, not a document.
      const url = URL.createObjectURL(blob);
      if (blob.type === "image/svg+xml") {
        const img = preview.document.createElement("img");
        img.src = url;
        img.alt = "Project preview";
        img.style.maxWidth = "100%";
        preview.document.body.replaceChildren(img);
      } else {
        preview.location.replace(url);
      }
      // Keep the URL alive while the preview is open.
      const cleanup = window.setInterval(() => {
        if (preview.closed) {
          window.clearInterval(cleanup);
          URL.revokeObjectURL(url);
        }
      }, 2000);
    } catch (e) {
      preview.close();
      const message = await errorText(e);
      setModalError(message);
      toast.error(message);
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  const statItems = [
    { key: "all", label: "Total Projects", Icon: Folder, color: "#90c9ff" },
    ...groups.map((g, i) => ({
      ...g,
      color: ["#55e2ff", "#66caff", "#e99aff"][i],
    })),
  ];
  return (
    <div className="min-h-screen bg-[#f3f1fc] font-sans text-[#15102d]">
      <Sidebar />
      <div className="min-w-0 md:ml-[18rem]">
        <Navbar />
        <main className="mx-auto max-w-[1800px] space-y-4 p-3 sm:p-4 lg:p-[18px]">
          <section className="relative isolate overflow-hidden rounded-[18px] bg-[linear-gradient(115deg,#12066b,#4d0eb6_52%,#21076f)] p-5 text-white lg:p-7">
            <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_54%_0%,#c338f56b,transparent_48%)]" />
            <div className="flex flex-col items-start justify-between gap-5 lg:flex-row lg:items-center">
              {/* Left Side */}
              <div className="min-w-0 max-w-[550px]">
                <span className="inline-flex items-center gap-2 rounded-full bg-[#9949ef80] px-4 py-2 font-semibold">
                  <Folder size={22} /> My Projects
                </span>

                <h1 className="!my-3 !text-[clamp(27px,2.5vw,39px)] !font-extrabold !leading-tight">
                  Your Created <span className="text-[#ffda45]">Projects</span>
                </h1>

                <p className="max-w-xl text-[16px] leading-relaxed">
                  Manage, edit, download and organize all your business kits,
                  designs and product bundles in one place.
                </p>

                <div className="mt-5 flex flex-wrap gap-x-4 gap-y-2 text-[13px]">
                  {["All Your Creations", "Edit Anytime", "Download & Use"].map(
                    (t) => (
                      <span key={t} className="flex items-center gap-1.5">
                        <CheckCircle2 size={20} className="text-[#d6aaff]" />
                        {t}
                      </span>
                    ),
                  )}
                </div>
              </div>

              {/* Right Side */}
              <div className="grid w-full shrink-0 grid-cols-2 gap-3 lg:ml-auto lg:w-[330px]">
                {statItems.map(({ key, label, Icon, color }) => (
                  <button
                    key={key}
                    onClick={() => {
                      setTab(key);
                      setCategory("all");
                      setStatus("all");
                    }}
                    className="flex items-center gap-3 rounded-2xl border border-white/10 bg-[#321078]/80 p-4 text-left backdrop-blur-sm transition hover:bg-[#5921a5]/80"
                  >
                    <Icon size={28} style={{ color }} className="shrink-0" />

                    <div>
                      <strong className="block text-[25px] font-extrabold leading-none">
                        {loading
                          ? "—"
                          : key === "all"
                            ? projects.length
                            : counts[key]}
                      </strong>
                      <span className="text-xs">{label}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </section>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              {[
                { key: "all", label: "All Projects", Icon: Folder },
                ...groups,
              ].map(({ key, label, Icon }) => (
                <button
                  key={key}
                  onClick={() => {
                    setTab(key);
                    setCategory("all");
                    setStatus("all");
                  }}
                  className={tab === key ? primary : secondary}
                >
                  <Icon size={22} />
                  {label} (
                  {loading
                    ? "—"
                    : key === "all"
                      ? projects.length
                      : counts[key]}
                  )
                </button>
              ))}
            </div>
            <div className="flex flex-wrap gap-2">
              <div className="flex rounded-xl border border-[#e4daf4] bg-white p-1">
                <button
                  aria-label="Grid view"
                  aria-pressed={view === "grid"}
                  onClick={() => setView("grid")}
                  className={`rounded-lg p-2 ${view === "grid" ? "bg-[#8620ed] text-white" : "text-[#392467]"}`}
                >
                  <LayoutGrid size={20} />
                </button>
                <button
                  aria-label="List view"
                  aria-pressed={view === "list"}
                  onClick={() => setView("list")}
                  className={`rounded-lg p-2 ${view === "list" ? "bg-[#8620ed] text-white" : "text-[#392467]"}`}
                >
                  <List size={20} />
                </button>
              </div>
              <button className={primary} onClick={() => dialog("create")}>
                <Plus size={20} />
                Create New Project
              </button>
            </div>
          </div>
          <section
            className={`${panel} grid items-center gap-3 p-2 sm:grid-cols-2 xl:grid-cols-[1fr_1fr_1.7fr_auto]`}
          >
            <select
              aria-label="Category"
              className={field}
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option value="all">All Categories</option>
              {categories.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
            <select
              aria-label="Status"
              className={field}
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              <option value="all">All Status</option>
              {statuses.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
            <label className="relative">
              <Search
                size={19}
                className="absolute left-3 top-3 text-[#6743a0]"
              />
              <input
                className={`${field} !pl-10`}
                placeholder="Search projects..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </label>
            <label className="flex items-center gap-2 whitespace-nowrap text-sm">
              Sort by:
              <select
                className={`${field} min-w-[145px]`}
                value={sort}
                onChange={(e) => setSort(e.target.value)}
              >
                <option value="modified">Last Modified</option>
                <option value="created">Newest Created</option>
                <option value="oldest">Oldest Modified</option>
                <option value="az">Name A–Z</option>
              </select>
            </label>
          </section>
          {errors.length > 0 && (
            <div
              role="alert"
              className="flex flex-wrap items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900"
            >
              <AlertCircle size={18} /> Could not load {errors.join(", ")}.
              Counts may be incomplete.
              <button
                className={secondary}
                onClick={() => setReload((n) => n + 1)}
              >
                <RefreshCw size={16} />
                Retry
              </button>
            </div>
          )}
          {loading ? (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
              {Array.from({ length: 8 }, (_, i) => (
                <div
                  key={i}
                  className="h-[165px] animate-pulse rounded-2xl bg-[#e9e0f8]"
                />
              ))}
            </div>
          ) : visible.length ? (
            <div
              className={
                view === "grid"
                  ? "grid gap-4 sm:grid-cols-2 xl:grid-cols-3 min-[1550px]:grid-cols-4"
                  : "grid gap-3"
              }
            >
              {visible.map((p) => {
                const g = groupOf(p);
                return (
                  <article
                    key={`${p.kind}-${p._id}`}
                    className={`${panel} overflow-hidden ${view === "list" ? "flex flex-wrap items-center justify-between" : ""}`}
                  >
                    <div className="flex min-w-0 flex-1 items-center gap-3 p-2.5">
                      <ProjectCover p={p} projects={projects} />
                      <div className="min-w-0 flex-1">
                        <span
                          className={`inline-block rounded-full px-2.5 py-1 text-[11px] font-semibold ${g.badge}`}
                        >
                          {g.singular}
                        </span>
                        <h2
                          title={titleOf(p)}
                          className="!mb-1 !mt-2 line-clamp-2 !text-[16px] !font-extrabold !leading-tight"
                        >
                          {titleOf(p)}
                        </h2>
                        <p className="flex items-center gap-1 text-[11px] text-[#514768]">
                          <CalendarDays size={13} className="shrink-0" />
                          Modified: {dateLabel(p)}
                        </p>
                      </div>
                    </div>
                    <div
                      className={`flex flex-wrap items-center justify-around gap-2 bg-[#faf8ff] px-2 py-3 text-xs font-semibold ${view === "list" ? "" : "border-t border-[#eee8f8]"}`}
                    >
                      <button
                        onClick={() => open(p)}
                        className="flex items-center gap-1 text-[#7620e8] hover:underline"
                      >
                        <FolderOpen size={16} />
                        {p.kind === "product" ? "View" : "Open"}
                      </button>
                      <button
                        onClick={() => dialog("edit", p)}
                        className="flex items-center gap-1 hover:underline"
                      >
                        <Pencil size={15} />
                        Edit
                      </button>
                      <button
                        disabled={busy}
                        onClick={() => download(p)}
                        className="flex items-center gap-1 text-emerald-700 hover:underline disabled:opacity-50"
                      >
                        <Download size={16} />
                        Export
                      </button>
                      <button
                        disabled={busy}
                        onClick={() => dialog("delete", p)}
                        className="flex items-center gap-1 text-red-600 hover:underline disabled:opacity-50"
                      >
                        <Trash2 size={15} />
                        Delete
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <section
              className={`${panel} flex flex-col items-center gap-3 py-16 text-center`}
            >
              <FolderOpen size={48} className="text-[#9d6be4]" />
              <h2 className="text-xl font-bold">
                {errors.length
                  ? "No loaded projects to display"
                  : projects.length
                    ? "No matching projects"
                    : "No projects yet"}
              </h2>
              <p className="text-sm text-[#625b80]">
                {projects.length
                  ? "Try changing your filters."
                  : "Create your first business kit, design or product."}
              </p>
              <button
                className={primary}
                onClick={() =>
                  projects.length
                    ? (setTab("all"),
                      setSearch(""),
                      setCategory("all"),
                      setStatus("all"))
                    : dialog("create")
                }
              >
                {projects.length ? "Clear Filters" : "Create New Project"}
              </button>
            </section>
          )}
          <footer
            className={`${panel} flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-sm`}
          >
            <span>
              Showing {filtered.length ? (current - 1) * size + 1 : 0}–
              {Math.min(current * size, filtered.length)} of {filtered.length}{" "}
              projects
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                aria-label="Previous page"
                className={secondary}
                disabled={current === 1}
                onClick={() => setPage(current - 1)}
              >
                <ChevronLeft size={18} />
              </button>
              {Array.from(
                { length: Math.min(5, pages) },
                (_, i) => Math.max(1, Math.min(current - 2, pages - 4)) + i,
              ).map((n) => (
                <button
                  key={n}
                  aria-current={n === current ? "page" : undefined}
                  onClick={() => setPage(n)}
                  className={`h-9 min-w-9 rounded-xl font-bold ${n === current ? "bg-[#7620e8] text-white" : "bg-[#f1ebfa]"}`}
                >
                  {n}
                </button>
              ))}
              <button
                aria-label="Next page"
                className={secondary}
                disabled={current === pages}
                onClick={() => setPage(current + 1)}
              >
                <ChevronRight size={18} />
              </button>
            </div>
            <label className="flex items-center gap-2">
              Items per page:
              <select
                className="rounded-xl border border-[#ded5ef] bg-white p-2"
                value={size}
                onChange={(e) => setSize(Number(e.target.value))}
              >
                {[8, 12, 24, 48].map((n) => (
                  <option key={n}>{n}</option>
                ))}
              </select>
            </label>
          </footer>
        </main>
      </div>
      {modal && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-[#170b36]/65 p-4"
          onClick={close}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-label={
              modal.mode === "create" ? "Create project" : titleOf(modal.p)
            }
            className={`max-h-[85vh] w-full ${modal.mode === "open" && modal.p?.kind === "product" ? "max-w-6xl" : "max-w-3xl"} overflow-auto rounded-2xl bg-white p-5 shadow-2xl`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 className="text-xl font-extrabold">
                {modal.mode === "create"
                  ? "Create New Project"
                  : modal.mode === "edit"
                    ? "Rename Project"
                    : modal.mode === "delete"
                      ? "Delete Project"
                      : titleOf(modal.p)}
              </h2>
              <button aria-label="Close" disabled={busy} onClick={close}>
                <X size={24} />
              </button>
            </div>
            {modalError && (
              <p
                role="alert"
                className="mb-3 rounded-lg bg-red-50 p-3 text-sm text-red-700"
              >
                {modalError}
              </p>
            )}
            {modal.mode === "create" && (
              <div className="grid gap-3 sm:grid-cols-3">
                {groups.map((g) => (
                  <button
                    key={g.key}
                    onClick={() => navigate(g.route)}
                    className="flex flex-col items-center gap-3 rounded-xl border border-purple-100 bg-purple-50 p-5 font-semibold hover:bg-purple-100"
                  >
                    <g.Icon size={32} className="text-[#8620ed]" />
                    {g.singular}
                  </button>
                ))}
              </div>
            )}
            {modal.mode === "edit" && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  mutate();
                }}
              >
                <label className="text-sm font-semibold">
                  Project name
                  <input
                    autoFocus
                    required
                    maxLength={150}
                    className={`${field} mt-2`}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </label>
                <div className="mt-4 flex justify-end gap-2">
                  <button
                    type="button"
                    className={secondary}
                    disabled={busy}
                    onClick={close}
                  >
                    Cancel
                  </button>
                  <button className={primary} disabled={busy}>
                    {busy && <Loader2 className="animate-spin" size={17} />}Save
                    Changes
                  </button>
                </div>
              </form>
            )}
            {modal.mode === "delete" && (
              <>
                <p className="text-sm">
                  Delete “{titleOf(modal.p)}”? This removes the saved project
                  record and cannot be undone.
                </p>
                <div className="mt-4 flex justify-end gap-2">
                  <button className={secondary} disabled={busy} onClick={close}>
                    Cancel
                  </button>
                  <button
                    className="rounded-xl bg-red-600 px-4 py-2 font-semibold text-white disabled:opacity-50"
                    disabled={busy}
                    onClick={mutate}
                  >
                    {busy ? "Deleting…" : "Delete Project"}
                  </button>
                </div>
              </>
            )}
            {modal.mode === "open" &&
              (detailLoading ? (
                <div className="flex justify-center p-10">
                  <Loader2 className="animate-spin text-purple-600" />
                </div>
              ) : (
                <div className="space-y-3">
                  <p className="text-sm text-[#625b80]">
                    {groupOf(modal.p).singular} · {categoryOf(modal.p)} ·
                    Modified {dateLabel(modal.p)}
                  </p>
                  {modal.p.kind === "product" ? (
                    <ProductDetails key={modal.p._id} p={modal.p} busy={busy} download={download} viewFile={viewFile} />
                  ) : modal.p.kind === "kit" ? (
                    <>
                      {(modal.p.assets || []).map((a, i) => (
                        <div
                          key={i}
                          className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-purple-100 p-3"
                        >
                          <span className="flex items-center gap-2 text-sm font-semibold">
                            {a.type === "document" ? (
                              <FileText size={20} className="text-red-600" />
                            ) : (
                              <ImageIcon
                                size={20}
                                className="text-purple-600"
                              />
                            )}
                            {a.name}
                          </span>
                          <div className="flex flex-wrap gap-2">
                            <button
                              type="button"
                              disabled={busy}
                              className={secondary}
                              onClick={() => viewFile(modal.p, i)}
                            >
                              <Eye size={16} /> View
                            </button>
                            <button
                              type="button"
                              disabled={busy}
                              className={secondary}
                              onClick={() => download(modal.p, i)}
                            >
                              <Download size={16} /> Download{" "}
                              {a.type === "document" ? "PDF" : "PNG"}
                            </button>
                          </div>
                        </div>
                      ))}
                      <button
                        disabled={busy}
                        className={primary}
                        onClick={() => download(modal.p)}
                      >
                        <Download size={18} />
                        Download Complete Kit (.ZIP)
                      </button>
                    </>
                  ) : (
                    <>
                      {modal.p.videoUrl && mediaUrl(modal.p.videoUrl) && (
                        <video
                          controls
                          preload="metadata"
                          src={mediaUrl(modal.p.videoUrl)}
                          className="max-h-[45vh] w-full rounded-xl"
                        />
                      )}
                      {modal.p.imageUrl && (
                        <img
                          src={mediaUrl(modal.p.imageUrl)}
                          alt={titleOf(modal.p)}
                          className="max-h-[45vh] w-full rounded-xl object-contain"
                        />
                      )}
                      {modal.p.content && (
                        <div className="max-h-[40vh] overflow-auto whitespace-pre-wrap break-words rounded-xl bg-[#faf8ff] p-4 text-sm">
                          {modal.p.content}
                        </div>
                      )}
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          disabled={busy}
                          className={secondary}
                          onClick={() => viewFile(modal.p)}
                        >
                          <Eye size={18} /> View
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          className={primary}
                          onClick={() => download(modal.p)}
                        >
                          <Download size={18} /> Download{" "}
                          {modal.p.videoUrl
                            ? "Video"
                            : modal.p.imageUrl
                              ? "Image"
                              : "Markdown"}
                        </button>
                      </div>
                    </>
                  )}
                </div>
              ))}
          </section>
        </div>
      )}
    </div>
  );
}
