import { useState, useMemo, useRef, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Loader2,
  CheckCircle2,
  XCircle,
  UserRound,
  CalendarDays,
  IdCard,
  ChevronDown,
} from "lucide-react";
import axiosInstance from "../hooks/Authservice";
import { API_PATHS } from "../apipath";

const formatDate = (d) =>
  new Date(d).toLocaleDateString("en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

const fetchMentorSections = async () => {
  const { data } = await axiosInstance.get(API_PATHS.GET_MY_SECTIONS);
  return data?.data ?? [];
};

const fetchPendingCountsBySection = async () => {
  const { data } = await axiosInstance.get(
    API_PATHS.GET_PENDING_LEAVE_BY_SECTION,
  );
  return data?.data ?? {};
};

const fetchSectionLeaveRequests = async ({ section, status }) => {
  const { data } = await axiosInstance.get(
    API_PATHS.GET_SECTION_LEAVE_REQUESTS,
    { params: { section, status } },
  );
  return data?.data ?? [];
};

const reviewLeaveRequest = async ({ id, status, reviewNote }) => {
  const { data } = await axiosInstance.patch(
    API_PATHS.REVIEW_LEAVE_REQUEST(id),
    { status, reviewNote },
  );
  return data;
};

const STATUS_TABS = [
  { key: "pending", label: "Pending" },
  { key: "approved", label: "Approved" },
  { key: "rejected", label: "Rejected" },
];

const ReviewActions = ({ requestId, queryKey }) => {
  const queryClient = useQueryClient();
  const [note, setNote] = useState("");
  const [showNoteFor, setShowNoteFor] = useState(null);

  const mutation = useMutation({
    mutationFn: reviewLeaveRequest,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey });
      queryClient.invalidateQueries({ queryKey: ["pending-leave-count"] });
      queryClient.invalidateQueries({ queryKey: ["pending-leave-by-section"] });
      setShowNoteFor(null);
      setNote("");
    },
  });

  const submit = (status) => {
    mutation.mutate({ id: requestId, status, reviewNote: note });
  };

  if (showNoteFor) {
    return (
      <div className="mt-3 flex items-center gap-2">
        <input
          type="text"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Optional note..."
          className="flex-1 rounded-lg border border-neutral-200 px-2.5 py-1.5 text-[11px] focus:outline-none focus:ring-1 focus:ring-blue-600"
        />
        <button
          type="button"
          onClick={() => submit(showNoteFor)}
          disabled={mutation.isPending}
          className={`rounded-lg px-3 py-1.5 text-[11px] font-bold text-white disabled:opacity-50 ${
            showNoteFor === "approved"
              ? "bg-emerald-600 hover:bg-emerald-700"
              : "bg-red-600 hover:bg-red-700"
          }`}
        >
          {mutation.isPending ? "..." : "Confirm"}
        </button>
        <button
          type="button"
          onClick={() => setShowNoteFor(null)}
          className="text-[11px] font-semibold text-neutral-400 hover:text-neutral-600"
        >
          Cancel
        </button>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2 mt-3">
      <button
        type="button"
        onClick={() => setShowNoteFor("approved")}
        className="flex items-center gap-1 rounded-lg bg-emerald-50 px-3 py-1.5 text-[11px] font-bold text-emerald-700 hover:bg-emerald-100"
      >
        <CheckCircle2 size={13} />
        Approve
      </button>
      <button
        type="button"
        onClick={() => setShowNoteFor("rejected")}
        className="flex items-center gap-1 rounded-lg bg-red-50 px-3 py-1.5 text-[11px] font-bold text-red-700 hover:bg-red-100"
      >
        <XCircle size={13} />
        Reject
      </button>
    </div>
  );
};

const LeaveRequestCard = ({ request, queryKey, canReview }) => (
  <div className="rounded-xl border border-neutral-100 bg-neutral-50 px-4 py-3">
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
      <div className="flex items-center gap-2">
        <UserRound size={14} className="text-neutral-400 flex-shrink-0" />
        <p className="text-xs font-bold text-neutral-800">
          {request.student?.name ?? "Unknown student"}
        </p>
      </div>

      {request.student?.loginId && (
        <div className="flex items-center gap-1">
          <IdCard size={13} className="text-neutral-400 flex-shrink-0" />
          <span className="text-[11px] font-semibold text-neutral-500">
            {request.student.loginId}
          </span>
        </div>
      )}

      <div className="flex items-center gap-1">
        <CalendarDays size={13} className="text-neutral-400 flex-shrink-0" />
        <span className="text-[11px] font-semibold text-neutral-500">
          {formatDate(request.fromDate)}
          {request.fromDate !== request.toDate &&
            ` – ${formatDate(request.toDate)}`}
        </span>
      </div>
    </div>

    <p className="text-[11px] text-neutral-500 mt-2">{request.reason}</p>

    {request.status === "pending" && canReview && (
      <ReviewActions requestId={request._id} queryKey={queryKey} />
    )}
  </div>
);

