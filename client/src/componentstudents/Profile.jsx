
import { memo, useCallback, useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Loader2,
  UserRound,
  Mail,
  BookOpen,
  Layers,
  Camera,
  X, 
} from "lucide-react";

import axiosInstance from "../hooks/Authservice";
import { API_PATHS } from "../apipath";

const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

/* ---------------------------------------------------------
   API calls
--------------------------------------------------------- */
const fetchMyFullProfile = async ({ signal }) => {
  const { data } = await axiosInstance.get(API_PATHS.GET_MY_FULL_PROFILE, {
    signal,
  });
  return data;
};

/* ---------------------------------------------------------
   Sub-components
--------------------------------------------------------- */

const ReadOnlyField = memo(function ReadOnlyField({
  icon: Icon,
  label,
  value,
}) {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-neutral-100 bg-neutral-50/60 px-4 py-3">
      <Icon size={16} className="mt-0.5 shrink-0 text-neutral-400" />
      <div className="min-w-0">
        <p className="text-xs font-medium text-neutral-400">{label}</p>
        <p className="truncate text-sm font-semibold text-neutral-800">
          {value ?? "—"}
        </p>
      </div>
    </div>
  );
});

const ProfileImage = memo(function ProfileImage({
  imageUrl,
  name,
  onImageSelect,
  isUploading,
}) {
  const inputRef = useRef(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false); 

  const handleClick = useCallback(() => {
    inputRef.current?.click();
  }, []);

  const handleChange = useCallback(
    (e) => {
      const file = e.target.files?.[0];
      if (file) onImageSelect(file);
      e.target.value = ""; // allow re-selecting the same file later
    },
    [onImageSelect],
  );

  const initial = name?.charAt(0)?.toUpperCase() ?? "?";

  return (
    <>
      <div className="relative h-24 w-24 shrink-0">
        {imageUrl ? (
          <button
            type="button"
            onClick={() => setIsPreviewOpen(true)} 
            className="h-24 w-24 rounded-full border border-neutral-200 object-cover overflow-hidden transition hover:brightness-95 cursor-pointer focus:outline-none"
            title="Click to view photo"
          >
            <img
              src={imageUrl}
              alt={name}
              className="h-full w-full object-cover"
            />
          </button>
        ) : (
          <div className="flex h-24 w-24 items-center justify-center rounded-full border border-neutral-200 bg-neutral-100 text-2xl font-bold text-neutral-400">
            {initial}
          </div>
        )}

        <button
          type="button"
          onClick={handleClick}
          disabled={isUploading}
          title="Upload new image" // एडिट/अपलोड करने के लिए बटन
          className="absolute bottom-0 right-0 flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-[#0038a8] text-white shadow-sm transition hover:bg-[#002d87] disabled:opacity-60 cursor-pointer"
        >
          {isUploading ? (
            <Loader2 size={14} className="animate-spin" />
          ) : (
            <Camera size={14} />
          )}
        </button>

        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={handleChange}
          className="hidden"
        />
      </div>

      {/* Photo View Modal Overlay */}
      {isPreviewOpen && imageUrl && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral-950/70 backdrop-blur-xs animate-in fade-in duration-200">
          <div
            className="absolute inset-0"
            onClick={() => setIsPreviewOpen(false)}
          />
          <div className="relative max-w-md w-full overflow-hidden rounded-2xl bg-white p-2 shadow-2xl animate-in zoom-in-95 duration-150">
            <button
              type="button"
              onClick={() => setIsPreviewOpen(false)}
              className="absolute top-4 right-4 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-neutral-950/60 text-white hover:bg-neutral-950/80 transition-colors focus:outline-none"
            >
              <X size={16} />
            </button>
            <img
              src={imageUrl}
              alt={name}
              className="w-full h-auto max-h-[75vh] rounded-xl object-contain mx-auto"
            />
          </div>
        </div>
      )}
    </>
  );
});

