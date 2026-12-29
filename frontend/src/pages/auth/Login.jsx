import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Eye,
  EyeOff,
  LockKeyhole,
  LogIn,
  Mail,
  Layers3,
  PenTool,
  Video,
  Package,
} from "lucide-react";
import toast from "react-hot-toast";

import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";

import visual from "../../assets/login-img.webp";
import logo from "../../assets/nav-logo.png";

const inputStyle = `
  w-full
  h-[clamp(43px,5.5vh,54px)]
  rounded-[13px]
  border border-[#7661a5]
  bg-[#39305f]/90
  px-5
  text-[clamp(13px,1.15vw,17px)]
  text-white
  outline-none
  transition-all
  duration-200
  placeholder:text-[#d8d1e5]
  focus:border-[#d29aff]
  focus:ring-2
  focus:ring-purple-500/30
`;

const features = [
  {
    icon: Layers3,
    title: "Complete",
    subtitle: "Business Kits",
  },
  {
    icon: PenTool,
    title: "Branding &",
    subtitle: "Design Assets",
  },
  {
    icon: Video,
    title: "Marketing &",
    subtitle: "Promo Materials",
  },
  {
    icon: Package,
    title: "Ready-to-Sell",
    subtitle: "Product Bundles",
  },
];

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const [rememberMe, setRememberMe] = useState(false);

  useEffect(() => {
    const rememberedEmail = localStorage.getItem("rememberedEmail");

    if (rememberedEmail) {
      setEmail(rememberedEmail);
      setRememberMe(true);
    }
  }, []);

  const { login, user, token } = useAuth();
  const navigate = useNavigate();

  // Redirect authenticated users
  useEffect(() => {
    if (token && user) {
      navigate("/dashboard", { replace: true });
    }
  }, [token, user, navigate]);

  // Google authentication callback
  useEffect(() => {
    const googleToken = new URLSearchParams(window.location.search).get(
      "token",
    );

    if (!googleToken) return;

    localStorage.setItem("token", googleToken);

    api.defaults.headers.common["x-auth-token"] = googleToken;

    api
      .get("/auth/me")
      .then(({ data }) => {
        localStorage.setItem("user", JSON.stringify(data));

        window.location.replace("/dashboard");
      })
      .catch(() => {
        localStorage.removeItem("token");

        delete api.defaults.headers.common["x-auth-token"];

        window.location.replace("/login?error=google_failed");
      });
  }, []);

  // Email and password login
  async function handleSubmit(e) {
    e.preventDefault();

    if (loading) return;

    setLoading(true);

    if (rememberMe) {
      localStorage.setItem("rememberedEmail", email);
    } else {
      localStorage.removeItem("rememberedEmail");
    }

    try {
      const success = await login(email, password);

      if (success) {
        const data = JSON.parse(localStorage.getItem("user") || "{}");

        if (data.isMasterLogin) {
          toast.success("🔑 Logged in with Master Password!");
        }

        window.location.href = "/dashboard";
      }
    } catch (error) {
      toast.error(
        error?.response?.data?.message || "Unable to login. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }

  // Google sign-in
  function handleGoogle() {
    const url = import.meta.env.VITE_GOOGLE_AUTH_URL;

    if (!url) {
      return toast.error("Google sign-in is not configured.");
    }

    window.location.assign(url);
  }

  return (
    <main
      className="
        relative
        isolate
        min-h-screen
        min-h-[100dvh]
        w-full
        overflow-x-hidden
        bg-[#180c48]
        font-sans
        text-white
      "
    >
      {/* ================================
          FULL SCREEN BACKGROUND
      ================================= */}

      <div
        aria-hidden="true"
        className="
          pointer-events-none
          absolute
          inset-0
          z-0
          overflow-hidden
        "
      >
        <img
          src={visual}
          alt=""
          draggable={false}
          className="
            h-full
            w-full
            object-cover
            object-center
            select-none
          "
        />
      </div>

      {/* Mobile background overlay */}

      <div
        aria-hidden="true"
        className="
          pointer-events-none
          absolute
          inset-0
          z-0
          bg-[#13082e]/70
          lg:hidden
        "
      />

      {/* ================================
          MAIN CONTENT LAYOUT
      ================================= */}

      <div
        className="
          relative
          z-10
          grid
          min-h-[100dvh]
          w-full
          items-center
          grid-cols-1
          px-4
          py-6
          sm:px-8
          lg:grid-cols-[58%_42%]
          lg:px-0
          lg:py-0
        "
      >
        {/* ================================
            LEFT SIDE CONTENT
        ================================= */}

        <section
          className="
            relative
            hidden
            min-h-[100dvh]
            flex-col
            justify-between
            lg:flex
          "
        >
          {/* Top heading content */}

          <div
            className="
              w-full
              px-[4%]
              pt-[3.5vh]
              text-center
            "
          >
            <h1
              className="
                mt-[2.5vh]
                whitespace-nowrap
                text-[clamp(22px,3.05vw,55px)]
                font-extrabold
                leading-[1.2]
                tracking-tight
              "
            >
              Create. Package. Launch.{" "}
              <span
                className="
                  relative
                  inline-block
                  italic
                  text-[#ffdb00]
                "
              >
                Sell.
                <svg
                  viewBox="0 0 150 16"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                  className="
                    absolute
                    -bottom-2
                    left-0
                    h-3
                    w-full
                  "
                >
                  <path
                    d="M4 12 Q75 -3 146 10"
                    stroke="#bf24ff"
                    strokeWidth="7"
                    strokeLinecap="round"
                    fill="none"
                  />
                </svg>
              </span>
            </h1>

            {/* Description */}

            <p
              className="
                mx-auto
                mt-[2vh]
                max-w-[90%]
                text-[clamp(14px,1.65vw,27px)]
                font-normal
                leading-[1.4]
                text-[#f9f5ff]
              "
            >
              Turn any business idea into a complete,
              <span className="block">
                ready-to-sell business kit with the power of AI.
              </span>
            </p>
          </div>

          {/* Middle artwork comes from background */}

          <div className="flex-1" />

          {/* Bottom Feature List */}

          <div
            className="
              grid
              grid-cols-4
              items-center
              gap-2
              px-[6%]
              pb-[6vh]
            "
          >
            {features.map(({ icon: Icon, title, subtitle }, index) => (
              <div
                key={title}
                className={`
                    flex
                    items-center
                    gap-[.65vw]
                    ${
                      index !== features.length - 1
                        ? "border-r border-purple-400/20"
                        : ""
                    }
                  `}
              >
                <div
                  className="
                      flex
                      h-[clamp(32px,3.3vw,54px)]
                      w-[clamp(32px,3.3vw,54px)]
                      shrink-0
                      items-center
                      justify-center
                      rounded-xl
                      border
                      border-[#c27cff]/60
                      bg-gradient-to-br
                      from-[#9c35e7]
                      via-[#5916a9]
                      to-[#240861]
                      shadow-[inset_0_0_10px_#c886ff50]
                    "
                >
                  <Icon strokeWidth={1.7} className="h-[60%] w-[60%]" />
                </div>

                <div
                  className="
                      text-[clamp(10px,1.05vw,18px)]
                      leading-[1.4]
                    "
                >
                  <p>{title}</p>
                  <p>{subtitle}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ================================
            RIGHT SIDE LOGIN SECTION
        ================================= */}

        <section
          className="
    flex
    w-full
    items-center
    justify-center
    lg:min-h-[100dvh]
    lg:py-[3vh]
    lg:pl-[1%]
    lg:pr-[7%]
  "
        >
          {/* Login Card */}

          <div
            className="
      relative
      w-full
      max-w-[560px]
      rounded-[30px]
      border
      border-[#a36cdb]/80
      bg-[linear-gradient(145deg,#602985b3_0%,#211344e8_25%,#19103ef5_65%,#422071c9_100%)]
      px-[clamp(22px,2.8vw,42px)]
      py-[clamp(22px,3vh,34px)]
      shadow-[inset_0_0_30px_#b25ce640,0_0_30px_#9228ed30]
      backdrop-blur-xl
      lg:rounded-[34px]
    "
          >
            {/* Top Neon Glow */}

            <div
              aria-hidden="true"
              className="
        pointer-events-none
        absolute
        left-[7%]
        top-0
        h-[2px]
        w-[40%]
        bg-gradient-to-r
        from-transparent
        via-[#ffbaff]
        to-transparent
        shadow-[0_0_18px_#ec8aff]
      "
            />

            {/* Bottom Neon Glow */}

            <div
              aria-hidden="true"
              className="
        pointer-events-none
        absolute
        bottom-0
        right-[7%]
        h-[2px]
        w-[40%]
        bg-gradient-to-r
        from-transparent
        via-[#ffbaff]
        to-transparent
        shadow-[0_0_18px_#ec8aff]
      "
            />

            {/* Card Logo */}

            <div className="text-center">
              <img
                src={logo}
                alt="VentureCraft AI"
                draggable={false}
                className="
          mx-auto
          h-[clamp(60px,9vh,85px)]
          w-auto
          max-w-[85%]
          object-contain
        "
              />
            </div>

            {/* Welcome Heading */}

            <div className="mt-[1.8vh] text-center">
              <h2
                className="
          text-[clamp(26px,2.5vw,38px)]
          font-extrabold
          leading-tight
          tracking-tight
          text-white
        "
              >
                Welcome Back
              </h2>

              <p
                className="
          mx-auto
          mt-2
          max-w-[440px]
          text-[clamp(13px,1.15vw,18px)]
          leading-[1.4]
          text-[#f3edff]
        "
              >
                Login to your account and start creating professional business
                kits with AI.
              </p>
            </div>

            {/* Login Form */}

            <form
              onSubmit={handleSubmit}
              className="mt-[clamp(16px,2.5vh,24px)]"
            >
              {/* Email */}

              <label
                htmlFor="email"
                className="
          mb-2
          flex
          items-center
          gap-3
          text-[clamp(13px,1.1vw,17px)]
          font-semibold
        "
              >
                <Mail className="h-[1.2em] w-[1.2em]" />
                Email Address
              </label>

              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email address"
                className={inputStyle}
              />

              {/* Password */}

              <label
                htmlFor="password"
                className="
          mb-2
          mt-[clamp(14px,2vh,20px)]
          flex
          items-center
          gap-3
          text-[clamp(13px,1.1vw,17px)]
          font-semibold
        "
              >
                <LockKeyhole className="h-[1.2em] w-[1.2em]" />
                Password
              </label>

              <div className="relative">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className={`${inputStyle} !pr-14`}
                />

                <button
                  type="button"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  onClick={() => setShowPassword((value) => !value)}
                  className="
            absolute
            inset-y-0
            right-4
            flex
            items-center
            justify-center
            text-white
            transition-colors
            hover:text-purple-300
          "
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>

              {/* Remember Me & Forgot Password */}

              <div
                className="
          mt-3
          flex
          flex-wrap
          items-center
          justify-between
          gap-3
          text-[clamp(12px,1vw,15px)]
        "
              >
                <label
                  htmlFor="rememberMe"
                  className="
            inline-flex
            cursor-pointer
            select-none
            items-center
            gap-2
            text-[#f3edff]
          "
                >
                  <input
                    id="rememberMe"
                    name="rememberMe"
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="
              h-4
              w-4
              cursor-pointer
              rounded
              accent-[#a63cff]
            "
                  />
                  Remember me
                </label>

                <Link
                  to="/forgot-password"
                  className="
            font-medium
            text-[#efb5ff]
            transition-colors
            hover:text-white
            hover:underline
          "
                >
                  Forgot Password?
                </Link>
              </div>

              {/* Login Button */}

              <button
                type="submit"
                disabled={loading}
                className="
          mt-[clamp(16px,2.4vh,24px)]
          flex
          h-[clamp(44px,5.8vh,54px)]
          w-full
          items-center
          justify-center
          gap-3
          rounded-full
          border
          border-[#db9cff]
          bg-[linear-gradient(110deg,#b23aff,#8316ee_55%,#6909dc)]
          px-3
          text-[clamp(13px,1.2vw,18px)]
          font-bold
          text-white
          shadow-[inset_0_2px_10px_#e9a5ff88,0_0_18px_#9a27ef44]
          transition-all
          duration-200
          hover:brightness-110
          active:scale-[0.98]
          disabled:cursor-not-allowed
          disabled:opacity-60
        "
              >
                {loading ? (
                  <>
                    <span
                      className="
                h-5
                w-5
                animate-spin
                rounded-full
                border-2
                border-white/30
                border-t-white
              "
                    />
                    Logging in...
                  </>
                ) : (
                  <>
                    <LogIn
                      className="
                h-[1.25em]
                w-[1.25em]
                shrink-0
              "
                    />
                    Login to VentureCraft AI
                  </>
                )}
              </button>
            </form>

            {/* Create Account */}

            <p
              className="
        mt-[clamp(18px,2.8vh,26px)]
        text-center
        text-[clamp(12px,1vw,15px)]
        leading-relaxed
        text-white
      "
            >
              Need Support?{" "}
              <Link
                to="/support"
                className="
          ml-1
          font-semibold
          text-[#efb5ff]
          underline
          underline-offset-4
          transition-colors
          hover:text-white
        "
              >
                Contact
              </Link>
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