// Custom dropdown — replaces native <select> so a real red badge can be
// rendered per option (native <option> only supports plain text, no
// styled children).
const SectionDropdown = ({
  sections,
  sectionId,
  onChange,
  pendingBySection,
}) => {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  const activeSection = sections.find((s) => s._id === sectionId) ?? null;
  const activeCount = pendingBySection?.[sectionId] ?? 0;

  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open]);

  return (
    <div ref={containerRef} className="relative mt-1 w-full max-w-sm">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="flex w-full items-center justify-between gap-2 rounded-lg border border-neutral-200 px-3 py-2 text-xs font-semibold text-neutral-700 focus:outline-none focus:ring-1 focus:ring-blue-600"
      >
        <span className="flex items-center gap-2 truncate">
          {activeSection
            ? `${activeSection.sectionName} · ${activeSection.course} · Sem ${activeSection.semester}`
            : "Select a section"}
          {activeCount > 0 && (
            <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white">
              {activeCount > 99 ? "99+" : activeCount}
            </span>
          )}
        </span>
        <ChevronDown
          size={14}
          className={`flex-shrink-0 text-neutral-400 transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <div className="absolute z-10 mt-1 max-h-64 w-full overflow-y-auto rounded-lg border border-neutral-200 bg-white py-1 shadow-lg">
          {sections.map((s) => {
            const count = pendingBySection?.[s._id] ?? 0;
            const isActive = s._id === sectionId;
            return (
              <button
                key={s._id}
                type="button"
                onClick={() => {
                  onChange(s._id);
                  setOpen(false);
                }}
                className={`flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-xs font-semibold ${
                  isActive
                    ? "bg-blue-50 text-blue-700"
                    : "text-neutral-700 hover:bg-neutral-50"
                }`}
              >
                <span className="truncate">
                  {s.sectionName} · {s.course} · Sem {s.semester}
                </span>
                {count > 0 && (
                  <span className="flex h-4 min-w-4 flex-shrink-0 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white">
                    {count > 99 ? "99+" : count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

const MentorLeaveRequests = () => {
  const [sectionId, setSectionId] = useState("");
  const [statusFilter, setStatusFilter] = useState("pending");

  const { data: sections, isLoading: isSectionsLoading } = useQuery({
    queryKey: ["mentor-leave-tab-sections"],
    queryFn: fetchMentorSections,
  });

  const { data: pendingBySection } = useQuery({
    queryKey: ["pending-leave-by-section"],
    queryFn: fetchPendingCountsBySection,
    refetchInterval: 30_000,
    staleTime: 15_000,
  });

  useMemo(() => {
    if (!sectionId && sections?.length) setSectionId(sections[0]._id);
  }, [sections, sectionId]);

  const activeSection = useMemo(
    () => sections?.find((s) => s._id === sectionId) ?? null,
    [sections, sectionId],
  );

  const queryKey = useMemo(
    () => ["section-leave-requests", sectionId, statusFilter],
    [sectionId, statusFilter],
  );

  const { data, isLoading, error } = useQuery({
    queryKey,
    queryFn: () =>
      fetchSectionLeaveRequests({ section: sectionId, status: statusFilter }),
    enabled: Boolean(sectionId),
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-neutral-900">Leave Requests</h1>
        <p className="text-xs text-neutral-500 mt-1">
          Review and approve leave requests for your section.
        </p>
      </div>

      <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-xs">
        <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider">
          Section
        </label>
        {isSectionsLoading ? (
          <div className="mt-1 flex items-center gap-2 text-xs text-neutral-400">
            <Loader2 size={14} className="animate-spin" />
            Loading sections...
          </div>
        ) : !sections?.length ? (
          <p className="mt-1 text-xs text-neutral-400">
            You don't own any sections yet.
          </p>
        ) : (
          <SectionDropdown
            sections={sections}
            sectionId={sectionId}
            onChange={setSectionId}
            pendingBySection={pendingBySection}
          />
        )}
      </div>

      <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-xs">
        <div>
          <h3 className="text-sm font-bold text-neutral-900">Requests</h3>
          {activeSection && (
            <p className="text-[11px] text-neutral-400 mt-0.5">
              {activeSection.sectionName} · {activeSection.course} · Sem{" "}
              {activeSection.semester}
            </p>
          )}
        </div>

        <div className="flex gap-1 mt-4 rounded-lg bg-neutral-100 p-1 w-fit">
          {STATUS_TABS.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setStatusFilter(tab.key)}
              className={`rounded-md px-3 py-1.5 text-[11px] font-bold transition-colors ${
                statusFilter === tab.key
                  ? "bg-white text-blue-600 shadow-xs"
                  : "text-neutral-500 hover:text-neutral-700"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="mt-4 space-y-3">
          {!sectionId ? (
            <p className="text-xs text-neutral-400 text-center py-6">
              Select a section to view leave requests.
            </p>
          ) : isLoading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-5 w-5 animate-spin text-blue-600" />
            </div>
          ) : error ? (
            <p className="text-xs font-semibold text-red-600 text-center py-6">
              Could not load leave requests.
            </p>
          ) : !data?.length ? (
            <p className="text-xs text-neutral-400 text-center py-6">
              No {statusFilter} leave requests.
            </p>
          ) : (
            data.map((request) => (
              <LeaveRequestCard
                key={request._id}
                request={request}
                queryKey={queryKey}
                canReview
              />
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default MentorLeaveRequests;
