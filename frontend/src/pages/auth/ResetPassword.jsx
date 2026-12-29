
import React, { useState, useEffect } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import api from "../../services/api";
import toast from "react-hot-toast";

import visual from "../../assets/login-img.webp";
import logo from "../../assets/nav-logo.png";

import {
  ArrowRight,
  ArrowLeft,
  Eye,
  EyeOff,
  LockKeyhole,
  Layers3,
  PenTool,
  Video,
  Package,
  XCircle,
  Clock,
  Loader2,
} from "lucide-react";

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

const buttonStyle = `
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

export default function ResetPassword() {
  const { token } = useParams();
  const navigate = useNavigate();

  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [valid, setValid] = useState(false);
  const [checking, setChecking] = useState(true);

  // Verify password reset token

  useEffect(() => {
    let active = true;

    const verifyToken = async () => {
      setChecking(true);
      setValid(false);

      try {
        await api.get(`/password/verify/${token}`);

        if (active) {
          setValid(true);
        }
      } catch {
        if (active) {
          setValid(false);
        }
      } finally {
        if (active) {
          setChecking(false);
        }
      }
    };

    verifyToken();

    return () => {
      active = false;
    };
  }, [token]);

  // Reset password

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading || checking || !valid) return;

    if (password.length < 6) {
      return toast.error(
        "Password must be at least 6 characters long."
      );
    }

    setLoading(true);

    try {
      await api.post("/password/reset", {
        token,
        password,
      });

      toast.success("Password reset successful!");

      navigate("/login");
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Failed to reset password."
      );
    } finally {
      setLoading(false);
    }
  };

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

      {/* Mobile Background Overlay */}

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
          {/* Top Heading */}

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
                ready-to-sell business kit with the
                power of AI.
              </span>
            </p>
          </div>

          {/* Middle Background Artwork */}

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
            {features.map(
              ({ icon: Icon, title, subtitle }, index) => (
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
                    <Icon
                      strokeWidth={1.7}
                      className="h-[60%] w-[60%]"
                    />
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
              )
            )}
          </div>
        </section>

        {/* ================================
            RIGHT SIDE RESET PASSWORD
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
          {/* Reset Password Card */}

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

            {/* ================================
                STATE 1: VERIFYING RESET LINK
            ================================= */}

            {checking ? (
              <div
                role="status"
                className="mt-5 text-center"
              >
                <div
                  className="
                    mx-auto
                    mb-5
                    flex
                    h-[72px]
                    w-[72px]
                    items-center
                    justify-center
                    rounded-full
                    border
                    border-purple-400/40
                    bg-purple-500/15
                    shadow-[0_0_25px_#a855f730]
                  "
                >
                  <Loader2
                    size={34}
                    className="animate-spin text-[#dda5ff]"
                  />
                </div>

                <h2
                  className="
                    text-[clamp(26px,2.5vw,38px)]
                    font-extrabold
                    leading-tight
                    tracking-tight
                    text-white
                  "
                >
                  Verifying Link...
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
                  Please wait while we verify your
                  password reset link.
                </p>
              </div>
            ) : !valid ? (

              /* ================================
                  STATE 2: INVALID RESET LINK
              ================================= */

              <div className="mt-5 text-center">
                <div
                  className="
                    mx-auto
                    mb-5
                    flex
                    h-[72px]
                    w-[72px]
                    items-center
                    justify-center
                    rounded-full
                    border
                    border-red-400/40
                    bg-red-500/10
                    shadow-[0_0_25px_#ef444425]
                  "
                >
                  <XCircle
                    size={36}
                    className="text-red-400"
                  />
                </div>

                <h2
                  className="
                    text-[clamp(26px,2.5vw,38px)]
                    font-extrabold
                    leading-tight
                    tracking-tight
                    text-white
                  "
                >
                  Invalid Link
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
                  This password reset link has expired
                  or is invalid.
                </p>

                {/* Expiration Notice */}

                <div
                  className="
                    mt-5
                    flex
                    w-full
                    items-center
                    justify-center
                    gap-2
                    rounded-xl
                    border
                    border-amber-400/30
                    bg-amber-500/10
                    px-3
                    py-3
                    text-[clamp(12px,1vw,14px)]
                    text-amber-200
                  "
                >
                  <Clock
                    size={17}
                    className="shrink-0"
                  />

                  Reset links expire after 1 hour.
                </div>

                <Link
                  to="/forgot-password"
                  className={buttonStyle}
                >
                  <ArrowLeft size={20} />

                  Request New Link
                </Link>

                <p
                  className="
                    mt-[clamp(18px,2.8vh,26px)]
                    text-center
                    text-[clamp(12px,1vw,15px)]
                    leading-relaxed
                    text-white
                  "
                >
                  Remembered it?{" "}

                  <Link
                    to="/login"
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
                    Back to Sign In
                  </Link>
                </p>
              </div>
            ) : (

              /* ================================
                  STATE 3: VALID RESET FORM
              ================================= */

              <>
                {/* Reset Heading */}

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
                    Set New Password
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
                    Create a new password to securely
                    access your VentureCraft AI account.
                  </p>
                </div>

                {/* Reset Password Form */}

                <form
                  onSubmit={handleSubmit}
                  autoComplete="on"
                  className="
                    mt-[clamp(16px,2.5vh,24px)]
                  "
                >
                  {/* New Password Label */}

                  <label
                    htmlFor="password"
                    className="
                      mb-2
                      flex
                      items-center
                      gap-3
                      text-[clamp(13px,1.1vw,17px)]
                      font-semibold
                    "
                  >
                    <LockKeyhole
                      className="h-[1.2em] w-[1.2em]"
                    />

                    New Password
                  </label>

                  {/* Password Input */}

                  <div className="relative">
                    <input
                      id="password"
                      name="password"
                      type={
                        showPassword ? "text" : "password"
                      }
                      autoComplete="new-password"
                      required
                      minLength={6}
                      value={password}
                      onChange={(e) =>
                        setPassword(e.target.value)
                      }
                      placeholder="Enter your new password"
                      className={`${inputStyle} !pr-14`}
                    />

                    {/* Show / Hide Password */}

                    <button
                      type="button"
                      aria-label={
                        showPassword
                          ? "Hide password"
                          : "Show password"
                      }
                      onClick={() =>
                        setShowPassword((value) => !value)
                      }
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
                      {showPassword ? (
                        <EyeOff size={20} />
                      ) : (
                        <Eye size={20} />
                      )}
                    </button>
                  </div>

                  {/* Password Requirements */}

                  <p
                    className="
                      mt-2
                      text-[clamp(11px,1vw,14px)]
                      leading-[1.4]
                      text-[#c9b8e6]
                    "
                  >
                    Password must be at least 6
                    characters long.
                  </p>

                  {/* Reset Password Button */}

                  <button
                    type="submit"
                    disabled={loading}
                    className={buttonStyle}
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

                        Resetting...
                      </>
                    ) : (
                      <>
                        <LockKeyhole
                          className="
                            h-[1.25em]
                            w-[1.25em]
                            shrink-0
                          "
                        />

                        Reset Password

                        <ArrowRight
                          className="h-[1.2em] w-[1.2em]"
                        />
                      </>
                    )}
                  </button>
                </form>

                {/* Back to Login */}

                <p
                  className="
                    mt-[clamp(18px,2.8vh,26px)]
                    text-center
                    text-[clamp(12px,1vw,15px)]
                    leading-relaxed
                    text-white
                  "
                >
                  Remembered it?{" "}

                  <Link
                    to="/login"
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
                    Back to Sign In
                  </Link>
                </p>
              </>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
