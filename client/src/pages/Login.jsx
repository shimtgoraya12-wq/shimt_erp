// import { memo, forwardRef, useState, useCallback } from "react";
// import { useForm } from "react-hook-form";
// import { Loader2, Eye, EyeOff, User, Lock, GraduationCap } from "lucide-react";
// import { useLogin } from "../hooks/Authservice";
// import ForgotPasswordModal from "../components/Forgotpassword";

// import bgImage from "../assets/bgimage4.jpeg";
// import logo2 from "../assets/logou.webp";
// const getLoginErrorMessage = (error) => {
//   // No response at all — network down, server unreachable, CORS block, etc.
//   if (!error?.response) {
//     return "server failed please try again";
//   }

//   const status = error.response.status;
//   const backendMessage = error.response.data?.message;

//   if (status === 401) {
//     return backendMessage || "Invalid Login ID or Password.";
//   }

//   if (status === 400) {
//     return backendMessage || "Login ID and Password are required.";
//   }

//   if (status >= 500) {
//     return "Server error. Please try again in a moment.";
//   }

//   return backendMessage || "Something went wrong. Please try again.";
// };
// const FormInput = memo(
//   forwardRef(({ label, id, error, icon: Icon, ...rest }, ref) => (
//     <div className="flex flex-col gap-1.5 w-full">
//       <label htmlFor={id} className="text-sm font-semibold text-white/90 ml-1">
//         {label}
//       </label>
//       <div className="relative group">
//         <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/50 group-focus-within:text-blue-400 transition-colors">
//           <Icon size={18} />
//         </div>
//         <input
//           id={id}
//           ref={ref}
//           className={`w-full rounded-xl border bg-black/40 backdrop-blur-md px-11 py-3 text-white placeholder:text-white/30 outline-none transition-all focus:ring-2 focus:ring-blue-500/50 focus:border-blue-400 ${
//             error
//               ? "border-red-500/50"
//               : "border-white/20 hover:border-white/40"
//           }`}
//           {...rest}
//         />
//       </div>
//       {error && (
//         <p className="text-xs font-medium text-red-400 ml-1">{error}</p>
//       )}
//     </div>
//   )),
// );
// FormInput.displayName = "FormInput";

// const PasswordInput = memo(
//   forwardRef(({ label, id, error, ...rest }, ref) => {
//     const [visible, setVisible] = useState(false);
//     const toggle = useCallback(() => setVisible((v) => !v), []);
//     return (
//       <div className="flex flex-col gap-1.5 w-full">
//         <label
//           htmlFor={id}
//           className="text-sm font-semibold text-white/90 ml-1"
//         >
//           {label}
//         </label>
//         <div className="relative group">
//           <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/50 group-focus-within:text-blue-400 transition-colors">
//             <Lock size={18} />
//           </div>
//           <input
//             id={id}
//             ref={ref}
//             type={visible ? "text" : "password"}
//             className={`w-full rounded-xl border bg-black/40 backdrop-blur-md px-11 py-3 pr-12 text-white placeholder:text-white/30 outline-none transition-all focus:ring-2 focus:ring-blue-500/50 focus:border-blue-400 ${
//               error
//                 ? "border-red-500/50"
//                 : "border-white/20 hover:border-white/40"
//             }`}
//             {...rest}
//           />
//           <button
//             type="button"
//             onClick={toggle}
//             className="absolute right-3.5 top-1/2 -translate-y-1/2 text-white/40 hover:text-white transition-colors"
//           >
//             {visible ? <EyeOff size={18} /> : <Eye size={18} />}
//           </button>
//         </div>
//         {error && (
//           <p className="text-xs font-medium text-red-400 ml-1">{error}</p>
//         )}
//       </div>
//     );
//   }),
// );
// PasswordInput.displayName = "PasswordInput";

// const Login = () => {
//   const {
//     register,
//     handleSubmit,
//     formState: { errors },
//   } = useForm({
//     mode: "onTouched",
//     defaultValues: { loginId: "", password: "" },
//   });

//   const { mutate, isPending, error: loginError } = useLogin();
//   const [isForgotOpen, setIsForgotOpen] = useState(false);

//   const onSubmit = useCallback(
//     (formData) => {
//       if (isPending) return;
//       mutate({ loginId: formData.loginId.trim(), password: formData.password });
//     },
//     [isPending, mutate],
//   );