/* ---------------------------------------------------------
   Main component
--------------------------------------------------------- */
const Profile = () => {
  const queryClient = useQueryClient();

  const [imageError, setImageError] = useState("");
  const [saveError, setSaveError] = useState("");
  const [saveSuccess, setSaveSuccess] = useState("");

  const { data, isLoading, isError } = useQuery({
    queryKey: ["my-full-profile"],
    queryFn: fetchMyFullProfile,
    staleTime: 30_000,
  });

  const profile = data?.data ?? null;
const {
  register,
  handleSubmit,
  reset,
  formState: { errors, isDirty },
} = useForm({
  defaultValues: {
    fatherName: "",
    phoneNumber: "",
    address: "",
  },
});

  // Populate the editable form once profile data arrives — reset() only
  // fires on data change, not on every render.
  useEffect(() => {
    if (profile) {
      reset({
        phoneNumber: profile.phoneNumber ?? "",
        address: profile.address ?? "",
        fatherName: profile.fatherName ?? "",
      });
    }
  }, [profile, reset]);

  const updateMutation = useMutation({
    mutationFn: (payload) =>
      axiosInstance.patch(API_PATHS.UPDATE_MY_PROFILE, payload),
    onMutate: () => {
      setSaveError("");
      setSaveSuccess("");
    },
    onSuccess: (res) => {
      setSaveSuccess(res?.data?.message || "Profile updated successfully.");
      queryClient.invalidateQueries({ queryKey: ["my-full-profile"] });
    },
    onError: (error) => {
      setSaveError(
        error?.response?.data?.message || "Failed to update profile.",
      );
    },
  });

  const imageMutation = useMutation({
    mutationFn: (formData) =>
      axiosInstance.patch(API_PATHS.UPDATE_MY_PROFILE_IMAGE, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      }),
    onMutate: () => setImageError(""),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["my-full-profile"] });
    },
    onError: (error) => {
      setImageError(
        error?.response?.data?.message || "Failed to update image.",
      );
    },
  });

  const handleImageSelect = useCallback(
    (file) => {
      if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
        setImageError("Only JPG, PNG, or WEBP images are allowed.");
        return;
      }

      if (file.size > MAX_IMAGE_SIZE) {
        setImageError("Image size must be under 5MB.");
        return;
      }

      setImageError("");
      const formData = new FormData();
      formData.append("image", file);
      imageMutation.mutate(formData);
    },
    [imageMutation],
  );

  const submitHandler = useCallback(
    (values) => {
      updateMutation.mutate(values);
    },
    [updateMutation],
  );

  if (isLoading) {
    return (
      <div className="flex items-center justify-center gap-2 rounded-2xl border border-neutral-200 bg-white p-16 text-sm text-neutral-400 shadow-sm">
        <Loader2 size={16} className="animate-spin" />
        Loading your profile...
      </div>
    );
  }

  if (isError || !profile) {
    return (
      <div className="rounded-2xl border border-neutral-200 bg-white p-16 text-center text-sm text-red-500 shadow-sm">
        Failed to load profile. Please try again.
      </div>
    );
  }

  const sectionInfo = profile.sectionInfo;

  return (
    <div className="space-y-6">
      {/* Header card: image + system-controlled identity */}
      <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-start">
          <ProfileImage
            imageUrl={profile.profileImageUrl}
            name={profile.name}
            onImageSelect={handleImageSelect}
            isUploading={imageMutation.isPending}
          />

          <div className="min-w-0 flex-1 text-center sm:text-left">
            <h1 className="text-xl font-bold text-neutral-900">
              {profile.name}
            </h1>
            <p className="mt-0.5 text-sm text-neutral-500">{profile.loginId}</p>
            {imageError && (
              <p className="mt-2 text-xs font-medium text-red-600">
                {imageError}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Read-only academic info */}
      <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-sm font-bold text-neutral-900">
          Academic Details
        </h2>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <ReadOnlyField icon={Mail} label="Email" value={profile.email} />
          <ReadOnlyField
            icon={BookOpen}
            label="Course"
            value={profile.course}
          />
          <ReadOnlyField
            icon={Layers}
            label="Year"
            value={
              sectionInfo ? `Year ${sectionInfo.year}` : "Not assigned yet"
            }
          />
          <ReadOnlyField
            icon={Layers}
            label="Semester"
            value={
              sectionInfo
                ? `Semester ${sectionInfo.semester}`
                : "Not assigned yet"
            }
          />
          <ReadOnlyField
            icon={UserRound}
            label="Section"
            value={sectionInfo ? sectionInfo.sectionName : "Not assigned yet"}
          />
        </div>
      </div>

      {/* Editable personal info */}
      <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-sm font-bold text-neutral-900">
          Personal Details
        </h2>

        <form onSubmit={handleSubmit(submitHandler)} className="space-y-4">
          {/* Father's Name */}
          <div>
            <label className="mb-1 block text-xs font-semibold text-neutral-600">
              Father's Name
            </label>
            <input
              {...register("fatherName", {
                required: "Father's name is required",
              })}
              placeholder="e.g. Rajesh Kumar"
              className="w-full rounded-xl border border-neutral-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
            {errors.fatherName && (
              <p className="mt-1 text-xs text-red-500">
                {errors.fatherName.message}
              </p>
            )}
          </div>

          {/* Phone Number */}
          <div>
            <label className="mb-1 block text-xs font-semibold text-neutral-600">
              Phone Number
            </label>
            <input
              type="tel"
              {...register("phoneNumber", {
                required: "Phone number is required",
                pattern: {
                  value: /^[0-9+\-\s]{7,15}$/,
                  message: "Enter a valid phone number",
                },
              })}
              placeholder="e.g. 9876543210"
              className="w-full rounded-xl border border-neutral-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
            {errors.phoneNumber && (
              <p className="mt-1 text-xs text-red-500">
                {errors.phoneNumber.message}
              </p>
            )}
          </div>

          {/* Address */}
          <div>
            <label className="mb-1 block text-xs font-semibold text-neutral-600">
              Address
            </label>
            <textarea
              {...register("address", {
                required: "Address is required",
                maxLength: {
                  value: 300,
                  message: "Address cannot exceed 300 characters",
                },
              })}
              rows={3}
              placeholder="e.g. House no, street, city, state, pincode"
              className="w-full resize-none rounded-xl border border-neutral-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
            {errors.address && (
              <p className="mt-1 text-xs text-red-500">
                {errors.address.message}
              </p>
            )}
          </div>

          {saveError && (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-600">
              {saveError}
            </p>
          )}

          {saveSuccess && (
            <p className="rounded-lg bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-600">
              {saveSuccess}
            </p>
          )}

          <button
            type="submit"
            disabled={updateMutation.isPending || !isDirty}
            className="flex items-center justify-center gap-2 rounded-xl bg-[#0038a8] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#002d87] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {updateMutation.isPending && (
              <Loader2 size={14} className="animate-spin" />
            )}
            Save Changes
          </button>
        </form>
      </div>
    </div>
  );
};

export default memo(Profile);