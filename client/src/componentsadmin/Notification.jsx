
import { memo, useCallback, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Swal from "sweetalert2";
import {
  Loader2,
  Plus,
  X,
  Trash2,
  FileText,
  UploadCloud,
  Bell,
  Wallet,
  ClipboardCheck,
  CalendarDays,
  Trophy,
  Rocket,
  AlertTriangle,
  Megaphone,
  Info,
  Zap,
  Star,
  Target,
  Mail,
  ShieldCheck,
  Flame,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

import axiosInstance from "../hooks/Authservice";
import { API_PATHS } from "../apipath";

const ACCEPTED_TYPES = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];
const MAX_FILE_SIZE = 25 * 1024 * 1024;
const MAX_FILES = 10;

/* ---------------------------------------------------------
   Helpers
--------------------------------------------------------- */
const getNotificationIcon = (title = "", index) => {
  const t = title.toLowerCase();
  if (t.includes("fee") || t.includes("pay") || t.includes("dues"))
    return Wallet;
  if (
    t.includes("exam") ||
    t.includes("test") ||
    t.includes("result") ||
    t.includes("marks")
  )
    return ClipboardCheck;
  if (t.includes("holiday") || t.includes("leave") || t.includes("closed"))
    return CalendarDays;
  if (t.includes("event") || t.includes("fest") || t.includes("celebration"))
    return Trophy;
  if (t.includes("placement") || t.includes("job") || t.includes("career"))
    return Rocket;
  if (t.includes("urgent") || t.includes("alert") || t.includes("warning"))
    return AlertTriangle;

  const iconPool = [
    Bell,
    Megaphone,
    Info,
    Zap,
    Star,
    Target,
    Mail,
    ShieldCheck,
    Flame,
  ];
  return iconPool[index % iconPool.length];
};

const fetchNotifications = async ({ signal }) => {
  const { data } = await axiosInstance.get(API_PATHS.GET_NOTIFICATIONS, {
    signal,
  });
  return data;
};

/* ---------------------------------------------------------
   Sub-components
--------------------------------------------------------- */

const StatusBadge = memo(function StatusBadge({ isActive }) {
  return (
    <span
      className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider ${
        isActive
          ? "bg-emerald-50 text-emerald-600 border border-emerald-100"
          : "bg-neutral-100 text-neutral-500 border border-neutral-200"
      }`}
    >
      {isActive ? "Visible" : "Hidden"}
    </span>
  );
});

const NotificationRow = memo(function NotificationRow({
  notification,
  index,
  onToggleStatus,
  isToggling,
  onDelete,
  isDeleting,
}) {
  const [isExpanded, setIsExpanded] = useState(false);
  const Icon = getNotificationIcon(notification.title, index);

  const handleToggle = useCallback(() => {
    onToggleStatus(notification._id, notification.isActive);
  }, [onToggleStatus, notification._id, notification.isActive]);

  const handleDelete = useCallback(() => {
    onDelete(notification._id);
  }, [onDelete, notification._id]);

  return (
    <div
      className={`group relative overflow-hidden rounded-2xl border transition-all duration-300 ${notification.isActive ? "border-neutral-200 bg-white shadow-sm" : "border-neutral-100 bg-neutral-50 opacity-80"}`}
    >
      <div className="p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          {/* Left Content */}
          <div className="flex min-w-0 items-start gap-4 flex-1">
            <div
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl transition-colors duration-500 group-hover:rotate-6 ${notification.isActive ? "bg-blue-50 text-[#0038a8]" : "bg-neutral-200 text-neutral-500"}`}
            >
              <Icon size={20} />
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                <p className="text-[15px] font-bold text-neutral-900 leading-tight">
                  {notification.title}
                </p>
                <div className="shrink-0 self-start">
                  <StatusBadge isActive={notification.isActive} />
                </div>
              </div>

              {notification.description && (
                <div className="mt-2">
                  <p
                    className={`text-xs leading-relaxed text-neutral-500 transition-all ${!isExpanded ? "line-clamp-[7]" : ""}`}
                  >
                    {notification.description}
                  </p>
                  <button
                    onClick={() => setIsExpanded(!isExpanded)}
                    className="mt-2 flex items-center gap-1 text-[11px] font-bold text-[#0038a8] hover:underline"
                  >
                    {isExpanded ? (
                      <>
                        <ChevronUp size={14} /> Show Less
                      </>
                    ) : (
                      <>
                        <ChevronDown size={14} /> View Full Notification
                      </>
                    )}
                  </button>
                </div>
              )}

              <p className="mt-3 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                <CalendarDays size={12} />
                {new Date(notification.createdAt).toLocaleDateString("en-IN", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                })}
              </p>
            </div>
          </div>
        </div>

        {/* Attachments */}
        {notification.attachments?.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2 border-t border-neutral-50 pt-4">
            {notification.attachments.map((a) => (
              <a
                key={a.imagekitFileId}
                href={a.fileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex max-w-full items-center gap-2 rounded-xl border border-neutral-200 px-3 py-2 text-[11px] font-bold text-neutral-600 transition hover:bg-neutral-50 hover:text-[#0038a8]"
              >
                <FileText size={13} className="shrink-0" />
                <span className="truncate">{a.fileName}</span>
              </a>
            ))}
          </div>
        )}

        {/* Actions */}
        <div className="mt-4 flex flex-wrap items-center justify-end gap-3 border-t border-neutral-100 pt-4">
          <button
            type="button"
            onClick={handleToggle}
            disabled={isToggling}
            className={`flex items-center justify-center gap-2 rounded-xl border px-4 py-2 text-xs font-bold transition-all disabled:opacity-50 ${notification.isActive ? "border-amber-200 text-amber-600 hover:bg-amber-50" : "border-emerald-200 text-emerald-600 hover:bg-emerald-50"}`}
          >
            {isToggling ? (
              <Loader2 size={14} className="animate-spin" />
            ) : notification.isActive ? (
              "Hide from Student"
            ) : (
              "Show to Student"
            )}
          </button>

          <button
            type="button"
            onClick={handleDelete}
            disabled={isDeleting}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-red-100 bg-red-50 text-red-500 transition-all hover:bg-red-500 hover:text-white disabled:opacity-50"
          >
            {isDeleting ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <Trash2 size={16} />
            )}
          </button>
        </div>
      </div>
    </div>
  );
});

