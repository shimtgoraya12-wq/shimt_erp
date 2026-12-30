// import { memo, useCallback, useMemo, useRef, useState } from "react";
// import { useForm } from "react-hook-form";
// import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
// import {
//   Loader2,
//   UploadCloud,
//   FileText,
//   Trash2,
//   File as FileIcon,
// } from "lucide-react";

// import axiosInstance from "../hooks/Authservice";
// import { API_PATHS } from "../apipath";

// const ACCEPTED_TYPES = [
//   "application/pdf",
//   "application/msword",
//   "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
//   "application/vnd.ms-powerpoint",
//   "application/vnd.openxmlformats-officedocument.presentationml.presentation",
// ];

// const MAX_SIZE_BYTES = 25 * 1024 * 1024;

// /* ---------------------------------------------------------
//    API calls
// --------------------------------------------------------- */
// const fetchAssignments = async ({ signal }) => {
//   const { data } = await axiosInstance.get(API_PATHS.GET_TEACHER_ASSIGNMENTS, {
//     signal,
//   });
//   return data;
// };

// const fetchSectionContent = async ({ queryKey, signal }) => {
//   const [, sectionId] = queryKey;
//   const { data } = await axiosInstance.get(
//     API_PATHS.GET_SECTION_CONTENT(sectionId),
//     { signal },
//   );
//   return data;
// };

// /* ---------------------------------------------------------
//    Sub-components
// --------------------------------------------------------- */

// const SectionTabs = memo(function SectionTabs({ sections, selectedId, onSelect }) {
//   return (
//     <div className="flex flex-wrap gap-2">
//       {sections.map((s) => (
//         <button
//           key={s._id}
//           type="button"
//           onClick={() => onSelect(s._id)}
//           className={`rounded-xl border px-4 py-2.5 text-sm font-semibold transition ${
//             selectedId === s._id
//               ? "border-[#0038a8] bg-blue-50/70 text-[#0038a8]"
//               : "border-neutral-200 text-neutral-600 hover:bg-neutral-50"
//           }`}
//         >
//           {s.sectionName}
//           <span className="ml-1.5 text-xs font-medium text-neutral-400">
//             {s.course}
//           </span>
//         </button>
//       ))}
//     </div>
//   );
// });

// const SubjectSelect = memo(function SubjectSelect({ value, onChange, subjects }) {
//   return (
//     <select
//       value={value}
//       onChange={onChange}
//       className="w-full rounded-xl border border-neutral-200 bg-white px-3 py-2.5 text-sm font-medium text-neutral-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 sm:w-64"
//     >
//       <option value="">Select a subject</option>
//       {subjects.map((s) => (
//         <option key={s._id} value={s._id}>
//           {s.name} ({s.code})
//         </option>
//       ))}
//     </select>
//   );
// });

// const FileDropZone = memo(function FileDropZone({ file, onFileSelect, error }) {
//   const inputRef = useRef(null);

//   const handleClick = useCallback(() => {
//     inputRef.current?.click();
//   }, []);

//   const handleChange = useCallback(
//     (e) => {
//       const selected = e.target.files?.[0];
//       if (selected) onFileSelect(selected);
//     },
//     [onFileSelect],
//   );

//   return (
//     <div>
//       <button
//         type="button"
//         onClick={handleClick}
//         className="flex w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-neutral-200 px-4 py-8 text-center transition hover:border-blue-300 hover:bg-blue-50/30"
//       >
//         <UploadCloud size={28} className="text-neutral-400" />
//         {file ? (
//           <div className="flex items-center gap-2 text-sm font-semibold text-neutral-800">
//             <FileText size={16} className="text-[#0038a8]" />
//             {file.name}
//           </div>
//         ) : (
//           <>
//             <p className="text-sm font-semibold text-neutral-700">
//               Click to select a file
//             </p>
//             <p className="text-xs text-neutral-400">PDF, Word, or PowerPoint · Max 25MB</p>
//           </>
//         )}
//       </button>
//       <input
//         ref={inputRef}
//         type="file"
//         accept=".pdf,.doc,.docx,.ppt,.pptx"
//         onChange={handleChange}
//         className="hidden"
//       />
//       {error && <p className="mt-1.5 text-xs text-red-500">{error}</p>}
//     </div>
//   );
// });
// const ContentRow = memo(function ContentRow({ item, onDelete, isDeleting }) {
//   const handleDelete = useCallback(() => {
//     onDelete(item._id);
//   }, [onDelete, item._id]);

