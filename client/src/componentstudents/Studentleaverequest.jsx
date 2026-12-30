import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  CalendarDays,
  Send,
  Loader2,
  X,
  CheckCircle2,
  Clock,
  XCircle,
} from "lucide-react";
import axiosInstance from "../hooks/Authservice";
import { API_PATHS } from "../apipath";

const STATUS_STYLES = {
  pending: {
    label: "Pending",
    icon: Clock,
    className: "bg-amber-50 text-amber-700",
  },
  approved: {
    label: "Approved",
    icon: CheckCircle2,
    className: "bg-emerald-50 text-emerald-700",
  },
  rejected: {
    label: "Rejected",
    icon: XCircle,
    className: "bg-red-50 text-red-700",
  },
};

const formatDate = (d) =>
  new Date(d).toLocaleDateString("en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

const fetchMyLeaveRequests = async () => {
  const { data } = await axiosInstance.get(API_PATHS.GET_MY_LEAVE_REQUESTS);
  return data?.data ?? [];
};

const createLeaveRequest = async (payload) => {
  const { data } = await axiosInstance.post(
    API_PATHS.CREATE_LEAVE_REQUEST,
    payload,
  );
  return data;
};

const cancelLeaveRequest = async (id) => {
  const { data } = await axiosInstance.patch(
    API_PATHS.CANCEL_LEAVE_REQUEST(id),
  );
  return data;
};

const StatusBadge = ({ status }) => {
  const s = STATUS_STYLES[status];
  if (!s) return null;
  const Icon = s.icon;
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-bold ${s.className}`}
    >
      <Icon size={12} />
      {s.label}
    </span>
  );
};

const LeaveRequestForm = ({ onCreated }) => {
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [reason, setReason] = useState("");
  const [localError, setLocalError] = useState("");

  const mutation = useMutation({
    mutationFn: createLeaveRequest,
    onSuccess: () => {
      setFromDate("");
      setToDate("");
      setReason("");
      onCreated();
    },
    onError: (err) => {
      setLocalError(
        err?.response?.data?.message ||
          "Could not submit request. Please try again.",
      );
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    setLocalError("");

    if (!fromDate || !toDate) {
      setLocalError("Please select both dates.");
      return;
    }
    if (!reason.trim()) {
      setLocalError("Please enter a reason.");
      return;
    }
    if (fromDate > toDate) {
      setLocalError("From date cannot be after to date.");
      return;
    }

    mutation.mutate({ fromDate, toDate, reason: reason.trim() });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-xs"
    >
      <h3 className="text-sm font-bold text-neutral-900">Request Leave</h3>
      <p className="text-xs text-neutral-500 mt-1">
        Leave applies to every period on the selected day(s), across all
        subjects.
      </p>

      <div className="grid grid-cols-1 gap-4 mt-5 sm:grid-cols-2">
        <div>
          <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider">
            From
          </label>
          <input
            type="date"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
            className="mt-1 w-full rounded-lg border border-neutral-200 px-3 py-2 text-xs font-semibold text-neutral-700 focus:outline-none focus:ring-1 focus:ring-blue-600"
          />
        </div>
        <div>
          <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider">
            To
          </label>
          <input
            type="date"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
            className="mt-1 w-full rounded-lg border border-neutral-200 px-3 py-2 text-xs font-semibold text-neutral-700 focus:outline-none focus:ring-1 focus:ring-blue-600"
          />
        </div>
      </div>

      <div className="mt-4">
        <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider">
          Reason
        </label>
        <textarea
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          rows={3}
          maxLength={300}
          placeholder="Briefly explain the reason for leave..."
          className="mt-1 w-full resize-none rounded-lg border border-neutral-200 px-3 py-2 text-xs text-neutral-700 focus:outline-none focus:ring-1 focus:ring-blue-600"
        />
      </div>

      {localError && (
        <p className="mt-3 text-[11px] font-semibold text-red-600">
          {localError}
        </p>
      )}

      <button
        type="submit"
        disabled={mutation.isPending}
        className="mt-5 flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 py-2.5 text-xs font-bold text-white hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {mutation.isPending ? (
          <>
            <Loader2 size={14} className="animate-spin" />
            Submitting...
          </>
        ) : (
          <>
            <Send size={14} />
            Submit Request
          </>
        )}
      </button>
    </form>
  );
};

const LeaveRequestRow = ({ request, onCancelled }) => {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: () => cancelLeaveRequest(request._id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["my-leave-requests"] });
      onCancelled();
    },
  });

  return (
    <div className="flex items-center justify-between rounded-xl border border-neutral-100 bg-neutral-50 px-4 py-3">
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <CalendarDays size={14} className="text-neutral-400 flex-shrink-0" />
          <p className="text-xs font-bold text-neutral-800">
            {formatDate(request.fromDate)}
            {request.fromDate !== request.toDate &&
              ` – ${formatDate(request.toDate)}`}
          </p>
        </div>
        <p className="text-[11px] text-neutral-500 mt-1 truncate">
          {request.reason}
        </p>
        {request.status !== "pending" && request.reviewNote && (
          <p className="text-[10px] text-neutral-400 mt-1 italic">
            Note: {request.reviewNote}
          </p>
        )}
      </div>

      <div className="flex items-center gap-3 flex-shrink-0 ml-3">
        <StatusBadge status={request.status} />
        {request.status === "pending" && (
          <button
            type="button"
            onClick={() => mutation.mutate()}
            disabled={mutation.isPending}
            title="Cancel request"
            className="text-neutral-400 hover:text-red-600 disabled:opacity-50"
          >
            <X size={16} />
          </button>
        )}
      </div>
    </div>
  );
};

const StudentLeaveRequest = () => {
  const queryClient = useQueryClient();

  const { data, isLoading, error } = useQuery({
    queryKey: ["my-leave-requests"],
    queryFn: fetchMyLeaveRequests,
  });

  const refresh = () =>
    queryClient.invalidateQueries({ queryKey: ["my-leave-requests"] });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-neutral-900">Leave Requests</h1>
        <p className="text-xs text-neutral-500 mt-1">
          Submit a leave request and track its approval status.
        </p>
      </div>

      <LeaveRequestForm onCreated={refresh} />

      <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-xs">
        <h3 className="text-sm font-bold text-neutral-900 mb-4">History</h3>

        {isLoading ? (
          <div className="flex items-center justify-center py-10">
            <Loader2 className="h-6 w-6 animate-spin text-blue-600" />
          </div>
        ) : error ? (
          <p className="text-xs font-semibold text-red-600 text-center py-6">
            Could not load your leave requests.
          </p>
        ) : !data?.length ? (
          <p className="text-xs text-neutral-400 text-center py-6">
            No leave requests yet.
          </p>
        ) : (
          <div className="space-y-3">
            {data.map((request) => (
              <LeaveRequestRow
                key={request._id}
                request={request}
                onCancelled={refresh}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default StudentLeaveRequest;