const FilePickerMultiple = memo(function FilePickerMultiple({
  files,
  onFilesSelect,
  onRemoveFile,
  error,
}) {
  const inputRef = useRef(null);
  const handleClick = useCallback(() => inputRef.current?.click(), []);
  const handleChange = useCallback(
    (e) => {
      const selected = Array.from(e.target.files ?? []);
      if (selected.length > 0) onFilesSelect(selected);
      e.target.value = "";
    },
    [onFilesSelect],
  );

  return (
    <div>
      <label className="mb-1 block text-xs font-semibold text-neutral-600">
        Documents{" "}
        <span className="font-normal text-neutral-400">
          (optional, PDF/DOCX, up to 10)
        </span>
      </label>
      <button
        type="button"
        onClick={handleClick}
        className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-neutral-200 px-4 py-4 text-sm font-medium text-neutral-500 transition hover:border-blue-300 hover:bg-blue-50/30"
      >
        <UploadCloud size={16} />
        Click to add PDF/Word files
      </button>
      <input
        ref={inputRef}
        type="file"
        accept=".pdf,.doc,.docx"
        multiple
        onChange={handleChange}
        className="hidden"
      />
      {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
      {files.length > 0 && (
        <ul className="mt-3 space-y-1.5">
          {files.map((file, idx) => (
            <li
              key={`${file.name}-${idx}`}
              className="flex items-center justify-between rounded-lg border border-neutral-200 px-3 py-2 text-xs"
            >
              <span className="flex items-center gap-1.5 truncate text-neutral-700">
                <FileText size={12} className="shrink-0" />
                <span className="truncate">{file.name}</span>
              </span>
              <button
                type="button"
                onClick={() => onRemoveFile(idx)}
                className="shrink-0 text-neutral-400 hover:text-red-500"
              >
                <X size={13} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
});

const CreateNotificationModal = memo(function CreateNotificationModal({
  isOpen,
  onClose,
  onCreate,
  isSubmitting,
  serverError,
}) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({ defaultValues: { title: "", description: "" } });
  const [files, setFiles] = useState([]);
  const [fileError, setFileError] = useState("");

  const handleClose = useCallback(() => {
    reset();
    setFiles([]);
    setFileError("");
    onClose();
  }, [reset, onClose]);

  const handleFilesSelect = useCallback((selected) => {
    const invalid = selected.find((f) => !ACCEPTED_TYPES.includes(f.type));
    if (invalid) {
      setFileError("Only PDF or Word documents are allowed.");
      return;
    }
    const tooLarge = selected.find((f) => f.size > MAX_FILE_SIZE);
    if (tooLarge) {
      setFileError("Each file must be under 25MB.");
      return;
    }
    setFiles((prev) => {
      const combined = [...prev, ...selected];
      if (combined.length > MAX_FILES) {
        setFileError(`Maximum ${MAX_FILES} files allowed.`);
        return prev;
      }
      setFileError("");
      return combined;
    });
  }, []);

  const handleRemoveFile = useCallback((idx) => {
    setFiles((prev) => prev.filter((_, i) => i !== idx));
  }, []);

  const submitHandler = useCallback(
    (values) => {
      const formData = new FormData();
      formData.append("title", values.title);
      if (values.description)
        formData.append("description", values.description);
      files.forEach((file) => formData.append("files", file));
      onCreate(formData, {
        onSuccess: () => {
          reset();
          setFiles([]);
        },
      });
    },
    [onCreate, reset, files],
  );

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/40 p-4">
      <div className="my-8 w-full max-w-md rounded-[2rem] bg-white p-8 shadow-xl">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-xl font-bold text-neutral-900">
            Post Notification
          </h2>
          <button
            type="button"
            onClick={handleClose}
            className="rounded-full bg-neutral-100 p-2 text-neutral-400 hover:bg-neutral-200"
          >
            <X size={18} />
          </button>
        </div>
        <form onSubmit={handleSubmit(submitHandler)} className="space-y-5">
          <div>
            <label className="mb-1 block text-xs font-bold text-neutral-600">
              Title
            </label>
            <input
              {...register("title", { required: "Title is required" })}
              placeholder="Enter notification title"
              className="w-full rounded-xl border border-neutral-200 px-4 py-3 text-sm outline-none focus:border-[#0038a8]"
            />
            {errors.title && (
              <p className="mt-1 text-xs text-red-500">
                {errors.title.message}
              </p>
            )}
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-neutral-600">
              Description
            </label>
            <textarea
              {...register("description", {
                maxLength: { value: 5000, message: "Max 5000 characters" },
              })}
              rows={4}
              placeholder="Brief details about this notification..."
              className="w-full resize-none rounded-xl border border-neutral-200 px-4 py-3 text-sm outline-none focus:border-[#0038a8]"
            />
            {errors.description && (
              <p className="mt-1 text-xs text-red-500">
                {errors.description.message}
              </p>
            )}
          </div>
          <FilePickerMultiple
            files={files}
            onFilesSelect={handleFilesSelect}
            onRemoveFile={handleRemoveFile}
            error={fileError}
          />
          {serverError && (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-600">
              {serverError}
            </p>
          )}
          <div className="flex items-center gap-3 pt-4">
            <button
              type="button"
              onClick={handleClose}
              className="flex-1 rounded-xl border border-neutral-200 py-3 text-sm font-bold text-neutral-600 hover:bg-neutral-50 transition-all"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#0038a8] py-3 text-sm font-bold text-white shadow-lg shadow-blue-900/20 hover:bg-[#002d87] transition-all disabled:opacity-60"
            >
              {isSubmitting && <Loader2 size={16} className="animate-spin" />}
              Publish Post
            </button>
          </div>
        </form>
      </div>
    </div>
  );
});

/* ---------------------------------------------------------
   Main component
--------------------------------------------------------- */
const Notifications = () => {
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [createError, setCreateError] = useState("");
  const [togglingId, setTogglingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const { data, isLoading, isError } = useQuery({
    queryKey: ["admin-notifications"],
    queryFn: fetchNotifications,
    staleTime: 30_000,
  });

const createMutation = useMutation({
  mutationFn: (formData) =>
    axiosInstance.post(API_PATHS.CREATE_NOTIFICATION, formData, {
      headers: { "Content-Type": "multipart/form-data" },
      timeout: 60_000, // large multi-file uploads can take longer than the global 15s default
    }),
  onMutate: () => setCreateError(""),
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ["admin-notifications"] });
    setIsModalOpen(false);
  },
  onError: (error) => {
    setCreateError(
      error?.response?.data?.message || "Failed to post notification.",
    );
  },
});

  const statusMutation = useMutation({
    mutationFn: ({ id, isActive }) =>
      axiosInstance.patch(API_PATHS.UPDATE_NOTIFICATION_STATUS(id), {
        isActive,
      }),
    onMutate: ({ id }) => setTogglingId(id),
    onSettled: () => {
      setTogglingId(null);
      queryClient.invalidateQueries({ queryKey: ["admin-notifications"] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => axiosInstance.delete(API_PATHS.DELETE_NOTIFICATION(id)),
    onMutate: (id) => setDeletingId(id),
    onSettled: () => {
      setDeletingId(null);
      queryClient.invalidateQueries({ queryKey: ["admin-notifications"] });
    },
  });

  const handleOpenModal = useCallback(() => {
    setCreateError("");
    setIsModalOpen(true);
  }, []);
  const handleCloseModal = useCallback(() => setIsModalOpen(false), []);
  const handleCreate = useCallback(
    (formData, callbacks) => createMutation.mutate(formData, callbacks),
    [createMutation],
  );
  const handleToggleStatus = useCallback(
    (id, currentStatus) =>
      statusMutation.mutate({ id, isActive: !currentStatus }),
    [statusMutation],
  );

  const handleDelete = useCallback(
    async (id) => {
      const result = await Swal.fire({
        title: "Delete Notification?",
        text: "This notification will be permanently deleted.",
        icon: "warning",
        showCancelButton: true,
        confirmButtonText: "Delete",
        cancelButtonText: "Cancel",
        confirmButtonColor: "#dc2626",
        cancelButtonColor: "#6b7280",
        reverseButtons: true,
        focusCancel: true,
      });
      if (result.isConfirmed) deleteMutation.mutate(id);
    },
    [deleteMutation],
  );

  const notifications = data?.data ?? [];

  return (
    <div className="rounded-3xl border border-neutral-200 bg-white shadow-xl shadow-neutral-100/50">
      <div className="flex flex-col gap-4 border-b border-neutral-100 bg-neutral-50/30 p-8 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-neutral-900">
            University Notifications
          </h1>
          <p className="mt-1 text-sm text-neutral-500 font-medium">
            Manage important updates for the student dashboard.
          </p>
        </div>
        <button
          type="button"
          onClick={handleOpenModal}
          className="group flex items-center justify-center gap-2 rounded-xl bg-[#0038a8] px-6 py-3 text-sm font-bold text-white shadow-lg shadow-blue-900/20 transition-all hover:bg-[#002d87] active:scale-95"
        >
          <Plus
            size={18}
            className="transition-transform group-hover:rotate-90"
          />
          Post Notification
        </button>
      </div>

      <div className="space-y-4 p-8">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center gap-3 py-20">
            <Loader2 size={40} className="animate-spin text-[#0038a8]" />
            <p className="text-xs font-bold uppercase tracking-widest text-neutral-400">
              Fetching Records...
            </p>
          </div>
        ) : isError ? (
          <div className="py-10 text-center rounded-xl bg-red-50 border border-red-100">
            <p className="text-sm font-bold text-red-600">
              Failed to load notifications. Please check your connection.
            </p>
          </div>
        ) : notifications.length === 0 ? (
          <div className="py-20 text-center rounded-xl border-2 border-dashed border-neutral-100">
            <Bell size={40} className="mx-auto mb-3 opacity-10" />
            <p className="text-sm font-medium text-neutral-400">
              The notification wall is currently empty.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5">
            {notifications.map((n, idx) => (
              <NotificationRow
                key={n._id}
                notification={n}
                index={idx}
                onToggleStatus={handleToggleStatus}
                isToggling={togglingId === n._id}
                onDelete={handleDelete}
                isDeleting={deletingId === n._id}
              />
            ))}
          </div>
        )}
      </div>

      <CreateNotificationModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        onCreate={handleCreate}
        isSubmitting={createMutation.isPending}
        serverError={createError}
      />
    </div>
  );
};

export default memo(Notifications);