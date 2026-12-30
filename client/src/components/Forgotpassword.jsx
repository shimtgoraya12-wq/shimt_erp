import {
  memo,
  forwardRef,
  useState,
  useEffect,
  useCallback,
  useRef,
} from "react";
import { useForm } from "react-hook-form";
import { useMutation } from "@tanstack/react-query";
import { X, Loader2, Mail, KeyRound, CheckCircle2 } from "lucide-react";
import api from "../hooks/Authservice";
import { API_PATHS } from "../apipath";

const OTP_RESEND_SECONDS = 60;

/* --------------------------------- inputs -------------------------------- */
// same memo + forwardRef pattern as the login inputs — uncontrolled via
// react-hook-form's register, so typing never re-renders the modal shell

const ModalInput = memo(
  forwardRef(({ label, id, error, icon: Icon, ...rest }, ref) => (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium text-neutral-800">
        {label}
      </label>
      <div className="relative">
        {Icon && (
          <Icon
            size={16}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400"
          />
        )}
        <input
          id={id}
          ref={ref}
          aria-invalid={error ? "true" : "false"}
          className={`w-full rounded-lg border bg-white py-2.5 text-neutral-900
            placeholder:text-neutral-400 outline-none transition-colors
            focus:ring-2 focus:ring-blue-500/40 focus:border-blue-600
            ${Icon ? "pl-10 pr-3.5" : "px-3.5"}
            ${error ? "border-red-500" : "border-neutral-300 hover:border-neutral-400"}`}
          {...rest}
        />
      </div>
      {error && <p className="text-xs font-medium text-red-600">{error}</p>}
    </div>
  )),
);
ModalInput.displayName = "ModalInput";

/* ------------------------------ resend timer ------------------------------ */
// ticks every second on its own — isolated so the 1s interval doesn't
// re-render the OTP form / inputs above it

const ResendTimer = memo(({ onResend, isResending }) => {
  const [secondsLeft, setSecondsLeft] = useState(OTP_RESEND_SECONDS);

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const t = setInterval(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearInterval(t);
  }, [secondsLeft]);

  const handleResend = useCallback(() => {
    onResend();
    setSecondsLeft(OTP_RESEND_SECONDS);
  }, [onResend]);

  if (secondsLeft > 0) {
    return (
      <p className="text-xs text-neutral-500">
        Resend OTP in{" "}
        <span className="font-medium text-neutral-700">{secondsLeft}s</span>
      </p>
    );
  }

  return (
    <button
      type="button"
      onClick={handleResend}
      disabled={isResending}
      className="text-xs font-medium text-blue-600 hover:text-blue-700 disabled:text-neutral-400"
    >
      {isResending ? "Sending..." : "Resend OTP"}
    </button>
  );
});
ResendTimer.displayName = "ResendTimer";

/* --------------------------------- step 1 --------------------------------- */

const EmailStep = memo(({ onOtpSent }) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
    getValues,
  } = useForm({ mode: "onTouched", defaultValues: { email: "" } });

  const { mutate, isPending, error } = useMutation({
    mutationKey: ["forgot-password", "send-otp"],
    mutationFn: async (email) => {
      const { data } = await api.post(API_PATHS.FORGOT_PASSWORD_SEND_OTP, {
        email,
      });
      return data;
    },
    retry: 0,
    onSuccess: (data, email) => {
      if (!data?.success) return;
      onOtpSent(email);
    },
  });

  const onSubmit = useCallback(
    (formData) => {
      if (isPending) return;
      mutate(formData.email.trim().toLowerCase());
    },
    [isPending, mutate],
  );

  const serverError =
    error?.response?.data?.message || (error ? "Failed to send OTP." : null);

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="flex flex-col gap-4"
    >
      <p className="text-sm text-neutral-500">
        Enter the email linked to your account. We'll send a 6-digit code to
        reset your password.
      </p>

      {serverError && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm font-medium text-red-700"
        >
          {serverError}
        </div>
      )}

      <ModalInput
        id="fp-email"
        label="Email"
        type="email"
        icon={Mail}
        placeholder="you@example.com"
        autoComplete="email"
        error={errors.email?.message}
        {...register("email", {
          required: "Email is required",
          pattern: {
            value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
            message: "Enter a valid email address",
          },
        })}
      />

      <button
        type="submit"
        disabled={isPending}
        className="mt-1 flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5
          text-sm font-semibold text-white shadow-sm transition-colors
          hover:bg-blue-700 active:bg-blue-800 disabled:bg-blue-400 disabled:cursor-not-allowed"
      >
        {isPending && <Loader2 className="animate-spin" size={16} />}
        {isPending ? "Sending OTP..." : "Send OTP"}
      </button>
    </form>
  );
});
EmailStep.displayName = "EmailStep";

/* --------------------------------- step 2 --------------------------------- */

