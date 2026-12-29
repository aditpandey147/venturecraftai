import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Infinity as InfinityIcon,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  RefreshCw,
} from "lucide-react";
import Sidebar from "../../components/Sidebar";
import Navbar from "../../components/Navbar";
import api from "../../services/api";
import hero from "../../assets/template-library/hero.webp";

const images = import.meta.glob("../../assets/template-library/**/*.webp", {
  eager: true,
  query: "?url",
  import: "default",
});
const PAGE_SIZE = 12;
const designTypes = new Set([
  "AI Logo Studio",
  "Brand Identity Kit",
  "Marketing Designs",
  "Business Stationery",
  "Product Covers",
  "Service Menu",
  "Social Media Kit",
  "Custom Design",
]);

function designPrefill(item) {
  const saved = item.prefill || {};
  if (designTypes.has(saved.designType)) {
    return {
      designType: saved.designType,
      prompt: saved.prompt || `Create a professional ${item.title} design.`,
      aspectRatio: saved.aspectRatio || "4:5",
    };
  }
  return {
    designType: "Product Covers",
    aspectRatio: "4:5",
    prompt: `Create a premium front-facing cover image titled "${item.templateTitle || item.title}". ${item.description || ""} Use readable typography, relevant realistic imagery, a subject-appropriate color palette, and a polished editorial layout. No watermarks, misleading claims or third-party logos. Generate a flat cover artwork, not a book mockup or editable document.`,
  };
}