//   return (
//     <div className="flex items-start justify-between gap-3 rounded-xl border border-neutral-200 p-4">
//       <div className="flex min-w-0 items-start gap-3">
//         <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-neutral-100 text-neutral-500">
//           <FileIcon size={16} />
//         </div>

//         <div className="min-w-0">
//           <a
//             href={item.fileUrl}
//             target="_blank"
//             rel="noopener noreferrer"
//             className="block truncate text-sm font-semibold text-[#0038a8] hover:underline"
//           >
//             {item.fileName}
//           </a>

//           <p className="mt-0.5 text-xs text-neutral-500">{item.description}</p>

//           <p className="mt-1 text-[11px] uppercase tracking-wide text-neutral-400">
//             {item.subject?.name} ({item.subject?.code}) ·{" "}
//             {new Date(item.createdAt).toLocaleDateString("en-IN", {
//               day: "2-digit",
//               month: "short",
//               year: "numeric",
//             })}
//           </p>
//         </div>
//       </div>

//       <button
//         type="button"
//         onClick={handleDelete}
//         disabled={isDeleting}
//         className="shrink-0 rounded-lg border border-red-200 p-2 text-red-500 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
//       >
//         {isDeleting ? (
//           <Loader2 size={14} className="animate-spin" />
//         ) : (
//           <Trash2 size={14} />
//         )}
//       </button>
//     </div>
//   );
// });

// /* ---------------------------------------------------------
//    Main component
// --------------------------------------------------------- */
// const UploadContent = () => {
//   const queryClient = useQueryClient();

//   const [selectedSectionId, setSelectedSectionId] = useState(null);
//   const [selectedSubjectId, setSelectedSubjectId] = useState("");
//   const [file, setFile] = useState(null);
//   const [fileError, setFileError] = useState("");
//   const [uploadError, setUploadError] = useState("");
//   const [uploadSuccess, setUploadSuccess] = useState("");
//   const [deletingId, setDeletingId] = useState(null);

//   const {
//     register,
//     handleSubmit,
//     reset,
//     formState: { errors },
//   } = useForm({ defaultValues: { description: "" } });

//   const { data: assignmentsData, isLoading: isAssignmentsLoading } = useQuery({
//     queryKey: ["teacher-assignments"],
//     queryFn: fetchAssignments,
//     staleTime: 60_000,
//   });

//   const assignments = assignmentsData?.data ?? [];

//   const sectionsForTabs = useMemo(() => {
//     const seen = new Set();
//     const list = [];
//     assignments.forEach((a) => {
//       if (!seen.has(a.section._id)) {
//         seen.add(a.section._id);
//         list.push(a.section);
//       }
//     });
//     return list;
//   }, [assignments]);

//   const subjectsForSelectedSection = useMemo(() => {
//     return assignments
//       .filter((a) => a.section._id === selectedSectionId)
//       .map((a) => a.subject);
//   }, [assignments, selectedSectionId]);

//   const { data: contentData, isLoading: isContentLoading } = useQuery({
//     queryKey: ["section-content", selectedSectionId],
//     queryFn: fetchSectionContent,
//     enabled: Boolean(selectedSectionId),
//     staleTime: 15_000,
//   });

//   const uploadMutation = useMutation({
//     mutationFn: (formData) =>
//       axiosInstance.post(API_PATHS.UPLOAD_CONTENT, formData, {
//         headers: { "Content-Type": "multipart/form-data" },
//       }),
//     onMutate: () => {
//       setUploadError("");
//       setUploadSuccess("");
//     },
//     onSuccess: (res) => {
//       setUploadSuccess(res?.data?.message || "Uploaded successfully.");
//       setFile(null);
//       reset();
//       queryClient.invalidateQueries({ queryKey: ["section-content", selectedSectionId] });
//     },
//     onError: (error) => {
//       setUploadError(error?.response?.data?.message || "Failed to upload content.");
//     },
//   });

//   const deleteMutation = useMutation({
//     mutationFn: (id) => axiosInstance.delete(API_PATHS.DELETE_CONTENT(id)),
//     onMutate: (id) => setDeletingId(id),
//     onSettled: () => {
//       setDeletingId(null);
//       queryClient.invalidateQueries({ queryKey: ["section-content", selectedSectionId] });
//     },
//   });