//   return (
//     <div className="relative min-h-screen w-full flex items-center justify-center overflow-hidden font-sans">
//       {/* Background with Dark Overlay */}
//       <div
//         className="absolute inset-0 z-0 bg-cover bg-center bg-no-repeat"
//         style={{ backgroundImage: `url(${bgImage})` }}
//       >
//         <div className="absolute inset-0 bg-black/60 backdrop-blur-[2px]" />
//       </div>

//       <div className="relative z-10 w-full max-w-[1200px] px-6 py-12 flex flex-col lg:flex-row items-center justify-between gap-12">
//         {/* Left Side: Branding (Visible properly on Desktop, stacked on Mobile) */}
//         <div className="flex flex-col items-center lg:items-start text-center lg:text-left text-white max-w-xl">
//           <div className="flex items-center gap-4 mb-6">
//             <img
//               src={logo2}
//               alt="Logo"
//               className="h-16 w-auto drop-shadow-xl lg:h-24 transition-transform hover:scale-105"
//             />
//           </div>

//           <h1 className="text-3xl md:text-3xl lg:text-4xl font-black mb-4 leading-tight drop-shadow-md">
//             Shree Hanumat <span className="text-blue-500">Institute</span> of
//             Management & Technology
//           </h1>

//           <p className="text-sm md:text-base text-white/70 font-medium tracking-wide max-w-lg">
//             Enriching Minds, Enriching The World. Sign in to access your
//             comprehensive academic and administrative dashboard.
//           </p>
//         </div>

//         {/* Right Side: Login Card */}
//         <div className="w-full max-w-md">
//           <div className="bg-gray-200/10 backdrop-blur-xl border border-white/10 rounded-[2.5rem] shadow-2xl p-8 sm:p-10">
//             <div className="mb-8 text-center">
//               <h3 className="text-3xl font-bold text-white mb-2 tracking-tight">
//                 Welcome Back
//               </h3>
//               <p className="text-white/50 text-sm">
//                 Please enter your login credentials
//               </p>
//             </div>

//             {loginError && (
//               <div className="mb-6 rounded-xl border border-red-500/50 bg-red-500/10 px-4 py-3 text-sm font-medium text-red-400 text-center">
//                 {getLoginErrorMessage(loginError)}
//               </div>
//             )}

//             <form
//               onSubmit={handleSubmit(onSubmit)}
//               className="flex flex-col gap-6"
//             >
//               <FormInput
//                 id="loginId"
//                 label="Login ID"
//                 type="text"
//                 icon={User}
//                 placeholder="Enter User ID"
//                 error={errors.loginId?.message}
//                 {...register("loginId", { required: "User ID is required" })}
//               />

//               <PasswordInput
//                 id="password"
//                 label="Password"
//                 placeholder="••••••••"
//                 error={errors.password?.message}
//                 {...register("password", { required: "Password is required" })}
//               />

//               <div className="flex justify-end -mt-2">
//                 <button
//                   type="button"
//                   onClick={() => setIsForgotOpen(true)}
//                   className="text-xs font-bold text-blue-400 hover:text-blue-300 transition-colors"
//                 >
//                   Forgot Password?
//                 </button>
//               </div>

//               <button
//                 type="submit"
//                 disabled={isPending}
//                 className="group mt-2 relative flex items-center justify-center rounded-xl bg-blue-600 px-4 py-4 text-sm font-bold text-white shadow-xl shadow-blue-900/20 transition-all hover:bg-blue-700 hover:scale-[1.02] active:scale-[0.98] disabled:bg-blue-800"
//               >
//                 {isPending ? (
//                   <Loader2 className="animate-spin" size={18} />
//                 ) : (
//                   "SIGN IN TO YOUR DASHBOARD"
//                 )}
//               </button>
//             </form>

//             <div className="mt-8 text-center">
//               <p className="text-[10px] text-white/30 uppercase tracking-[0.2em] font-bold mb-2">
//                 College ERP Portal
//               </p>
//               <p className="text-[10px] text-white/20">
//                 Authorized Personnel Only. All activities are logged.
//               </p>
//             </div>
//           </div>
//         </div>
//       </div>

//       <ForgotPasswordModal
//         isOpen={isForgotOpen}
//         onClose={() => setIsForgotOpen(false)}
//       />
//     </div>
//   );
// };

// export default memo(Login);

