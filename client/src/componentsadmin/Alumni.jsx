import { memo, useCallback, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Swal from "sweetalert2";
import {
  Loader2,
  Plus,
  X,
  Trash2,
  Link,
  UserRound,
  Camera,
} from "lucide-react";

import axiosInstance from "../hooks/Authservice";
import { API_PATHS } from "../apipath";

const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

/* ---------------------------------------------------------
   API calls
--------------------------------------------------------- */
const fetchAlumni = async ({ signal }) => {
  const { data } = await axiosInstance.get(API_PATHS.GET_ALUMNI, { signal });
  return data;
};

/* ---------------------------------------------------------
   Sub-components
--------------------------------------------------------- */

const StatusBadge = memo(function StatusBadge({ isActive }) {
  return (
    <span
      className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
        isActive
          ? "bg-emerald-50 text-emerald-600"
          : "bg-neutral-100 text-neutral-500"
      }`}
    >
      {isActive ? "Visible" : "Hidden"}
    </span>
  );
});

const AlumniRow = memo(function AlumniRow({
  alumni,
  onToggleStatus,
  isTogglingStatus,
  onDelete,
  isDeleting,
}) {
  const handleToggle = useCallback(() => {
    onToggleStatus(alumni._id, alumni.isActive);
  }, [onToggleStatus, alumni._id, alumni.isActive]);

  const handleDelete = useCallback(() => {
    onDelete(alumni._id);
  }, [onDelete, alumni._id]);

  return (
    <tr className="border-b border-neutral-100 last:border-0 hover:bg-neutral-50/60">
      <td className="px-4 py-3">
        <div className="flex items-center gap-3">
          {alumni.photoUrl ? (
            <img
              src={alumni.photoUrl}
              alt={alumni.name}
              className="h-9 w-9 shrink-0 rounded-full object-cover"
            />
          ) : (
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-neutral-100 text-neutral-400">
              <UserRound size={16} />
            </div>
          )}
          <div>
            <p className="text-sm font-semibold text-neutral-900">
              {alumni.name}
            </p>
            <p className="text-xs text-neutral-400">
              {alumni.degree} · Batch {alumni.batchYear}
            </p>
          </div>
        </div>
      </td>
      <td className="px-3 py-3 text-sm text-neutral-600">
        {alumni.role} at <span className="font-semibold">{alumni.company}</span>
      </td>
      <td className="px-3 py-3 text-center">
        <StatusBadge isActive={alumni.isActive} />
      </td>
      <td className="px-3 py-3 text-right">
        <div className="flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={handleToggle}
            disabled={isTogglingStatus}
            className="rounded-lg border border-neutral-200 px-3 py-1.5 text-xs font-semibold text-neutral-600 transition hover:bg-neutral-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isTogglingStatus ? (
              <Loader2 size={13} className="animate-spin" />
            ) : alumni.isActive ? (
              "Hide"
            ) : (
              "Show"
            )}
          </button>
          <button
            type="button"
            onClick={handleDelete}
            disabled={isDeleting}
            className="rounded-lg border border-red-200 p-2 text-red-500 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isDeleting ? (
              <Loader2 size={13} className="animate-spin" />
            ) : (
              <Trash2 size={13} />
            )}
          </button>
        </div>
      </td>
    </tr>
  );
});

const PhotoPicker = memo(function PhotoPicker({ file, onFileSelect, error }) {
  const inputRef = useRef(null);
  const previewUrl = file ? URL.createObjectURL(file) : null;

  const handleClick = useCallback(() => {
    inputRef.current?.click();
  }, []);

  const handleChange = useCallback(
    (e) => {
      const selected = e.target.files?.[0];
      if (selected) onFileSelect(selected);
      e.target.value = "";
    },
    [onFileSelect],
  );

  return (
    <div>
      <label className="mb-1 block text-xs font-semibold text-neutral-600">
        Photo <span className="font-normal text-neutral-400">(optional)</span>
      </label>
      <button
        type="button"
        onClick={handleClick}
        className="flex items-center gap-3 rounded-xl border border-dashed border-neutral-200 px-3 py-2.5 text-left transition hover:border-blue-300 hover:bg-blue-50/30"
      >
        {previewUrl ? (
          <img
            src={previewUrl}
            alt="Preview"
            className="h-10 w-10 rounded-full object-cover"
          />
        ) : (
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-neutral-100 text-neutral-400">
            <Camera size={16} />
          </div>
        )}
        <span className="text-sm text-neutral-600">
          {file ? file.name : "Click to upload a photo"}
        </span>
      </button>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={handleChange}
        className="hidden"
      />
      {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
    </div>
  );
});

const AddAlumniModal = memo(function AddAlumniModal({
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
  } = useForm({
    defaultValues: {
      name: "",
      batchYear: new Date().getFullYear(),
      degree: "",
      role: "",
      company: "",
      linkedinUrl: "",
      testimonial: "",
    },
  });

  const [photoFile, setPhotoFile] = useState(null);
  const [photoError, setPhotoError] = useState("");

  const handleClose = useCallback(() => {
    reset();
    setPhotoFile(null);
    setPhotoError("");
    onClose();
  }, [reset, onClose]);

  const handlePhotoSelect = useCallback((file) => {
    if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
      setPhotoError("Only JPG, PNG, or WEBP images are allowed.");
      return;
    }
    if (file.size > MAX_IMAGE_SIZE) {
      setPhotoError("Image size must be under 5MB.");
      return;
    }
    setPhotoError("");
    setPhotoFile(file);
  }, []);

  const submitHandler = useCallback(
    (values) => {
      const formData = new FormData();
      formData.append("name", values.name);
      formData.append("batchYear", values.batchYear);
      formData.append("degree", values.degree);
      formData.append("role", values.role);
      formData.append("company", values.company);
      if (values.linkedinUrl)
        formData.append("linkedinUrl", values.linkedinUrl);
      if (values.testimonial)
        formData.append("testimonial", values.testimonial);
      if (photoFile) formData.append("photo", photoFile);

      onCreate(formData, {
        onSuccess: () => {
          reset();
          setPhotoFile(null);
        },
      });
    },
    [onCreate, reset, photoFile],
  );

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/40 p-4">
      <div className="my-8 w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-bold text-neutral-900">
            Add Alumni Record
          </h2>
          <button
            type="button"
            onClick={handleClose}
            className="rounded-md p-1 text-neutral-400 hover:bg-neutral-50 hover:text-neutral-600"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit(submitHandler)} className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-neutral-600">
                Name
              </label>
              <input
                {...register("name", { required: "Name is required" })}
                className="w-full rounded-xl border border-neutral-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
              {errors.name && (
                <p className="mt-1 text-xs text-red-500">
                  {errors.name.message}
                </p>
              )}
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-neutral-600">
                Batch Year
              </label>
              <input
                type="number"
                {...register("batchYear", {
                  required: true,
                  min: 1980,
                  max: 2100,
                })}
                className="w-full rounded-xl border border-neutral-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
              {errors.batchYear && (
                <p className="mt-1 text-xs text-red-500">
                  Valid year required.
                </p>
              )}
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-neutral-600">
              Degree
            </label>
            <input
              {...register("degree", { required: "Degree is required" })}
              placeholder="e.g. B.Tech CSE"
              className="w-full rounded-xl border border-neutral-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
            {errors.degree && (
              <p className="mt-1 text-xs text-red-500">
                {errors.degree.message}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-neutral-600">
                Role
              </label>
              <input
                {...register("role", { required: "Role is required" })}
                placeholder="e.g. Senior Engineer"
                className="w-full rounded-xl border border-neutral-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
              {errors.role && (
                <p className="mt-1 text-xs text-red-500">
                  {errors.role.message}
                </p>
              )}
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-neutral-600">
                Company
              </label>
              <input
                {...register("company", { required: "Company is required" })}
                placeholder="e.g. Google"
                className="w-full rounded-xl border border-neutral-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
              {errors.company && (
                <p className="mt-1 text-xs text-red-500">
                  {errors.company.message}
                </p>
              )}
            </div>
          </div>

          <PhotoPicker
            file={photoFile}
            onFileSelect={handlePhotoSelect}
            error={photoError}
          />

          <div>
            <label className="mb-1 block text-xs font-semibold text-neutral-600">
              LinkedIn URL{" "}
              <span className="font-normal text-neutral-400">(optional)</span>
            </label>
            <input
              {...register("linkedinUrl")}
              placeholder="https://linkedin.com/in/..."
              className="w-full rounded-xl border border-neutral-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-neutral-600">
              Testimonial{" "}
              <span className="font-normal text-neutral-400">(optional)</span>
            </label>
            <textarea
              {...register("testimonial", {
                maxLength: { value: 5000, message: "Max 5000 characters" },
              })}
              rows={3}
              placeholder="A short quote for current students..."
              className="w-full resize-none rounded-xl border border-neutral-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
            {errors.testimonial && (
              <p className="mt-1 text-xs text-red-500">
                {errors.testimonial.message}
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
              className="flex-1 rounded-xl border border-neutral-200 py-2.5 text-sm font-semibold text-neutral-600 transition hover:bg-neutral-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#0038a8] py-2.5 text-sm font-semibold text-white transition hover:bg-[#002d87] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting && <Loader2 size={14} className="animate-spin" />}
              Add Record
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
const Alumni = () => {
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [createError, setCreateError] = useState("");
  const [togglingId, setTogglingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const { data, isLoading, isError } = useQuery({
    queryKey: ["admin-alumni"],
    queryFn: fetchAlumni,
    staleTime: 30_000,
  });

  const createMutation = useMutation({
    mutationFn: (formData) =>
      axiosInstance.post(API_PATHS.CREATE_ALUMNI, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      }),
    onMutate: () => setCreateError(""),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-alumni"] });
      setIsModalOpen(false);
    },
    onError: (error) => {
      setCreateError(
        error?.response?.data?.message || "Failed to add alumni record.",
      );
    },
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, isActive }) =>
      axiosInstance.patch(API_PATHS.UPDATE_ALUMNI_STATUS(id), { isActive }),
    onMutate: ({ id }) => setTogglingId(id),
    onSettled: () => {
      setTogglingId(null);
      queryClient.invalidateQueries({ queryKey: ["admin-alumni"] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => axiosInstance.delete(API_PATHS.DELETE_ALUMNI(id)),
    onMutate: (id) => setDeletingId(id),
    onSettled: () => {
      setDeletingId(null);
      queryClient.invalidateQueries({ queryKey: ["admin-alumni"] });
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
      title: "Delete Alumni?",
      text: "Are u Sure want to delete this record",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#dc2626",
      confirmButtonText: "Delete",
      cancelButtonText: "Cancel",
    });

    if (result.isConfirmed) {
      deleteMutation.mutate(id);
    }
  },
  [deleteMutation],
);

  const alumniList = data?.data ?? [];

  return (
    <div className="rounded-2xl border border-neutral-200 bg-white shadow-sm">
      <div className="flex flex-col gap-3 border-b border-neutral-100 p-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-neutral-900">Alumni Wall</h1>
          <p className="mt-1 text-sm text-neutral-500">
            Manage alumni records shown to students.
          </p>
        </div>
        <button
          type="button"
          onClick={handleOpenModal}
          className="flex items-center justify-center gap-2 rounded-xl bg-[#0038a8] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#002d87]"
        >
          <Plus size={16} />
          Add Alumni
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-neutral-100 text-left text-xs font-semibold uppercase tracking-wide text-neutral-400">
              <th className="px-4 py-3">Alumni</th>
              <th className="px-3 py-3">Role</th>
              <th className="px-3 py-3 text-center">Status</th>
              <th className="px-3 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr>
                <td
                  colSpan={4}
                  className="px-4 py-10 text-center text-sm text-neutral-400"
                >
                  <Loader2 size={18} className="mx-auto mb-2 animate-spin" />
                  Loading...
                </td>
              </tr>
            ) : isError ? (
              <tr>
                <td
                  colSpan={4}
                  className="px-4 py-10 text-center text-sm text-red-500"
                >
                  Failed to load alumni records.
                </td>
              </tr>
            ) : alumniList.length === 0 ? (
              <tr>
                <td
                  colSpan={4}
                  className="px-4 py-10 text-center text-sm text-neutral-400"
                >
                  No alumni records yet.
                </td>
              </tr>
            ) : (
              alumniList.map((alumni) => (
                <AlumniRow
                  key={alumni._id}
                  alumni={alumni}
                  onToggleStatus={handleToggleStatus}
                  isTogglingStatus={togglingId === alumni._id}
                  onDelete={handleDelete}
                  isDeleting={deletingId === alumni._id}
                />
              ))
            )}
          </tbody>
        </table>
      </div>

      <AddAlumniModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        onCreate={handleCreate}
        isSubmitting={createMutation.isPending}
        serverError={createError}
      />
    </div>
  );
};

export default memo(Alumni);