//   const handleSelectSection = useCallback((id) => {
//     setSelectedSectionId(id);
//     setSelectedSubjectId("");
//     setFile(null);
//     setFileError("");
//     setUploadError("");
//     setUploadSuccess("");
//   }, []);

//   const handleSubjectChange = useCallback((e) => {
//     setSelectedSubjectId(e.target.value);
//   }, []);

//   const handleFileSelect = useCallback((selected) => {
//     if (!ACCEPTED_TYPES.includes(selected.type)) {
//       setFileError("Only PDF, Word, or PowerPoint files are allowed.");
//       setFile(null);
//       return;
//     }

//     if (selected.size > MAX_SIZE_BYTES) {
//       setFileError("File size must be under 25MB.");
//       setFile(null);
//       return;
//     }

//     setFileError("");
//     setFile(selected);
//   }, []);

//   const handleDelete = useCallback(
//     (id) => deleteMutation.mutate(id),
//     [deleteMutation],
//   );

//   const submitHandler = useCallback(
//     (values) => {
//       if (!selectedSectionId || !selectedSubjectId) {
//         setUploadError("Please select a section and subject.");
//         return;
//       }

//       if (!file) {
//         setFileError("Please select a file to upload.");
//         return;
//       }

//       const formData = new FormData();
//       formData.append("section", selectedSectionId);
//       formData.append("subject", selectedSubjectId);
//       formData.append("description", values.description);
//       formData.append("file", file);

//       uploadMutation.mutate(formData);
//     },
//     [selectedSectionId, selectedSubjectId, file, uploadMutation],
//   );

//   const contentList = contentData?.data ?? [];

//   return (
//     <div className="rounded-2xl border border-neutral-200 bg-white shadow-sm">
//       <div className="border-b border-neutral-100 p-6">
//         <h1 className="text-xl font-bold text-neutral-900">Upload Content</h1>
//         <p className="mt-1 text-sm text-neutral-500">
//           Share notes, PDFs, or slides with your section's students.
//         </p>
//       </div>

//       <div className="border-b border-neutral-100 p-6">
//         {isAssignmentsLoading ? (
//           <div className="flex items-center gap-2 text-sm text-neutral-400">
//             <Loader2 size={16} className="animate-spin" />
//             Loading your assignments...
//           </div>
//         ) : sectionsForTabs.length === 0 ? (
//           <p className="text-sm text-neutral-400">
//             No lectures assigned to you in the timetable yet.
//           </p>
//         ) : (
//           <SectionTabs
//             sections={sectionsForTabs}
//             selectedId={selectedSectionId}
//             onSelect={handleSelectSection}
//           />
//         )}
//       </div>

//       {selectedSectionId && (
//         <>
//           <div className="border-b border-neutral-100 p-6">
//             <form onSubmit={handleSubmit(submitHandler)} className="space-y-4">
//               <SubjectSelect
//                 value={selectedSubjectId}
//                 onChange={handleSubjectChange}
//                 subjects={subjectsForSelectedSection}
//               />

//               <FileDropZone file={file} onFileSelect={handleFileSelect} error={fileError} />

//               <div>
//                 <label className="mb-1 block text-xs font-semibold text-neutral-600">
//                   Description
//                 </label>
//                 <textarea
//                   {...register("description", {
//                     required: "A short description is required",
//                     maxLength: { value: 500, message: "Max 500 characters" },
//                   })}
//                   rows={3}
//                   placeholder="e.g. Chapter 4 notes — covers normalization and ER diagrams"
//                   className="w-full resize-none rounded-xl border border-neutral-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
//                 />
//                 {errors.description && (
//                   <p className="mt-1 text-xs text-red-500">{errors.description.message}</p>
//                 )}
//               </div>

//               {uploadError && (
//                 <p className="rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-600">
//                   {uploadError}
//                 </p>
//               )}
//               {uploadSuccess && (
//                 <p className="rounded-lg bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-600">
//                   {uploadSuccess}
//                 </p>
//               )}

//               <button
//                 type="submit"
//                 disabled={uploadMutation.isPending || !selectedSubjectId}
//                 className="flex items-center justify-center gap-2 rounded-xl bg-[#0038a8] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#002d87] disabled:cursor-not-allowed disabled:opacity-50"
//               >
//                 {uploadMutation.isPending && (
//                   <Loader2 size={14} className="animate-spin" />
//                 )}
//                 Submit
//               </button>
//             </form>
//           </div>

