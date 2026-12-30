
import { memo, useCallback, useEffect, useRef, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { Loader2, IndianRupee, X } from "lucide-react";

import axiosInstance from "../hooks/Authservice";
import { API_PATHS } from "../apipath";
import ReceiptButton from "../components/Receiptbutton";
import { generateFeeReceipt } from "../components/generatefeereceipt";

/* ---------------------------------------------------------
   Razorpay script loader — loaded once, cached on window
--------------------------------------------------------- */
const loadRazorpayScript = () => {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }

    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
};

/* ---------------------------------------------------------
   API calls
--------------------------------------------------------- */
const fetchMyFees = async ({ signal }) => {
  const { data } = await axiosInstance.get(API_PATHS.GET_MY_FEES, { signal });
  return data;
};

// NOTE: adjust this path to whatever your app already uses to fetch the
// logged-in student's own profile (name, loginId, course). If you already
// have this info available via an auth context/hook instead of an API
// call, skip this query and pull `name`/`loginId` from there.
const fetchMyProfile = async ({ signal }) => {
  const { data } = await axiosInstance.get(API_PATHS.GET_PROFILE, { signal });
  return data;
};

// Used only to determine the student's CURRENT semester (via their active
// section assignment), so the fee list can be scoped to that semester.
const fetchMyFullProfile = async ({ signal }) => {
  const { data } = await axiosInstance.get(API_PATHS.GET_MY_FULL_PROFILE, {
    signal,
  });
  return data;
};

const statusConfig = (fee) => {
  if (fee.paidAmount >= fee.amount) {
    return { label: "Paid", className: "bg-emerald-50 text-emerald-600" };
  }
  if (fee.paidAmount > 0) {
    return { label: "Partial", className: "bg-amber-50 text-amber-600" };
  }
  return { label: "Pending", className: "bg-red-50 text-red-600" };
};

/* ---------------------------------------------------------
   Sub-components
--------------------------------------------------------- */

const PayModal = memo(function PayModal({
  fee,
  onClose,
  onPayNow,
  isProcessing,
  serverError,
}) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({ defaultValues: { amount: "" } });

  const handleClose = useCallback(() => {
    reset();
    onClose();
  }, [reset, onClose]);

  const submitHandler = useCallback(
    (values) => {
      onPayNow(fee, Number(values.amount));
    },
    [onPayNow, fee],
  );

  if (!fee) return null;

  const balance = fee.amount - fee.paidAmount;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-bold text-neutral-900">
            Pay — Semester {fee.semester}
          </h2>
          <button
            type="button"
            onClick={handleClose}
            className="rounded-md p-1 text-neutral-400 hover:bg-neutral-50 hover:text-neutral-600"
          >
            <X size={18} />
          </button>
        </div>

        <p className="mb-4 text-sm text-neutral-500">
          Remaining balance:{" "}
          <span className="font-semibold text-neutral-800">₹{balance}</span>
        </p>

        <form onSubmit={handleSubmit(submitHandler)} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-neutral-600">
              Amount to Pay
            </label>
            <input
              type="number"
              min={500}
              max={balance}
              {...register("amount", {
                required: "Amount is required",
                min: { value: 1, message: "Amount must be positive" },
                max: { value: balance, message: `Cannot exceed ₹${balance}` },
              })}
              className="w-full rounded-xl border border-neutral-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
            {errors.amount && (
              <p className="mt-1 text-xs text-red-500">
                {errors.amount.message}
              </p>
            )}
          </div>

          {serverError && (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-600">
              {serverError}
            </p>
          )}

          <div className="flex items-center gap-3 pt-2">
            <button
              type="button"
              onClick={handleClose}
              disabled={isProcessing}
              className="flex-1 rounded-xl border border-neutral-200 py-2.5 text-sm font-semibold text-neutral-600 transition hover:bg-neutral-50 disabled:opacity-60"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isProcessing}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#0038a8] py-2.5 text-sm font-semibold text-white transition hover:bg-[#002d87] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isProcessing && <Loader2 size={14} className="animate-spin" />}
              Proceed to Pay
            </button>
          </div>
        </form>
      </div>
    </div>
  );
});