export default function Unlimited() {
  const navigate = useNavigate();
  const gridRef = useRef(null);
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  const [page, setPage] = useState(1);

  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    setLoading(true);
    setError("");
    api
      .get("/venture-templates", { signal: controller.signal })
      .then(({ data }) => {
        if (data?.success === false || !Array.isArray(data?.data)) {
          throw new Error(data?.message || "Invalid template response.");
        }
        const unique = new Map();
        for (const item of data.data) {
          const image = images[`../../assets/template-library/${item.imagePath}`];
          if (image && item.id && !unique.has(item.id))
            unique.set(item.id, { ...item, image });
        }
        if (active) {
          setTemplates([...unique.values()]);
          setPage(1);
        }
      })
      .catch((err) => {
        if (active)
          setError(
            err.response?.data?.message ||
              "Unable to load templates. Please try again.",
          );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
      controller.abort();
    };
  }, [retry]);

  const pageCount = Math.max(1, Math.ceil(templates.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const start = (currentPage - 1) * PAGE_SIZE;
  const visible = templates.slice(start, start + PAGE_SIZE);
  const changePage = (next) => {
    setPage(Math.max(1, Math.min(pageCount, next)));
    gridRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  const open = (item) =>
    navigate("/design-studio", {
      state: { aiPrefill: designPrefill(item) },
    });
  const paginationButton =
    "inline-flex h-10 min-w-10 items-center justify-center gap-1 rounded-xl border border-[#e2d7f4] bg-white px-3 text-sm font-semibold text-[#6421c4] transition hover:bg-[#f0e5ff] disabled:cursor-not-allowed disabled:opacity-40";

  return (
    <div className="min-h-screen bg-[#f3f1fc] font-sans text-[#15102d]">
      <Sidebar />
      <div className="min-w-0 md:ml-[18rem]">
        <Navbar />
        <main className="mx-auto max-w-[1800px] space-y-5 p-3 sm:p-4 lg:p-[18px]">
          <section className="relative isolate flex min-h-[270px] items-center overflow-hidden rounded-[20px] bg-[#281568] text-white shadow-sm lg:min-h-[320px]">
            <img
              src={hero}
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 -z-20 h-full w-full object-cover object-right"
            />
            <div className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-r from-[#150b58] via-[#281568]/85 to-[#281568]/10" />
            <div className="max-w-[720px] px-6 py-9 sm:px-10 lg:px-12">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/15 px-4 py-2 text-sm font-semibold">
                <InfinityIcon size={22} /> Unlimited
              </span>
              <h1 className="!my-3 !text-[clamp(29px,3vw,46px)] !font-extrabold !leading-[1.12] !text-white">
                Unlimited Creative{" "}
                <span className="block text-[#ffda45]">Design Templates</span>
              </h1>
              <p className="max-w-[550px] text-[15px] leading-relaxed text-white/90 sm:text-base">
                Explore our premium template collection and turn any design idea
                into personalized artwork with AI.
              </p>
              <div className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-white/90">
                <Sparkles size={19} className="text-[#ffda45]" /> Choose a
                template. Customize. Create.
              </div>
            </div>
          </section>

          <section
            ref={gridRef}
            className="scroll-mt-24 rounded-[20px] border border-[#e9e3f7] bg-white/80 p-4 shadow-[0_4px_12px_#4d2b7f0c] sm:p-5"
          >
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="!m-0 flex items-center gap-2 !text-[23px] !font-extrabold">
                  <InfinityIcon size={27} className="text-[#8620ed]" />{" "}
                  Unlimited Templates
                </h2>
                <p className="mt-1 text-sm text-[#625b80]">
                  Select any template to open it in Design Studio.
                </p>
              </div>
              {!loading && !error && (
                <span className="text-sm font-semibold text-[#625b80]">
                  {templates.length} templates
                </span>
              )}
            </div>
            {loading ? (
              <div
                role="status"
                aria-label="Loading templates"
                className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-5"
              >
                {Array.from({ length: PAGE_SIZE }, (_, i) => (
                  <div
                    key={i}
                    className="aspect-[2/3] animate-pulse rounded-2xl bg-[#eee6fa]"
                  />
                ))}
              </div>
            ) : error ? (
              <div
                role="alert"
                className="rounded-xl border border-red-100 bg-red-50 p-5 text-sm text-red-700"
              >
                {error}
                <button
                  type="button"
                  onClick={() => setRetry((n) => n + 1)}
                  className="ml-3 inline-flex items-center gap-2 font-semibold"
                >
                  <RefreshCw size={16} /> Retry
                </button>
              </div>
            ) : !visible.length ? (
              <p className="rounded-xl border border-dashed border-[#d9caef] py-12 text-center text-[#625b80]">
                No templates available.
              </p>
            ) : (
              <>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-5 min-[1800px]:grid-cols-6 lg:gap-4">
                  {visible.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => open(item)}
                      className="group min-w-0 overflow-hidden rounded-[16px] border border-[#e4dcf6] bg-white text-left shadow-sm transition hover:-translate-y-1 hover:border-[#b786ed] hover:shadow-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#7620e8]"
                    >
                      <div className="relative aspect-[2/3] overflow-hidden bg-[#eee6fc]">
                        <img
                          src={item.image}
                          alt={item.title}
                          loading="lazy"
                          decoding="async"
                          className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-[1.025]"
                        />
                        <span className="absolute right-2 top-2 inline-flex items-center gap-1 rounded-full bg-[#6421b4] px-2.5 py-1 text-[10px] font-bold text-white shadow-md sm:text-xs">
                          <InfinityIcon size={13} /> Unlimited
                        </span>
                      </div>
                      <div className="flex min-h-[72px] items-center justify-between gap-2 p-3">
                        <div className="min-w-0">
                          <h3 className="!m-0 !text-[14px] !font-bold !leading-tight">
                            {item.title}
                          </h3>
                          <p className="mt-1 text-xs text-[#625b80]">
                            {item.productType}
                          </p>
                        </div>
                        <ArrowRight
                          size={19}
                          className="shrink-0 text-[#8620ed]"
                        />
                      </div>
                    </button>
                  ))}
                </div>
                <nav
                  aria-label="Template pagination"
                  className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#eee7f7] pt-4"
                >
                  <p className="text-sm text-[#625b80]">
                    Showing {start + 1}–
                    {Math.min(start + PAGE_SIZE, templates.length)} of{" "}
                    {templates.length}
                  </p>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={currentPage === 1}
                      onClick={() => changePage(currentPage - 1)}
                      className={paginationButton}
                    >
                      <ChevronLeft size={17} /> Previous
                    </button>
                    {Array.from({ length: pageCount }, (_, i) => i + 1)
                      .filter(
                        (n) =>
                          n === 1 ||
                          n === pageCount ||
                          Math.abs(n - currentPage) <= 1,
                      )
                      .map((n, i, all) => (
                        <React.Fragment key={n}>
                          {i > 0 && n - all[i - 1] > 1 && (
                            <span className="text-[#625b80]">…</span>
                          )}
                          <button
                            type="button"
                            aria-current={
                              n === currentPage ? "page" : undefined
                            }
                            onClick={() => changePage(n)}
                            className={
                              n === currentPage
                                ? "h-10 min-w-10 rounded-xl bg-[#7620e8] px-3 text-sm font-semibold text-white"
                                : paginationButton
                            }
                          >
                            {n}
                          </button>
                        </React.Fragment>
                      ))}
                    <button
                      type="button"
                      disabled={currentPage === pageCount}
                      onClick={() => changePage(currentPage + 1)}
                      className={paginationButton}
                    >
                      Next <ChevronRight size={17} />
                    </button>
                  </div>
                </nav>
              </>
            )}
          </section>
        </main>
      </div>
    </div>
  );
}