//           <div className="p-6">
//             <h3 className="mb-3 text-sm font-bold text-neutral-900">
//               Uploaded Content
//             </h3>

//             {isContentLoading ? (
//               <div className="flex items-center gap-2 text-sm text-neutral-400">
//                 <Loader2 size={16} className="animate-spin" />
//                 Loading...
//               </div>
//             ) : contentList.length === 0 ? (
//               <p className="text-sm text-neutral-400">No content uploaded yet.</p>
//             ) : (
//               <div className="space-y-3">
//                 {contentList.map((item) => (
//                   <ContentRow
//                     key={item._id}
//                     item={item}
//                     onDelete={handleDelete}
//                     isDeleting={deletingId === item._id}
//                   />
//                 ))}
//               </div>
//             )}
//           </div>
//         </>
//       )}
//     </div>
//   );
// };

// export default memo(UploadContent);

import { memo, useCallback, useMemo, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Swal from "sweetalert2";
import {
  Loader2,
  UploadCloud,
  FileText,
  Trash2,
  File as FileIcon,
} from "lucide-react";

import axiosInstance from "../hooks/Authservice";
import { API_PATHS } from "../apipath";

const ACCEPTED_TYPES = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-powerpoint",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation",
];

const MAX_SIZE_BYTES = 25 * 1024 * 1024;

/* ---------------------------------------------------------
   API calls
--------------------------------------------------------- */
const fetchAssignments = async ({ signal }) => {
  const { data } = await axiosInstance.get(API_PATHS.GET_TEACHER_ASSIGNMENTS, {
    signal,
  });
  return data;
};

const fetchSectionContent = async ({ queryKey, signal }) => {
  const [, sectionId] = queryKey;
  const { data } = await axiosInstance.get(
    API_PATHS.GET_SECTION_CONTENT(sectionId),
    { signal },
  );
  return data;
};

/* ---------------------------------------------------------
   Sub-components
--------------------------------------------------------- */

const SectionTabs = memo(function SectionTabs({
  sections,
  selectedId,
  onSelect,
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {sections.map((s) => (
        <button
          key={s._id}
          type="button"
          onClick={() => onSelect(s._id)}
          className={`rounded-xl border px-4 py-2.5 text-sm font-semibold transition ${
            selectedId === s._id
              ? "border-[#0038a8] bg-blue-50/70 text-[#0038a8]"
              : "border-neutral-200 text-neutral-600 hover:bg-neutral-50"
          }`}
        >
          {s.sectionName}
          <span className="ml-1.5 text-xs font-medium text-neutral-400">
            {s.course}
          </span>
        </button>
      ))}
    </div>
  );
});

const SubjectSelect = memo(function SubjectSelect({
  value,
  onChange,
  subjects,
}) {
  return (
    <select
      value={value}
      onChange={onChange}
      className="w-full rounded-xl border border-neutral-200 bg-white px-3 py-2.5 text-sm font-medium text-neutral-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 sm:w-64"
    >
      <option value="">Select a subject</option>
      {subjects.map((s) => (
        <option key={s._id} value={s._id}>
          {s.name} ({s.code})
        </option>
      ))}
    </select>
  );
});