const FeeCard = memo(function FeeCard({ fee, student, onPayClick }) {
  const status = statusConfig(fee);
  const balance = fee.amount - fee.paidAmount;

  const handleClick = useCallback(() => {
    onPayClick(fee);
  }, [onPayClick, fee]);

  return (
    <div className="rounded-xl border border-neutral-200 p-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-bold text-neutral-900">
            Semester {fee.semester}
          </p>
          <p className="text-xs text-neutral-400">Total: ₹{fee.amount}</p>
        </div>
        <span
          className={`rounded-full px-2.5 py-1 text-xs font-semibold ${status.className}`}
        >
          {status.label}
        </span>
      </div>

      <div className="mt-3 flex items-center justify-between text-sm">
        <span className="text-emerald-600">
          Paid: <span className="font-semibold">₹{fee.paidAmount}</span>
        </span>
        <span className="text-neutral-500">
          Balance: <span className="font-semibold">₹{balance}</span>
        </span>
      </div>

      <div className="mt-3 flex flex-col gap-2">
        {balance > 0 && (
          <button
            type="button"
            onClick={handleClick}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0038a8] py-2.5 text-sm font-semibold text-white transition hover:bg-[#002d87]"
          >
            <IndianRupee size={14} />
            Pay Now
          </button>
        )}

        {fee.paidAmount > 0 && (
          <ReceiptButton fee={fee} student={student} variant="outline" />
        )}
      </div>
    </div>
  );
});