import {
  memo,
  forwardRef,
  useState,
  useCallback,
  useEffect,
  useRef,
} from "react";
import { useForm } from "react-hook-form";
import {
  Loader2,
  Eye,
  EyeOff,
  User,
  Lock,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";
import { useLogin } from "../hooks/Authservice";
import ForgotPasswordModal from "../components/Forgotpassword";

import bgImage from "../assets/bgimage4.jpeg";
import logo2 from "../assets/logou.webp";

/* ------------------------------ Error text ------------------------------- */

const getLoginErrorMessage = (error) => {
  // No response at all — network down, server unreachable, CORS block, etc.
  if (!error?.response) {
    return "Server failed. Please try again.";
  }

  const status = error.response.status;
  const backendMessage = error.response.data?.message;

  if (status === 401) {
    return backendMessage || "Invalid Login ID or Password.";
  }
  if (status === 400) {
    return backendMessage || "Login ID and Password are required.";
  }
  if (status === 429) {
    return backendMessage || "Too many attempts. Please wait and try again.";
  }
  if (status >= 500) {
    return "Server error. Please try again in a moment.";
  }
  return backendMessage || "Something went wrong. Please try again.";
};

/* ---------------------------- Captcha helpers ---------------------------- */

// No 0/O, 1/I to avoid confusing characters
const CAPTCHA_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const CAPTCHA_LENGTH = 5;
const CAPTCHA_W = 132;
const CAPTCHA_H = 40;

const randomInt = (max) => {
  const arr = new Uint32Array(1);
  window.crypto.getRandomValues(arr);
  return arr[0] % max;
};

const generateCaptcha = () =>
  Array.from(
    { length: CAPTCHA_LENGTH },
    () => CAPTCHA_CHARS[randomInt(CAPTCHA_CHARS.length)],
  ).join("");

const CaptchaCanvas = memo(({ text }) => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Crisp rendering on high-DPI screens
    const dpr = window.devicePixelRatio || 1;
    canvas.width = CAPTCHA_W * dpr;
    canvas.height = CAPTCHA_H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const w = CAPTCHA_W;
    const h = CAPTCHA_H;

    // background
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, "#e2e8f0");
    grad.addColorStop(1, "#cbd5e1");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // noise curves
    for (let i = 0; i < 5; i++) {
      ctx.strokeStyle = `rgba(${randomInt(150)},${randomInt(150)},${randomInt(150)},0.5)`;
      ctx.lineWidth = 1 + Math.random();
      ctx.beginPath();
      ctx.moveTo(randomInt(w), randomInt(h));
      ctx.bezierCurveTo(
        randomInt(w),
        randomInt(h),
        randomInt(w),
        randomInt(h),
        randomInt(w),
        randomInt(h),
      );
      ctx.stroke();
    }

    // characters
    const step = w / (text.length + 1);
    ctx.textBaseline = "middle";
    ctx.textAlign = "center";
    [...text].forEach((ch, i) => {
      ctx.save();
      ctx.font = `bold ${22 + randomInt(6)}px monospace`;
      ctx.fillStyle = `rgb(${randomInt(100)},${randomInt(100)},${randomInt(140)})`;
      ctx.translate(step * (i + 1), h / 2 + (randomInt(8) - 4));
      ctx.rotate(((randomInt(44) - 22) * Math.PI) / 180);
      ctx.fillText(ch, 0, 0);
      ctx.restore();
    });

    // noise dots
    for (let i = 0; i < 45; i++) {
      ctx.fillStyle = `rgba(${randomInt(200)},${randomInt(200)},${randomInt(200)},0.6)`;
      ctx.beginPath();
      ctx.arc(randomInt(w), randomInt(h), Math.random() * 1.4, 0, 2 * Math.PI);
      ctx.fill();
    }
  }, [text]);

  return (
    <canvas
      ref={canvasRef}
      style={{ width: CAPTCHA_W, height: CAPTCHA_H }}
      className="rounded-lg select-none pointer-events-none"
      role="img"
      aria-label="Captcha image. Type the characters shown."
      onContextMenu={(e) => e.preventDefault()}
    />
  );
});
CaptchaCanvas.displayName = "CaptchaCanvas";

/* ------------------------------- Inputs ---------------------------------- */

const inputBase =
  "w-full rounded-xl border bg-black/40 backdrop-blur-md pl-10 pr-3 py-2 text-sm text-white placeholder:text-white/30 outline-none transition-all focus:ring-2 focus:ring-blue-500/50 focus:border-blue-400 disabled:opacity-60";