const FileDropZone = memo(function FileDropZone({ file, onFileSelect, error }) {
  const inputRef = useRef(null);

  const handleClick = useCallback(() => {
    inputRef.current?.click();
  }, []);

  const handleChange = useCallback(
    (e) => {
      const selected = e.target.files?.[0];
      if (selected) onFileSelect(selected);
    },
    [onFileSelect],
  );

  return (
    <div>
      <button
        type="button"
        onClick={handleClick}
        className="flex w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-neutral-200 px-4 py-8 text-center transition hover:border-blue-300 hover:bg-blue-50/30"
      >
        <UploadCloud size={28} className="text-neutral-400" />
        {file ? (
          <div className="flex items-center gap-2 text-sm font-semibold text-neutral-800">
            <FileText size={16} className="text-[#0038a8]" />
            {file.name}
          </div>
        ) : (
          <>
            <p className="text-sm font-semibold text-neutral-700">
              Click to select a file
            </p>
            <p className="text-xs text-neutral-400">
              PDF, Word, or PowerPoint · Max 25MB
            </p>
          </>
        )}
      </button>
      <input
        ref={inputRef}
        type="file"
        accept=".pdf,.doc,.docx,.ppt,.pptx"
        onChange={handleChange}
        className="hidden"
      />
      {error && <p className="mt-1.5 text-xs text-red-500">{error}</p>}
    </div>
  );
});
const ContentRow = memo(function ContentRow({ item, onDelete, isDeleting }) {
  const handleDelete = useCallback(() => {
    onDelete(item._id);
  }, [onDelete, item._id]);

  return (
    <div className="flex items-start justify-between gap-3 rounded-xl border border-neutral-200 p-4">
      <div className="flex min-w-0 items-start gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-neutral-100 text-neutral-500">
          <FileIcon size={16} />
        </div>

        <div className="min-w-0">
          <a
            href={item.fileUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="block truncate text-sm font-semibold text-[#0038a8] hover:underline"
          >
            {item.fileName}
          </a>

          <p className="mt-0.5 text-xs text-neutral-500">{item.description}</p>

          <p className="mt-1 text-[11px] uppercase tracking-wide text-neutral-400">
            {item.subject?.name} ({item.subject?.code}) ·{" "}
            {new Date(item.createdAt).toLocaleDateString("en-IN", {
              day: "2-digit",
              month: "short",
              year: "numeric",
            })}
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={handleDelete}
        disabled={isDeleting}
        className="shrink-0 rounded-lg border border-red-200 p-2 text-red-500 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isDeleting ? (
          <Loader2 size={14} className="animate-spin" />
        ) : (
          <Trash2 size={14} />
        )}
      </button>
    </div>
  );
});

