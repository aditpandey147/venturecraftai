import React, { useEffect, useState } from "react";
import {
  ShoppingCart,
  ShoppingBag,
  BookOpen,
  Globe,
  Users,
  Tag,
  Megaphone,
  ArrowRight,
  Target,
  X,
  CheckCircle2,
  ExternalLink,
  Store,
} from "lucide-react";

import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import hero from "../assets/selling-hub/hero.png";

const GUIDES = [
  {
    id: "etsy",
    title: "How to Sell on Etsy",
    description:
      "Create a seller account, list your products and reach potential customers.",
    brand: "Etsy",
    color: "#f1641e",
    bg: "#ffede2",
    Icon: ShoppingBag,
    url: "https://www.etsy.com/sell",
    steps: [
      {
        title: "Create your digital product",
        text: "Use VentureCraft AI to create a planner, ebook, workbook, checklist or business resource. Review and customize your product before selling.",
      },
      {
        title: "Prepare your product files",
        text: "Download your completed product. Organize the PDF, editable files and customer instructions into a ZIP package if required.",
      },
      {
        title: "Open an Etsy shop",
        text: "Visit Etsy and create a seller account. Complete the required identity, payment and shop setup information.",
      },
      {
        title: "Create a digital listing",
        text: "Add a product title, description, category, relevant keywords and attractive listing images. Select the digital product option.",
      },
      {
        title: "Upload your files",
        text: "Upload your customer-ready files within Etsy's current file requirements. Clearly explain what buyers will receive.",
      },
      {
        title: "Set your price",
        text: "Research comparable products, consider marketplace fees and choose a suitable price.",
      },
      {
        title: "Review and publish",
        text: "Check your listing, comply with Etsy's creativity and AI disclosure requirements, and publish your product.",
      },
      {
        title: "Promote your listing",
        text: "Share your products on Pinterest, Instagram and relevant communities. Improve your listings based on actual customer feedback.",
      },
    ],
  },

  {
    id: "gumroad",
    title: "How to Sell on Gumroad",
    description:
      "Set up your store, upload digital products and start selling.",
    brand: "Gumroad",
    color: "#e83e97",
    bg: "#ffe5f3",
    Icon: ShoppingBag,
    url: "https://gumroad.com/",
    steps: [
      {
        title: "Create a Gumroad account",
        text: "Register on Gumroad and complete your creator profile and payout setup.",
      },
      {
        title: "Prepare your digital product",
        text: "Create and export your digital product using VentureCraft AI. Review its quality and commercial-use permissions.",
      },
      {
        title: "Add a new product",
        text: "Open your Gumroad dashboard and create a digital product listing.",
      },
      {
        title: "Customize the product page",
        text: "Upload your cover image, write a clear product description and explain the benefits and included resources.",
      },
      {
        title: "Upload downloadable files",
        text: "Add the completed PDF, XLSX, DOCX or ZIP files customers should receive.",
      },
      {
        title: "Configure pricing",
        text: "Set your selling price after considering product value, marketplace fees and competitor pricing.",
      },
      {
        title: "Publish and promote",
        text: "Publish your product and share its purchase link through your website, email list and social media.",
      },
    ],
  },

  {
    id: "payhip",
    title: "How to Sell on Payhip",
    description:
      "Launch your digital products and build your own online storefront.",
    brand: "Payhip",
    color: "#1877e8",
    bg: "#e3efff",
    Icon: ShoppingBag,
    url: "https://payhip.com/",
    steps: [
      {
        title: "Create your Payhip account",
        text: "Sign up for Payhip and configure your store information.",
      },
      {
        title: "Connect your payment method",
        text: "Complete the payment provider setup supported in your country.",
      },
      {
        title: "Add a digital product",
        text: "Create a new digital product from your seller dashboard.",
      },
      {
        title: "Upload product files",
        text: "Upload your completed digital product and customer instructions.",
      },
      {
        title: "Add product information",
        text: "Include your product name, cover image, description, features and selling price.",
      },
      {
        title: "Customize your storefront",
        text: "Add your brand colors, logo and store information.",
      },
      {
        title: "Publish your product",
        text: "Review your product page and checkout experience before sharing the purchase link.",
      },
    ],
  },

  {
    id: "shopify",
    title: "How to Sell on Shopify",
    description:
      "Create your Shopify store and sell your digital products online.",
    brand: "Shopify",
    color: "#65ad26",
    bg: "#e6f7dc",
    Icon: ShoppingBag,
    url: "https://www.shopify.com/",
    steps: [
      {
        title: "Create a Shopify store",
        text: "Register on Shopify and choose a suitable store plan.",
      },
      {
        title: "Customize your store",
        text: "Choose a theme and configure your logo, branding and navigation.",
      },
      {
        title: "Configure digital delivery",
        text: "Install and configure a suitable digital download application for delivering purchased files.",
      },
      {
        title: "Create your product listing",
        text: "Add your product title, cover images, description and pricing. Configure it as a non-physical product.",
      },
      {
        title: "Attach your product files",
        text: "Upload the downloadable files through your digital delivery application.",
      },
      {
        title: "Configure checkout",
        text: "Set up payment methods, applicable taxes, refund policies and customer support information.",
      },
      {
        title: "Test and launch",
        text: "Test the checkout and file delivery experience before launching your store.",
      },
    ],
  },

  {
    id: "website",
    title: "How to Sell on Your Own Website",
    description:
      "Use your own domain and website to sell your digital products.",
    color: "#1670ed",
    bg: "#e2efff",
    Icon: Globe,
    steps: [
      {
        title: "Choose your product niche",
        text: "Identify a specific customer problem and create a useful digital product that addresses it.",
      },
      {
        title: "Set up your website",
        text: "Purchase a domain and configure website hosting or an ecommerce platform.",
      },
      {
        title: "Create a product landing page",
        text: "Include a clear headline, product images, benefits, included files, pricing and purchase buttons.",
      },
      {
        title: "Connect a payment processor",
        text: "Use a supported payment provider to securely accept customer payments.",
      },
      {
        title: "Configure secure delivery",
        text: "Provide authenticated or time-limited download links after successful payment.",
      },
      {
        title: "Add business policies",
        text: "Publish your terms, privacy policy, refund policy and support information.",
      },
      {
        title: "Launch and promote",
        text: "Test the complete purchase process and promote your website through relevant marketing channels.",
      },
    ],
  },

  {
    id: "clients",
    title: "How to Get Business Clients",
    description:
      "Find and work with clients who need custom business kits.",
    color: "#5835ea",
    bg: "#eae4ff",
    Icon: Users,
    steps: [
      {
        title: "Choose a business niche",
        text: "Focus on a specific industry such as cleaning, photography, real estate, fitness or catering.",
      },
      {
        title: "Create a sample business kit",
        text: "Use VentureCraft AI to prepare relevant business documents, branding assets and marketing materials.",
      },
      {
        title: "Find potential clients",
        text: "Research suitable businesses using public business directories, Google Maps, LinkedIn and professional communities.",
      },
      {
        title: "Research each business",
        text: "Review its publicly available information and identify where your products or services could provide value.",
      },
      {
        title: "Prepare a personalized offer",
        text: "Explain what you can deliver, how it may help the business, the price and the expected delivery terms.",
      },
      {
        title: "Contact potential clients",
        text: "Send relevant, personalized outreach through permitted channels. Avoid bulk unsolicited messages and respect opt-out requests.",
      },
      {
        title: "Deliver the final product",
        text: "Confirm the scope, payment and usage rights before customizing and delivering the completed business kit.",
      },
    ],
  },

  {
    id: "pricing",
    title: "How to Price Your Products",
    description:
      "Learn practical pricing strategies for your digital products.",
    color: "#ef9b08",
    bg: "#fff0d9",
    Icon: Tag,
    steps: [
      {
        title: "Research comparable products",
        text: "Review similar products to understand their pricing, features, quality and target customers.",
      },
      {
        title: "Calculate your expenses",
        text: "Consider AI generation costs, marketplace fees, payment fees, advertising and customer support.",
      },
      {
        title: "Evaluate product value",
        text: "Consider how much time your product saves customers and the usefulness of its included resources.",
      },
      {
        title: "Choose a starting price",
        text: "Set a reasonable initial price based on your research rather than relying on guaranteed income expectations.",
      },
      {
        title: "Create product bundles",
        text: "Combine complementary products into larger packages that offer additional customer value.",
      },
      {
        title: "Test and improve",
        text: "Track actual sales, conversion rates and customer feedback. Adjust your pricing when appropriate.",
      },
    ],
  },

  {
    id: "marketing",
    title: "How to Market Your Products",
    description:
      "Promote your products with practical organic marketing methods.",
    color: "#9622e9",
    bg: "#f3e3ff",
    Icon: Megaphone,
    steps: [
      {
        title: "Identify your target audience",
        text: "Understand your ideal customer's interests, challenges and reasons for purchasing your product.",
      },
      {
        title: "Prepare promotional materials",
        text: "Create relevant product mockups, social media graphics and promotional copy using VentureCraft AI.",
      },
      {
        title: "Promote on Pinterest",
        text: "Create visually attractive pins with descriptive titles, relevant keywords and links to your product.",
      },
      {
        title: "Use social media",
        text: "Share educational posts, useful tips and product demonstrations on platforms relevant to your audience.",
      },
      {
        title: "Build an email audience",
        text: "Collect subscribers with their consent and share helpful information, product announcements and relevant offers.",
      },
      {
        title: "Create a marketing schedule",
        text: "Plan regular promotional content and balance product promotions with genuinely useful educational content.",
      },
      {
        title: "Measure your results",
        text: "Monitor clicks, product page visits and actual purchases to understand which marketing activities are effective.",
      },
    ],
  },
];