const FormInput = memo(
  forwardRef(
    ({ label, id, error, icon: Icon, hideLabel = false, ...rest }, ref) => (
      <div className="flex flex-col gap-1 w-full">
        <label
          htmlFor={id}
          className={
            hideLabel
              ? "sr-only"
              : "text-xs sm:text-sm font-semibold text-white/90 ml-1"
          }
        >
          {label}
        </label>
        <div className="relative group">
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-white/50 group-focus-within:text-blue-400 transition-colors">
            <Icon size={16} aria-hidden="true" />
          </div>
          <input
            id={id}
            ref={ref}
            aria-invalid={error ? "true" : "false"}
            aria-describedby={error ? `${id}-error` : undefined}
            className={`${inputBase} ${
              error
                ? "border-red-500/50"
                : "border-white/20 hover:border-white/40"
            }`}
            {...rest}
          />
        </div>
        {error && (
          <p
            id={`${id}-error`}
            role="alert"
            className="text-[11px] font-medium text-red-400 ml-1"
          >
            {error}
          </p>
        )}
      </div>
    ),
  ),
);
FormInput.displayName = "FormInput";

const PasswordInput = memo(
  forwardRef(({ label, id, error, ...rest }, ref) => {
    const [visible, setVisible] = useState(false);
    const toggle = useCallback(() => setVisible((v) => !v), []);
    return (
      <div className="flex flex-col gap-1 w-full">
        <label
          htmlFor={id}
          className="text-xs sm:text-sm font-semibold text-white/90 ml-1"
        >
          {label}
        </label>
        <div className="relative group">
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-white/50 group-focus-within:text-blue-400 transition-colors">
            <Lock size={16} aria-hidden="true" />
          </div>
          <input
            id={id}
            ref={ref}
            type={visible ? "text" : "password"}
            aria-invalid={error ? "true" : "false"}
            aria-describedby={error ? `${id}-error` : undefined}
            className={`${inputBase} pr-10 ${
              error
                ? "border-red-500/50"
                : "border-white/20 hover:border-white/40"
            }`}
            {...rest}
          />
          <button
            type="button"
            onClick={toggle}
            aria-label={visible ? "Hide password" : "Show password"}
            aria-pressed={visible}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white transition-colors"
          >
            {visible ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        </div>
        {error && (
          <p
            id={`${id}-error`}
            role="alert"
            className="text-[11px] font-medium text-red-400 ml-1"
          >
            {error}
          </p>
        )}
      </div>
    );
  }),
);
PasswordInput.displayName = "PasswordInput";

/* -------------------------------- Login ---------------------------------- */

const Login = () => {
  const {
    register,
    handleSubmit,
    resetField,
    formState: { errors },
  } = useForm({
    mode: "onTouched",
    defaultValues: { loginId: "", password: "", captcha: "" },
  });

  const { mutate, isPending, error: loginError } = useLogin();
  const [isForgotOpen, setIsForgotOpen] = useState(false);
  const [captchaText, setCaptchaText] = useState(generateCaptcha);

  const refreshCaptcha = useCallback(() => {
    setCaptchaText(generateCaptcha());
    resetField("captcha", { defaultValue: "" });
  }, [resetField]);

  const onSubmit = useCallback(
    (formData) => {
      if (isPending) return;
      mutate(
        { loginId: formData.loginId.trim(), password: formData.password },
        {
          // fresh captcha after every failed attempt
          onError: refreshCaptcha,
        },
      );
    },
    [isPending, mutate, refreshCaptcha],
  );

  return (
    // h-dvh keeps everything in one screen (handles mobile browser bars).
    // overflow-y-auto + my-auto below only kicks in on extremely short screens
    // so nothing is ever cut off.
    <div className="relative h-dvh w-full overflow-x-hidden overflow-y-auto font-sans">
      {/* Background with Dark Overlay */}
      <div
        className="fixed inset-0 z-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: `url(${bgImage})` }}
      >
        <div className="absolute inset-0 bg-black/60 backdrop-blur-[2px]" />
      </div>

      <div className="relative z-10 flex min-h-full w-full items-center justify-center">
        <div className="w-full max-w-[1200px] px-4 sm:px-6 py-4 flex flex-col lg:flex-row items-center justify-between gap-4 sm:gap-6 lg:gap-12">
          {/* Left Side: Branding */}
          <div className="flex flex-col items-center lg:items-start text-center lg:text-left text-white max-w-xl">
            <div className="flex items-center gap-4 mb-2 sm:mb-4">
              <img
                src={logo2}
                alt="Shree Hanumat Institute logo"
                className="h-10 sm:h-14 w-auto drop-shadow-xl lg:h-20 transition-transform hover:scale-105"
              />
            </div>

            <h1 className="text-lg sm:text-2xl lg:text-4xl font-black mb-1 sm:mb-3 leading-tight drop-shadow-md">
              Shree Hanumat <span className="text-blue-500">Institute</span> of
              Management & Technology
            </h1>

            <p className="hidden sm:block text-xs md:text-base text-white/70 font-medium tracking-wide max-w-lg">
              Enriching Minds, Enriching The World. Sign in to access your
              comprehensive academic and administrative dashboard.
            </p>
          </div>

          {/* Right Side: Login Card */}
          <div className="w-full max-w-sm sm:max-w-md">
            <div className="bg-gray-200/10 backdrop-blur-xl border border-white/10 rounded-3xl shadow-2xl p-5 sm:p-7">
              <div className="mb-3 sm:mb-5 text-center">
                <h2 className="text-xl sm:text-2xl font-bold text-white mb-0.5 tracking-tight">
                  Welcome Back
                </h2>
                <p className="text-white/50 text-xs sm:text-sm">
                  Please enter your login credentials
                </p>
              </div>

              {loginError && (
                <div
                  role="alert"
                  className="mb-3 rounded-xl border border-red-500/50 bg-red-500/10 px-3 py-2 text-xs sm:text-sm font-medium text-red-400 text-center"
                >
                  {getLoginErrorMessage(loginError)}
                </div>
              )}

              <form
                onSubmit={handleSubmit(onSubmit)}
                noValidate
                className="flex flex-col gap-3 sm:gap-4"
              >
                <FormInput
                  id="loginId"
                  label="Login ID"
                  type="text"
                  icon={User}
                  placeholder="Enter User ID"
                  autoComplete="username"
                  maxLength={64}
                  disabled={isPending}
                  error={errors.loginId?.message}
                  {...register("loginId", {
                    required: "User ID is required",
                    validate: (v) => v.trim() !== "" || "User ID is required",
                  })}
                />

                <PasswordInput
                  id="password"
                  label="Password"
                  placeholder="••••••••"
                  autoComplete="current-password"
                  maxLength={128}
                  disabled={isPending}
                  error={errors.password?.message}
                  {...register("password", {
                    required: "Password is required",
                  })}
                />

                {/* Captcha */}
                <div className="flex flex-col gap-1.5 w-full">
                  <span className="text-xs sm:text-sm font-semibold text-white/90 ml-1">
                    Captcha
                  </span>
                  <div className="flex items-center gap-2">
                    <CaptchaCanvas text={captchaText} />
                    <button
                      type="button"
                      onClick={refreshCaptcha}
                      disabled={isPending}
                      title="Refresh captcha"
                      aria-label="Refresh captcha"
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/20 bg-black/40 text-white/60 transition-all hover:border-white/40 hover:text-white active:scale-95 disabled:opacity-60"
                    >
                      <RefreshCw size={15} />
                    </button>
                  </div>
                  <FormInput
                    id="captcha"
                    label="Enter captcha"
                    hideLabel
                    type="text"
                    icon={ShieldCheck}
                    placeholder="Enter the characters above"
                    autoComplete="off"
                    autoCapitalize="characters"
                    autoCorrect="off"
                    spellCheck={false}
                    maxLength={CAPTCHA_LENGTH}
                    disabled={isPending}
                    error={errors.captcha?.message}
                    {...register("captcha", {
                      required: "Please enter the captcha",
                      validate: (value) =>
                        value.trim().toUpperCase() === captchaText ||
                        "Captcha does not match. Try again.",
                    })}
                  />
                </div>

                <div className="flex justify-end -mt-1">
                  <button
                    type="button"
                    onClick={() => setIsForgotOpen(true)}
                    className="text-xs font-bold text-blue-400 hover:text-blue-300 transition-colors"
                  >
                    Forgot Password?
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={isPending}
                  aria-busy={isPending}
                  className="group relative flex items-center justify-center rounded-xl bg-blue-600 px-4 py-3 text-xs sm:text-sm font-bold text-white shadow-xl shadow-blue-900/20 transition-all hover:bg-blue-700 active:scale-[0.98] disabled:bg-blue-800 disabled:cursor-not-allowed"
                >
                  {isPending ? (
                    <Loader2
                      className="animate-spin"
                      size={18}
                      aria-label="Signing in"
                    />
                  ) : (
                    "SIGN IN TO YOUR DASHBOARD"
                  )}
                </button>
              </form>

              <div className="mt-4 sm:mt-5 text-center">
                <p className="text-[10px] text-white/30 uppercase tracking-[0.2em] font-bold mb-1">
                  College ERP Portal
                </p>
                <p className="text-[10px] text-white/20">
                  Authorized Personnel Only. All activities are logged.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <ForgotPasswordModal
        isOpen={isForgotOpen}
        onClose={() => setIsForgotOpen(false)}
      />
    </div>
  );
};

export default memo(Login);