/* ---------------------------------------------------------
   Main component
--------------------------------------------------------- */
const UploadContent = () => {
  const queryClient = useQueryClient();

  const [selectedSectionId, setSelectedSectionId] = useState(null);
  const [selectedSubjectId, setSelectedSubjectId] = useState("");
  const [file, setFile] = useState(null);
  const [fileError, setFileError] = useState("");
  const [uploadError, setUploadError] = useState("");
  const [uploadSuccess, setUploadSuccess] = useState("");
  const [deletingId, setDeletingId] = useState(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({ defaultValues: { description: "" } });

  const { data: assignmentsData, isLoading: isAssignmentsLoading } = useQuery({
    queryKey: ["teacher-assignments"],
    queryFn: fetchAssignments,
    staleTime: 60_000,
  });

  const assignments = assignmentsData?.data ?? [];

  const sectionsForTabs = useMemo(() => {
    const seen = new Set();
    const list = [];
    assignments.forEach((a) => {
      if (!seen.has(a.section._id)) {
        seen.add(a.section._id);
        list.push(a.section);
      }
    });
    return list;
  }, [assignments]);

  const subjectsForSelectedSection = useMemo(() => {
    return assignments
      .filter((a) => a.section._id === selectedSectionId)
      .map((a) => a.subject);
  }, [assignments, selectedSectionId]);

  const { data: contentData, isLoading: isContentLoading } = useQuery({
    queryKey: ["section-content", selectedSectionId],
    queryFn: fetchSectionContent,
    enabled: Boolean(selectedSectionId),
    staleTime: 15_000,
  });

  const uploadMutation = useMutation({
    mutationFn: (formData) =>
      axiosInstance.post(API_PATHS.UPLOAD_CONTENT, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      }),
    onMutate: () => {
      setUploadError("");
      setUploadSuccess("");
    },
    onSuccess: (res) => {
      setUploadSuccess(res?.data?.message || "Uploaded successfully.");
      setFile(null);
      reset();
      queryClient.invalidateQueries({
        queryKey: ["section-content", selectedSectionId],
      });
    },
    onError: (error) => {
      setUploadError(
        error?.response?.data?.message || "Failed to upload content.",
      );
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => axiosInstance.delete(API_PATHS.DELETE_CONTENT(id)),
    onMutate: (id) => setDeletingId(id),
    onSettled: () => {
      setDeletingId(null);
      queryClient.invalidateQueries({
        queryKey: ["section-content", selectedSectionId],
      });
    },
  });

  const handleSelectSection = useCallback((id) => {
    setSelectedSectionId(id);
    setSelectedSubjectId("");
    setFile(null);
    setFileError("");
    setUploadError("");
    setUploadSuccess("");
  }, []);

  const handleSubjectChange = useCallback((e) => {
    setSelectedSubjectId(e.target.value);
  }, []);

  const handleFileSelect = useCallback((selected) => {
    if (!ACCEPTED_TYPES.includes(selected.type)) {
      setFileError("Only PDF, Word, or PowerPoint files are allowed.");
      setFile(null);
      return;
    }

    if (selected.size > MAX_SIZE_BYTES) {
      setFileError("File size must be under 25MB.");
      setFile(null);
      return;
    }

    setFileError("");
    setFile(selected);
  }, []);

  const handleDelete = useCallback(
    async (id) => {
      const result = await Swal.fire({
        title: "Delete Content?",
        text: "This content will be permanently deleted.",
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

  const submitHandler = useCallback(
    (values) => {
      if (!selectedSectionId || !selectedSubjectId) {
        setUploadError("Please select a section and subject.");
        return;
      }

      if (!file) {
        setFileError("Please select a file to upload.");
        return;
      }

      const formData = new FormData();
      formData.append("section", selectedSectionId);
      formData.append("subject", selectedSubjectId);
      formData.append("description", values.description);
      formData.append("file", file);

      uploadMutation.mutate(formData);
    },
    [selectedSectionId, selectedSubjectId, file, uploadMutation],
  );

  const contentList = contentData?.data ?? [];

  return (
    <div className="rounded-2xl border border-neutral-200 bg-white shadow-sm">
      <div className="border-b border-neutral-100 p-6">
        <h1 className="text-xl font-bold text-neutral-900">Upload Content</h1>
        <p className="mt-1 text-sm text-neutral-500">
          Share notes, PDFs, or slides with your section's students.
        </p>
      </div>

      <div className="border-b border-neutral-100 p-6">
        {isAssignmentsLoading ? (
          <div className="flex items-center gap-2 text-sm text-neutral-400">
            <Loader2 size={16} className="animate-spin" />
            Loading your assignments...
          </div>
        ) : sectionsForTabs.length === 0 ? (
          <p className="text-sm text-neutral-400">
            No lectures assigned to you in the timetable yet.
          </p>
        ) : (
          <SectionTabs
            sections={sectionsForTabs}
            selectedId={selectedSectionId}
            onSelect={handleSelectSection}
          />
        )}
      </div>

      {selectedSectionId && (
        <>
          <div className="border-b border-neutral-100 p-6">
            <form onSubmit={handleSubmit(submitHandler)} className="space-y-4">
              <SubjectSelect
                value={selectedSubjectId}
                onChange={handleSubjectChange}
                subjects={subjectsForSelectedSection}
              />

              <FileDropZone
                file={file}
                onFileSelect={handleFileSelect}
                error={fileError}
              />

              <div>
                <label className="mb-1 block text-xs font-semibold text-neutral-600">
                  Description
                </label>
                <textarea
                  {...register("description", {
                    required: "A short description is required",
                    maxLength: { value: 500, message: "Max 500 characters" },
                  })}
                  rows={3}
                  placeholder="e.g. Chapter 4 notes — covers normalization and ER diagrams"
                  className="w-full resize-none rounded-xl border border-neutral-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
                {errors.description && (
                  <p className="mt-1 text-xs text-red-500">
                    {errors.description.message}
                  </p>
                )}
              </div>

              {uploadError && (
                <p className="rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-600">
                  {uploadError}
                </p>
              )}
              {uploadSuccess && (
                <p className="rounded-lg bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-600">
                  {uploadSuccess}
                </p>
              )}

              <button
                type="submit"
                disabled={uploadMutation.isPending || !selectedSubjectId}
                className="flex items-center justify-center gap-2 rounded-xl bg-[#0038a8] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#002d87] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {uploadMutation.isPending && (
                  <Loader2 size={14} className="animate-spin" />
                )}
                Submit
              </button>
            </form>
          </div>

          <div className="p-6">
            <h3 className="mb-3 text-sm font-bold text-neutral-900">
              Uploaded Content
            </h3>

            {isContentLoading ? (
              <div className="flex items-center gap-2 text-sm text-neutral-400">
                <Loader2 size={16} className="animate-spin" />
                Loading...
              </div>
            ) : contentList.length === 0 ? (
              <p className="text-sm text-neutral-400">
                No content uploaded yet.
              </p>
            ) : (
              <div className="space-y-3">
                {contentList.map((item) => (
                  <ContentRow
                    key={item._id}
                    item={item}
                    onDelete={handleDelete}
                    isDeleting={deletingId === item._id}
                  />
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default memo(UploadContent);