const WORKFLOW = [
  "Create Product",
  "Set Up Store",
  "List & Publish",
  "Promote",
  "Get Sales",
];

export default function SellingHub() {
  const [selectedGuide, setSelectedGuide] = useState(null);

  useEffect(() => {
    if (!selectedGuide) return;

    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setSelectedGuide(null);
      }
    };

    window.addEventListener("keydown", handleEscape);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleEscape);
    };
  }, [selectedGuide]);

  return (
    <div className="min-h-screen bg-[#f3f1fc] font-sans text-[#15102d]">
      <Sidebar />

      <div className="min-w-0 md:ml-[18rem]">
        <Navbar />

        <main className="mx-auto max-w-[1800px] space-y-5 p-3 sm:p-4 lg:p-[18px]">

          {/* ================= HERO ================= */}

          <section className="relative isolate flex min-h-[240px] items-center overflow-hidden rounded-[19px] bg-[#281568] text-white shadow-md">

            <img
              src={hero}
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 -z-20 h-full w-full object-cover object-right opacity-40 md:opacity-100"
            />

            <div className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-r from-[#100951] via-[#281568]/80 to-[#281568]/10" />

            <div className="w-full px-5 py-8 sm:px-8 lg:w-[65%] lg:px-10">

              <span className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#9328ed] to-[#6421b4] px-4 py-2 text-sm font-semibold shadow-sm">
                <ShoppingCart size={20} />
                Selling Hub
              </span>

              <h1 className="!my-3 !text-[clamp(32px,4vw,58px)] !font-extrabold !leading-tight !text-white">
                Selling{" "}
                <span className="text-[#ffda45]">Hub</span>
              </h1>

              <p className="max-w-[640px] text-[15px] leading-relaxed text-white/95 sm:text-[19px]">
                Learn how to sell your digital products across popular
                marketplaces with simple, step-by-step guides.
              </p>

            </div>
          </section>

          {/* ================= SECTION HEADING ================= */}

          <div className="flex items-start gap-3 px-1">

            <BookOpen
              size={36}
              className="mt-1 shrink-0 text-[#8620ed]"
              strokeWidth={2}
            />

            <div className="min-w-0">
              <h2 className="!m-0 !text-[22px] !font-extrabold !leading-tight sm:!text-[26px]">
                Step-by-Step Selling Instructions
              </h2>

              <p className="mt-1 text-sm text-[#625b80] sm:text-[15px]">
                Follow these easy guides to publish and sell your digital
                products.
              </p>
            </div>

          </div>

          {/* ================= GUIDE CARDS ================= */}

          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

            {GUIDES.map((guide) => {
              const Icon = guide.Icon;

              return (
                <article
                  key={guide.id}
                  className="group flex min-w-0 flex-col rounded-[18px] border border-[#e6def6] bg-white/90 p-4 shadow-[0_4px_10px_#48208012] transition-all duration-300 hover:-translate-y-1 hover:border-[#ba8aef] hover:shadow-lg"
                >

                  <div className="flex items-center gap-3">

                    <div
                      className="relative flex h-[66px] w-[74px] shrink-0 items-center justify-center rounded-[15px]"
                      style={{
                        background: guide.bg,
                        color: guide.color,
                      }}
                    >
                      {guide.brand ? (
                        <div className="relative flex flex-col items-center">
                          <ShoppingBag
                            size={53}
                            fill={guide.color}
                            color={guide.color}
                            strokeWidth={1.5}
                          />

                          <span
                            className="absolute bottom-[10px] text-[10px] font-extrabold text-white"
                          >
                            {guide.brand}
                          </span>
                        </div>
                      ) : (
                        <Icon size={43} strokeWidth={2.3} />
                      )}
                    </div>

                    <h3 className="!m-0 min-w-0 !text-[17px] !font-extrabold !leading-[1.25] !tracking-[-0.35px]">
                      {guide.title}
                    </h3>

                  </div>

                  <p className="mb-4 mt-3 flex-1 text-[14px] leading-relaxed text-[#514768]">
                    {guide.description}
                  </p>

                  <button
                    type="button"
                    onClick={() => setSelectedGuide(guide)}
                    className="mx-auto inline-flex max-w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#9b20ef] to-[#6410dc] px-4 py-2.5 text-[13px] font-semibold text-white shadow-sm transition hover:brightness-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-500"
                  >
                    View Instructions
                    <ArrowRight size={16} className="shrink-0" />
                  </button>

                </article>
              );
            })}

          </section>

          {/* ================= SELLING WORKFLOW ================= */}

          <section className="rounded-[19px] border border-[#e2cff9] bg-gradient-to-r from-[#eddefc] via-[#f4eaff] to-[#efe5ff] p-4 shadow-sm lg:p-5">

            <div className="flex flex-col gap-4 2xl:flex-row 2xl:items-center">

              <div className="flex shrink-0 items-center gap-3">
                <Target
                  size={37}
                  strokeWidth={2.4}
                  className="text-[#8620ed]"
                />

                <h3 className="!m-0 !text-[19px] !font-extrabold">
                  Complete Selling Workflow
                </h3>
              </div>

              <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">

                {WORKFLOW.map((step, index) => (
                  <React.Fragment key={step}>

                    <div className="flex min-h-[46px] flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-[16px] border border-white bg-white/85 px-3 py-2 shadow-sm">

                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#a228f3] to-[#6410db] text-sm font-bold text-white">
                        {index + 1}
                      </span>

                      <span className="text-[13px] font-bold">
                        {step}
                      </span>

                    </div>

                    {index !== WORKFLOW.length - 1 && (
                      <ArrowRight
                        size={20}
                        className="hidden shrink-0 text-[#7620e8] sm:block"
                      />
                    )}

                  </React.Fragment>
                ))}

              </div>
            </div>
          </section>

        </main>
      </div>

      {/* ================= INSTRUCTION MODAL ================= */}

      {selectedGuide && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-[#100a2b]/65 p-2 backdrop-blur-sm sm:p-5"
          onClick={() => setSelectedGuide(null)}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="selling-guide-title"
            className="flex max-h-[92dvh] w-full max-w-[850px] flex-col overflow-hidden rounded-[20px] border border-[#e0d0f7] bg-[#faf8ff] shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >

            {/* MODAL HEADER */}

            <header className="relative shrink-0 overflow-hidden bg-gradient-to-r from-[#281568] via-[#6421b4] to-[#8620ed] p-4 text-white sm:p-6">

              <button
                type="button"
                autoFocus
                onClick={() => setSelectedGuide(null)}
                aria-label="Close instructions"
                className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-xl bg-white/15 text-white transition hover:bg-white/25"
              >
                <X size={20} />
              </button>

              <div className="flex items-start gap-3 pr-9">

                <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl border border-white/20 bg-white/15">
                  <BookOpen size={25} />
                </div>

                <div className="min-w-0">

                  <span className="text-xs font-semibold uppercase tracking-wider text-[#ffda45]">
                    Selling Instructions
                  </span>

                  <h2
                    id="selling-guide-title"
                    className="!my-1 !text-xl !font-extrabold !text-white sm:!text-2xl"
                  >
                    {selectedGuide.title}
                  </h2>

                  <p className="text-sm text-white/85">
                    {selectedGuide.description}
                  </p>

                </div>
              </div>
            </header>

            {/* MODAL INSTRUCTIONS */}

            <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-3 sm:p-6">

              <div className="mb-4 flex items-center gap-2 rounded-xl border border-[#e5d6fa] bg-[#f0e7ff] p-3 text-sm font-medium text-[#6421b4]">
                <CheckCircle2 size={19} className="shrink-0" />
                Follow these {selectedGuide.steps.length} steps to get started.
              </div>

              {selectedGuide.steps.map((step, index) => (
                <div
                  key={index}
                  className="flex min-w-0 items-start gap-3 rounded-[15px] border border-[#e9e1f6] bg-white p-3 shadow-sm sm:p-4"
                >

                  <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gradient-to-br from-[#a83cf4] to-[#6421d5] text-sm font-bold text-white">
                    {index + 1}
                  </div>

                  <div className="min-w-0">

                    <h3 className="!m-0 !text-[16px] !font-bold text-[#15102d]">
                      {step.title}
                    </h3>

                    <p className="mt-1.5 break-words text-[14px] leading-relaxed text-[#625b80]">
                      {step.text}
                    </p>

                  </div>
                </div>
              ))}

              <div className="rounded-xl border border-[#eadcfb] bg-[#f6efff] p-4">
                <h4 className="flex items-center gap-2 font-bold text-[#6421b4]">
                  <CheckCircle2 size={18} />
                  Important Tips
                </h4>

                <p className="mt-2 text-sm leading-relaxed text-[#625b80]">
                  Always review your digital products before publishing.
                  Ensure you have appropriate commercial-use permissions
                  and follow the marketplace's current seller policies,
                  including applicable AI disclosure requirements.
                </p>
              </div>

            </div>

            {/* MODAL FOOTER */}

            <footer className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-t border-[#e5dcf5] bg-white p-3 sm:p-5">

              <button
                type="button"
                onClick={() => setSelectedGuide(null)}
                className="rounded-xl border border-[#ddd1f2] px-5 py-2.5 text-sm font-semibold text-[#6421b4] transition hover:bg-[#f3eaff]"
              >
                Close
              </button>

              {selectedGuide.url && (
                <a
                  href={selectedGuide.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#9b20ef] to-[#6410dc] px-4 py-2.5 text-sm font-semibold text-white transition hover:brightness-110"
                >
                  Visit {selectedGuide.brand}
                  <ExternalLink size={16} />
                </a>
              )}

            </footer>

          </section>
        </div>
      )}
    </div>
  );
}