const ResetStep = memo(({ email, onSuccess }) => {
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm({
    mode: "onTouched",
    defaultValues: { otp: "", newPassword: "", confirmPassword: "" },
  });

  const newPassword = watch("newPassword");

  const { mutate, isPending, error } = useMutation({
    mutationKey: ["forgot-password", "verify-otp"],
    mutationFn: async ({ otp, newPassword }) => {
      const { data } = await api.post(API_PATHS.FORGOT_PASSWORD_VERIFY_OTP, {
        email,
        otp,
        newPassword,
      });
      return data;
    },
    retry: 0,
    onSuccess: (data) => {
      if (!data?.success) return;
      onSuccess();
    },
  });

  const resendOtp = useCallback(async () => {
    try {
      await api.post(API_PATHS.FORGOT_PASSWORD_SEND_OTP, { email });
    } catch {
      // silently ignore — user can retry via the button again
    }
  }, [email]);

  const onSubmit = useCallback(
    (formData) => {
      if (isPending) return;
      mutate({
        otp: formData.otp.trim(),
        newPassword: formData.newPassword.trim(),
      });
    },
    [isPending, mutate],
  );

  const serverError =
    error?.response?.data?.message ||
    (error ? "Failed to reset password." : null);

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="flex flex-col gap-4"
    >
      <p className="text-sm text-neutral-500">
        Enter the code sent to{" "}
        <span className="font-medium text-neutral-800">{email}</span> and choose
        a new password.
      </p>

      {serverError && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm font-medium text-red-700"
        >
          {serverError}
        </div>
      )}

      <ModalInput
        id="fp-otp"
        label="OTP"
        type="text"
        inputMode="numeric"
        icon={KeyRound}
        placeholder="6-digit code"
        maxLength={6}
        error={errors.otp?.message}
        {...register("otp", {
          required: "OTP is required",
          pattern: { value: /^\d{6}$/, message: "OTP must be 6 digits" },
        })}
      />

      <ModalInput
        id="fp-new-password"
        label="New password"
        type="password"
        placeholder="At least 6 characters"
        autoComplete="new-password"
        error={errors.newPassword?.message}
        {...register("newPassword", {
          required: "New password is required",
          minLength: {
            value: 6,
            message: "Password must be at least 6 characters",
          },
        })}
      />

      <ModalInput
        id="fp-confirm-password"
        label="Confirm password"
        type="password"
        placeholder="Re-enter new password"
        autoComplete="new-password"
        error={errors.confirmPassword?.message}
        {...register("confirmPassword", {
          required: "Please confirm your password",
          validate: (value) =>
            value === newPassword || "Passwords do not match",
        })}
      />

      <div className="flex items-center justify-between">
        <ResendTimer onResend={resendOtp} isResending={false} />
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="mt-1 flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5
          text-sm font-semibold text-white shadow-sm transition-colors
          hover:bg-blue-700 active:bg-blue-800 disabled:bg-blue-400 disabled:cursor-not-allowed"
      >
        {isPending && <Loader2 className="animate-spin" size={16} />}
        {isPending ? "Resetting..." : "Reset Password"}
      </button>
    </form>
  );
});
ResetStep.displayName = "ResetStep";

/* --------------------------------- step 3 --------------------------------- */

const SuccessStep = memo(({ onDone }) => (
  <div className="flex flex-col items-center gap-3 py-4 text-center">
    <CheckCircle2 className="text-blue-600" size={40} />
    <p className="text-sm font-medium text-neutral-800">
      Password reset successfully.
    </p>
    <p className="text-xs text-neutral-500">
      You can now sign in with your new password.
    </p>
    <button
      type="button"
      onClick={onDone}
      className="mt-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white
        hover:bg-blue-700 active:bg-blue-800 transition-colors"
    >
      Back to sign in
    </button>
  </div>
));
SuccessStep.displayName = "SuccessStep";

/* ---------------------------------- modal ---------------------------------- */

const STEP_TITLES = {
  1: "Forgot password",
  2: "Verify & reset",
  3: "All done",
};

const ForgotPasswordModal = ({ isOpen, onClose }) => {
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const dialogRef = useRef(null);

  // reset internal state every time the modal is (re)opened
  useEffect(() => {
    if (isOpen) {
      setStep(1);
      setEmail("");
    }
  }, [isOpen]);

  // close on Escape
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [isOpen, onClose]);

  const handleOtpSent = useCallback((sentEmail) => {
    setEmail(sentEmail);
    setStep(2);
  }, []);

  const handleResetSuccess = useCallback(() => setStep(3), []);

  const handleBackdropClick = useCallback(
    (e) => {
      if (e.target === e.currentTarget) onClose();
    },
    [onClose],
  );

  if (!isOpen) return null;

  return (
    <div
      onMouseDown={handleBackdropClick}
      className="fixed inset-0 z-50 flex items-center justify-center bg-neutral-900/50 backdrop-blur-sm px-4"
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="forgot-password-title"
        className="w-full max-w-md rounded-2xl bg-white shadow-xl border border-neutral-200 p-6 sm:p-7 animate-in fade-in zoom-in-95 duration-150"
      >
        <div className="flex items-start justify-between mb-5">
          <h2
            id="forgot-password-title"
            className="text-lg font-semibold text-neutral-900"
          >
            {STEP_TITLES[step]}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="text-neutral-400 hover:text-neutral-700 transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {step === 1 && <EmailStep onOtpSent={handleOtpSent} />}
        {step === 2 && (
          <ResetStep email={email} onSuccess={handleResetSuccess} />
        )}
        {step === 3 && <SuccessStep onDone={onClose} />}
      </div>
    </div>
  );
};

export default memo(ForgotPasswordModal);