/* ---------------------------------------------------------
   Main component
--------------------------------------------------------- */
const Fees = () => {
  const queryClient = useQueryClient();
  const [payTargetFee, setPayTargetFee] = useState(null);
  const [payError, setPayError] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  // Track whether a payment popup is in-flight so the query doesn't
  // refetch/replace fee cards under the user mid-payment.
  const isProcessingRef = useRef(false);

  const { data, isLoading, isError } = useQuery({
    queryKey: ["my-fees"],
    queryFn: fetchMyFees,
    staleTime: 15_000,
  });

  // Student's own profile — needed for the name/loginId printed on the
  // receipt. Adjust API_PATHS.GET_PROFILE / the fetcher above if your app
  // already exposes this via an auth context instead.
  const { data: profileData } = useQuery({
    queryKey: ["my-profile"],
    queryFn: fetchMyProfile,
    staleTime: 5 * 60_000,
  });

  const student = profileData?.data ?? null;

  // Current semester — derived from the student's active section
  // assignment — used to scope the fee list to only the ongoing semester.
  const { data: fullProfileData } = useQuery({
    queryKey: ["my-full-profile"],
    queryFn: fetchMyFullProfile,
    staleTime: 60_000,
  });

  const currentSemester = fullProfileData?.data?.sectionInfo?.semester ?? null;

  const verifyMutation = useMutation({
    mutationFn: (payload) =>
      axiosInstance.post(API_PATHS.VERIFY_RAZORPAY_PAYMENT, payload),
    onSuccess: (res, variables) => {
      queryClient.invalidateQueries({ queryKey: ["my-fees"] });

      // Auto-download a receipt right after a successful payment.
      const updatedFee = res?.data?.data;
      if (updatedFee) {
        generateFeeReceipt({
          studentName: student?.name,
          loginId: student?.loginId,
          course: updatedFee.course,
          semester: updatedFee.semester,
          totalAmount: updatedFee.amount,
          paidAmount: updatedFee.paidAmount,
          paymentAmount: variables?.amount,
          paymentDate: new Date(),
        });
      }

      setPayTargetFee(null);
    },
    onError: (error) => {
      setPayError(
        error?.response?.data?.message ||
          "Payment succeeded but verification failed.",
      );
    },
    onSettled: () => {
      setIsProcessing(false);
      isProcessingRef.current = false;
    },
  });

  const handleOpenPay = useCallback((fee) => {
    setPayError("");
    setPayTargetFee(fee);
  }, []);

  const handleClosePay = useCallback(() => {
    if (isProcessingRef.current) return; // don't allow closing mid-payment
    setPayTargetFee(null);
  }, []);

  const handlePayNow = useCallback(
    async (fee, amount) => {
      setPayError("");
      setIsProcessing(true);
      isProcessingRef.current = true;

      try {
        const scriptLoaded = await loadRazorpayScript();

        if (!scriptLoaded) {
          setPayError(
            "Failed to load payment gateway. Check your internet connection.",
          );
          setIsProcessing(false);
          isProcessingRef.current = false;
          return;
        }

        const orderRes = await axiosInstance.post(
          API_PATHS.CREATE_RAZORPAY_ORDER(fee._id),
          { amount },
        );

        const {
          orderId,
          amount: orderAmount,
          currency,
          keyId,
        } = orderRes.data.data;

        const options = {
          key: keyId,
          amount: orderAmount,
          currency,
          name: "College Fee Payment",
          description: `Semester ${fee.semester} Fee`,
          order_id: orderId,
          handler: async (response) => {
            try {
              await verifyMutation.mutateAsync({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                feeId: fee._id,
                amount,
              });
            } catch {
              // onError of verifyMutation already handles the message
            }
          },
          modal: {
            ondismiss: () => {
              setIsProcessing(false);
              isProcessingRef.current = false;
            },
          },
          theme: { color: "#0038a8" },
        };

        const razorpayCheckout = new window.Razorpay(options);
        razorpayCheckout.open();
      } catch (error) {
        setPayError(
          error?.response?.data?.message ||
            "Failed to initiate payment. Please try again.",
        );
        setIsProcessing(false);
        isProcessingRef.current = false;
      }
    },
    [verifyMutation],
  );

  const allFees = data?.data ?? [];

  // Show only the fee record for the student's current semester. If the
  // student isn't assigned to any section yet (no current semester known),
  // fall back to showing everything rather than hiding all fees.
  const fees = currentSemester
    ? allFees.filter((fee) => fee.semester === currentSemester)
    : allFees;

  return (
    <div className="rounded-2xl border border-neutral-200 bg-white shadow-sm">
      <div className="border-b border-neutral-100 p-6">
        <h1 className="text-xl font-bold text-neutral-900">My Fees</h1>
        <p className="mt-1 text-sm text-neutral-500">
          {currentSemester
            ? `Semester ${currentSemester} fee status. Pay partially or in full anytime.`
            : "Semester-wise fee status. Pay partially or in full anytime."}
        </p>
      </div>

      <div className="p-6">
        {isLoading ? (
          <div className="flex items-center justify-center gap-2 py-10 text-sm text-neutral-400">
            <Loader2 size={16} className="animate-spin" />
            Loading your fees...
          </div>
        ) : isError ? (
          <p className="py-10 text-center text-sm text-red-500">
            Failed to load fees. Please try again.
          </p>
        ) : fees.length === 0 ? (
          <div className="flex flex-col items-center gap-2 py-10 text-center text-sm text-neutral-400">
            <IndianRupee size={24} className="text-neutral-300" />
            {currentSemester
              ? `No fee record found for Semester ${currentSemester}.`
              : "No fee structure created yet."}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {fees.map((fee) => (
              <FeeCard
                key={fee._id}
                fee={fee}
                student={student}
                onPayClick={handleOpenPay}
              />
            ))}
          </div>
        )}
      </div>

      {payTargetFee && (
        <PayModal
          fee={payTargetFee}
          onClose={handleClosePay}
          onPayNow={handlePayNow}
          isProcessing={isProcessing}
          serverError={payError}
        />
      )}
    </div>
  );
};

export default memo(Fees);