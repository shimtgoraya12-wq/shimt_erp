// import { useState, useMemo } from "react";
// import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
// import {
//   FileText,
//   UploadCloud,
//   CheckCircle2,
//   Loader2,
//   Eye,
//   AlertCircle,
//   BookOpen,
//   X,
// } from "lucide-react";
// import axiosInstance from "../hooks/Authservice";
// import { API_PATHS } from "../apipath";

// const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB
// const ASSIGNMENT_NUMBERS = [1, 2];

// const fetchMyTimetable = async () => {
//   const { data } = await axiosInstance.get(API_PATHS.GET_MY_SECTION_TIMETABLE);
//   return data?.data ?? [];
// };

// const fetchAssignmentStatus = async ({ section, subject }) => {
//   const { data } = await axiosInstance.get(API_PATHS.GET_ASSIGNMENT_STATUS, {
//     params: { section, subject },
//   });
//   return data?.data ?? [];
// };

// const submitAssignmentRequest = async ({
//   section,
//   subject,
//   assignmentNumber,
//   file,
// }) => {
//   const formData = new FormData();
//   formData.append("section", section);
//   formData.append("subject", subject);
//   formData.append("assignmentNumber", assignmentNumber);
//   formData.append("file", file);

//   const { data } = await axiosInstance.post(
//     API_PATHS.SUBMIT_ASSIGNMENT,
//     formData,
//     { headers: { "Content-Type": "multipart/form-data" } },
//   );
//   return data;
// };

// // Fetches the PDF as a blob (auth header attached by axiosInstance) and
// // opens it in a new tab — never a raw downloadable link, matching the
// // backend's "preview only" contract.
// const previewSubmission = async (submissionId) => {
//   const { data } = await axiosInstance.get(
//     API_PATHS.PREVIEW_ASSIGNMENT(submissionId),
//     { responseType: "blob" },
//   );
//   const blobUrl = URL.createObjectURL(
//     new Blob([data], { type: "application/pdf" }),
//   );
//   window.open(blobUrl, "_blank", "noopener,noreferrer");
//   setTimeout(() => URL.revokeObjectURL(blobUrl), 30_000);
// };

// const UploadCard = ({
//   section,
//   subject,
//   assignmentNumber,
//   statusEntry,
//   onUploaded,
// }) => {
//   const [selectedFile, setSelectedFile] = useState(null);
//   const [localError, setLocalError] = useState("");
//   const [previewLoading, setPreviewLoading] = useState(false);
//   const inputId = `assignment-file-${assignmentNumber}`;

//   const mutation = useMutation({
//     mutationFn: submitAssignmentRequest,
//     onSuccess: () => {
//       setSelectedFile(null);
//       onUploaded();
//     },
//     onError: (err) => {
//       setLocalError(
//         err?.response?.data?.message || "Upload failed. Please try again.",
//       );
//     },
//   });

//   const handleFileChange = (e) => {
//     const file = e.target.files?.[0];
//     setLocalError("");
//     if (!file) return setSelectedFile(null);

//     if (file.type !== "application/pdf") {
//       setLocalError("Only PDF files are allowed.");
//       e.target.value = "";
//       return setSelectedFile(null);
//     }
//     if (file.size > MAX_FILE_SIZE) {
//       setLocalError("File size must not exceed 5 MB.");
//       e.target.value = "";
//       return setSelectedFile(null);
//     }
//     setSelectedFile(file);
//   };

//   const handleSubmit = () => {
//     if (!selectedFile) {
//       setLocalError("Please choose a PDF file first.");
//       return;
//     }
//     setLocalError("");
//     mutation.mutate({ section, subject, assignmentNumber, file: selectedFile });
//   };

//   const handlePreview = async () => {
//     if (!statusEntry?.submissionId) return;
//     setPreviewLoading(true);
//     try {
//       await previewSubmission(statusEntry.submissionId);
//     } catch {
//       setLocalError("Could not open preview. Please try again.");
//     } finally {
//       setPreviewLoading(false);
//     }
//   };

//   const isSubmitted = Boolean(statusEntry?.isSubmitted);

//   return (
//     <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-xs">
//       <div className="flex items-center justify-between">
//         <div>
//           <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider">
//             Assignment {assignmentNumber}
//           </span>
//           <h3 className="text-sm font-bold text-neutral-900 mt-0.5">
//             {isSubmitted ? "Submitted" : "Not Submitted"}
//           </h3>
//         </div>

//         {isSubmitted ? (
//           <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-bold text-emerald-700">
//             <CheckCircle2 size={12} />
//             Done
//           </span>
//         ) : (
//           <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-[10px] font-bold text-amber-700">
//             <AlertCircle size={12} />
//             Pending
//           </span>
//         )}
//       </div>

//       {isSubmitted ? (
//         <div className="mt-5 space-y-3">
//           <div className="flex items-center gap-2 rounded-xl border border-neutral-100 bg-neutral-50 px-3 py-2.5">
//             <FileText size={16} className="text-neutral-400 flex-shrink-0" />
//             <div className="min-w-0 flex-1">
//               <p className="truncate text-xs font-semibold text-neutral-800">
//                 {statusEntry.fileName}
//               </p>
//               <p className="text-[10px] text-neutral-400 mt-0.5">
//                 Submitted on{" "}
//                 {new Date(statusEntry.submittedAt).toLocaleDateString(
//                   "en-US",
//                   { day: "numeric", month: "short", year: "numeric" },
//                 )}
//               </p>
//             </div>
//           </div>

//           <button
//             type="button"
//             onClick={handlePreview}
//             disabled={previewLoading}
//             className="flex w-full items-center justify-center gap-2 rounded-lg border border-neutral-200 py-2 text-xs font-semibold text-neutral-700 hover:bg-neutral-50 disabled:opacity-60"
//           >
//             {previewLoading ? (
//               <Loader2 size={14} className="animate-spin" />
//             ) : (
//               <Eye size={14} />
//             )}
//             Preview PDF
//           </button>

//           <p className="text-[10px] text-neutral-400 text-center">
//             Submissions are final — they cannot be edited or re-uploaded.
//           </p>
//         </div>
//       ) : (
//         <div className="mt-5 space-y-3">
//           <label
//             htmlFor={inputId}
//             className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-neutral-200 px-4 py-6 text-center hover:border-blue-300 hover:bg-blue-50/30 transition-colors"
//           >
//             <UploadCloud size={22} className="text-neutral-400" />
//             <span className="text-xs font-semibold text-neutral-600">
//               {selectedFile ? selectedFile.name : "Click to choose a PDF"}
//             </span>
//             <span className="text-[10px] text-neutral-400">
//               PDF only, up to 5 MB
//             </span>
//             <input
//               id={inputId}
//               type="file"
//               accept="application/pdf"
//               className="hidden"
//               onChange={handleFileChange}
//             />
//           </label>

//           {selectedFile && (
//             <button
//               type="button"
//               onClick={() => setSelectedFile(null)}
//               className="inline-flex items-center gap-1 text-[10px] font-semibold text-neutral-400 hover:text-red-600"
//             >
//               <X size={12} />
//               Remove file
//             </button>
//           )}

//           {localError && (
//             <p className="text-[11px] font-semibold text-red-600">
//               {localError}
//             </p>
//           )}

//           <button
//             type="button"
//             onClick={handleSubmit}
//             disabled={mutation.isPending || !selectedFile}
//             className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 py-2.5 text-xs font-bold text-white hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
//           >
//             {mutation.isPending ? (
//               <>
//                 <Loader2 size={14} className="animate-spin" />
//                 Uploading...
//               </>
//             ) : (
//               "Submit Assignment"
//             )}
//           </button>
//         </div>
//       )}
//     </div>
//   );
// };

// const Assignments = () => {
//   const queryClient = useQueryClient();

//   const {
//     data: timetableData,
//     isLoading: isTimetableLoading,
//     error: timetableError,
//   } = useQuery({
//     queryKey: ["student-timetable-for-assignments"],
//     queryFn: fetchMyTimetable,
//   });

//   const subjects = useMemo(() => {
//     if (!timetableData?.length) return [];
//     const map = new Map();
//     timetableData.forEach((slot) => {
//       const subj = slot.subject;
//       if (subj?._id && !map.has(subj._id)) {
//         map.set(subj._id, subj);
//       }
//     });
//     return Array.from(map.values());
//   }, [timetableData]);

//   // Student's active section — derived from the first timetable slot,
//   // since GET_MY_SECTION_TIMETABLE is already scoped to their section.
//   const sectionId = useMemo(() => {
//     const slot = timetableData?.[0];
//     if (!slot?.section) return null;
//     return typeof slot.section === "object" ? slot.section._id : slot.section;
//   }, [timetableData]);

//   const [selectedSubjectId, setSelectedSubjectId] = useState(null);
//   const activeSubjectId = selectedSubjectId || subjects[0]?._id || null;

//   const {
//     data: statusData,
//     isLoading: isStatusLoading,
//     error: statusError,
//   } = useQuery({
//     queryKey: ["assignment-status", sectionId, activeSubjectId],
//     queryFn: () =>
//       fetchAssignmentStatus({ section: sectionId, subject: activeSubjectId }),
//     enabled: Boolean(sectionId && activeSubjectId),
//   });

//   const statusByNumber = useMemo(() => {
//     const map = new Map();
//     (statusData ?? []).forEach((s) => map.set(s.assignmentNumber, s));
//     return map;
//   }, [statusData]);

//   const refreshStatus = () => {
//     queryClient.invalidateQueries({
//       queryKey: ["assignment-status", sectionId, activeSubjectId],
//     });
//   };

//   if (isTimetableLoading) {
//     return (
//       <div className="flex min-h-[400px] flex-col items-center justify-center gap-2">
//         <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
//         <p className="text-sm text-neutral-500">Loading your subjects...</p>
//       </div>
//     );
//   }

//   if (timetableError || !subjects.length) {
//     return (
//       <div className="rounded-2xl border border-neutral-200 bg-white p-12 text-center">
//         <BookOpen className="mx-auto h-12 w-12 text-neutral-300" />
//         <p className="mt-4 text-sm font-semibold text-neutral-900">
//           No Subjects Found
//         </p>
//         <p className="text-xs text-neutral-400 mt-1">
//           You aren't registered for any active subjects yet.
//         </p>
//       </div>
//     );
//   }

//   return (
//     <div className="space-y-6">
//       <div>
//         <h1 className="text-xl font-bold text-neutral-900">Assignments</h1>
//         <p className="text-xs text-neutral-500 mt-1">
//           Upload your assignment PDFs and track submission status.
//         </p>
//       </div>

//       {/* Subject picker */}
//       <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
//         {subjects.map((subject) => (
//           <button
//             key={subject._id}
//             onClick={() => setSelectedSubjectId(subject._id)}
//             className={`flex flex-col items-start p-4 rounded-xl border text-left transition-all
//               ${
//                 activeSubjectId === subject._id
//                   ? "border-blue-600 bg-white shadow-md shadow-blue-50/50 ring-1 ring-blue-600"
//                   : "border-neutral-200 bg-white hover:border-neutral-300"
//               }`}
//           >
//             <span className="text-[10px] font-bold text-neutral-400 uppercase">
//               {subject.code}
//             </span>
//             <span className="text-sm font-bold text-neutral-900 mt-0.5 truncate w-full">
//               {subject.name}
//             </span>
//           </button>
//         ))}
//       </div>

//       {/* Assignment cards for selected subject */}
//       {isStatusLoading ? (
//         <div className="flex min-h-[200px] items-center justify-center">
//           <Loader2 className="h-6 w-6 animate-spin text-blue-600" />
//         </div>
//       ) : statusError ? (
//         <div className="rounded-2xl border border-red-100 bg-red-50 p-6 text-center text-xs font-semibold text-red-600">
//           Could not load assignment status. Please try again.
//         </div>
//       ) : (
//         <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
//           {ASSIGNMENT_NUMBERS.map((num) => (
//             <UploadCard
//               key={num}
//               section={sectionId}
//               subject={activeSubjectId}
//               assignmentNumber={num}
//               statusEntry={statusByNumber.get(num)}
//               onUploaded={refreshStatus}
//             />
//           ))}
//         </div>
//       )}
//     </div>
//   );
// };

// export default Assignments;

import { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  FileText,
  UploadCloud,
  CheckCircle2,
  Loader2,
  Eye,
  AlertCircle,
  BookOpen,
  X,
} from "lucide-react";
import axiosInstance from "../hooks/Authservice";
import { API_PATHS } from "../apipath";

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB
const ASSIGNMENT_NUMBERS = [1, 2];

const fetchMyTimetable = async () => {
  const { data } = await axiosInstance.get(API_PATHS.GET_MY_SECTION_TIMETABLE);
  return data?.data ?? [];
};

const fetchAssignmentStatus = async ({ section, subject }) => {
  const { data } = await axiosInstance.get(API_PATHS.GET_ASSIGNMENT_STATUS, {
    params: { section, subject },
  });
  return data?.data ?? [];
};

const submitAssignmentRequest = async ({
  section,
  subject,
  assignmentNumber,
  file,
}) => {
  const formData = new FormData();
  formData.append("section", section);
  formData.append("subject", subject);
  formData.append("assignmentNumber", assignmentNumber);
  formData.append("file", file);

  const { data } = await axiosInstance.post(
    API_PATHS.SUBMIT_ASSIGNMENT,
    formData,
    { headers: { "Content-Type": "multipart/form-data" } },
  );
  return data;
};

// Fetches the PDF as a blob (auth header attached by axiosInstance) and
// opens it in a new tab — never a raw downloadable link, matching the
// backend's "preview only" contract.
const previewSubmission = async (submissionId) => {
  const { data } = await axiosInstance.get(
    API_PATHS.PREVIEW_ASSIGNMENT(submissionId),
    { responseType: "blob" },
  );
  const blobUrl = URL.createObjectURL(
    new Blob([data], { type: "application/pdf" }),
  );
  window.open(blobUrl, "_blank", "noopener,noreferrer");
  setTimeout(() => URL.revokeObjectURL(blobUrl), 30_000);
};

const UploadCard = ({
  section,
  subject,
  assignmentNumber,
  statusEntry,
  onUploaded,
}) => {
  const [selectedFile, setSelectedFile] = useState(null);
  const [localError, setLocalError] = useState("");
  const [previewLoading, setPreviewLoading] = useState(false);
  const inputId = `assignment-file-${assignmentNumber}`;

  const mutation = useMutation({
    mutationFn: submitAssignmentRequest,
    onSuccess: () => {
      setSelectedFile(null);
      onUploaded();
    },
    onError: (err) => {
      setLocalError(
        err?.response?.data?.message || "Upload failed. Please try again.",
      );
    },
  });

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    setLocalError("");
    if (!file) return setSelectedFile(null);

    if (file.type !== "application/pdf") {
      setLocalError("Only PDF files are allowed.");
      e.target.value = "";
      return setSelectedFile(null);
    }
    if (file.size > MAX_FILE_SIZE) {
      setLocalError("File size must not exceed 5 MB.");
      e.target.value = "";
      return setSelectedFile(null);
    }
    setSelectedFile(file);
  };

  const handleSubmit = () => {
    if (!selectedFile) {
      setLocalError("Please choose a PDF file first.");
      return;
    }
    setLocalError("");
    mutation.mutate({ section, subject, assignmentNumber, file: selectedFile });
  };

  const handlePreview = async () => {
    if (!statusEntry?.submissionId) return;
    setPreviewLoading(true);
    try {
      await previewSubmission(statusEntry.submissionId);
    } catch {
      setLocalError("Could not open preview. Please try again.");
    } finally {
      setPreviewLoading(false);
    }
  };

  const isSubmitted = Boolean(statusEntry?.isSubmitted);

  return (
    <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-xs">
      <div className="flex items-center justify-between">
        <div>
          <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider">
            Assignment {assignmentNumber}
          </span>
          <h3 className="text-sm font-bold text-neutral-900 mt-0.5">
            {isSubmitted ? "Submitted" : "Not Submitted"}
          </h3>
        </div>

        {isSubmitted ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-bold text-emerald-700">
            <CheckCircle2 size={12} />
            Done
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-[10px] font-bold text-amber-700">
            <AlertCircle size={12} />
            Pending
          </span>
        )}
      </div>

      {isSubmitted ? (
        <div className="mt-5 space-y-3">
          <div className="flex items-center gap-2 rounded-xl border border-neutral-100 bg-neutral-50 px-3 py-2.5">
            <FileText size={16} className="text-neutral-400 flex-shrink-0" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-neutral-800">
                {statusEntry.fileName}
              </p>
              <p className="text-[10px] text-neutral-400 mt-0.5">
                Submitted on{" "}
                {new Date(statusEntry.submittedAt).toLocaleDateString("en-US", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                })}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handlePreview}
            disabled={previewLoading}
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-neutral-200 py-2 text-xs font-semibold text-neutral-700 hover:bg-neutral-50 disabled:opacity-60"
          >
            {previewLoading ? (
              <Loader2 size={14} className="animate-spin" />
            ) : (
              <Eye size={14} />
            )}
            Preview PDF
          </button>

          <p className="text-[10px] text-neutral-400 text-center">
            Submissions are final — they cannot be edited or re-uploaded.
          </p>
        </div>
      ) : (
        <div className="mt-5 space-y-3">
          <label
            htmlFor={inputId}
            className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-neutral-200 px-4 py-6 text-center hover:border-blue-300 hover:bg-blue-50/30 transition-colors"
          >
            <UploadCloud size={22} className="text-neutral-400" />
            <span className="text-xs font-semibold text-neutral-600">
              {selectedFile ? selectedFile.name : "Click to choose a PDF"}
            </span>
            <span className="text-[10px] text-neutral-400">
              PDF only, up to 5 MB
            </span>
            <input
              id={inputId}
              type="file"
              accept="application/pdf"
              className="hidden"
              onChange={handleFileChange}
            />
          </label>

          {selectedFile && (
            <button
              type="button"
              onClick={() => setSelectedFile(null)}
              className="inline-flex items-center gap-1 text-[10px] font-semibold text-neutral-400 hover:text-red-600"
            >
              <X size={12} />
              Remove file
            </button>
          )}

          {localError && (
            <p className="text-[11px] font-semibold text-red-600">
              {localError}
            </p>
          )}

          <button
            type="button"
            onClick={handleSubmit}
            disabled={mutation.isPending || !selectedFile}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 py-2.5 text-xs font-bold text-white hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {mutation.isPending ? (
              <>
                <Loader2 size={14} className="animate-spin" />
                Uploading...
              </>
            ) : (
              "Submit Assignment"
            )}
          </button>
        </div>
      )}
    </div>
  );
};

const Assignments = () => {
  const queryClient = useQueryClient();

  const {
    data: timetableData,
    isLoading: isTimetableLoading,
    error: timetableError,
  } = useQuery({
    queryKey: ["student-timetable-for-assignments"],
    queryFn: fetchMyTimetable,
  });

  // Assignments only apply to theory subjects — practicals are graded via
  // Performance + File + Viva + Attendance, so they're filtered out here
  // and never shown as an option to the student.
  const subjects = useMemo(() => {
    if (!timetableData?.length) return [];
    const map = new Map();
    timetableData.forEach((slot) => {
      const subj = slot.subject;
      if (subj?._id && subj.subjectType === "theory" && !map.has(subj._id)) {
        map.set(subj._id, subj);
      }
    });
    return Array.from(map.values());
  }, [timetableData]);

  // Student's active section — derived from the first timetable slot,
  // since GET_MY_SECTION_TIMETABLE is already scoped to their section.
  const sectionId = useMemo(() => {
    const slot = timetableData?.[0];
    if (!slot?.section) return null;
    return typeof slot.section === "object" ? slot.section._id : slot.section;
  }, [timetableData]);

  const [selectedSubjectId, setSelectedSubjectId] = useState(null);
  const activeSubjectId = selectedSubjectId || subjects[0]?._id || null;

  const {
    data: statusData,
    isLoading: isStatusLoading,
    error: statusError,
  } = useQuery({
    queryKey: ["assignment-status", sectionId, activeSubjectId],
    queryFn: () =>
      fetchAssignmentStatus({ section: sectionId, subject: activeSubjectId }),
    enabled: Boolean(sectionId && activeSubjectId),
  });

  const statusByNumber = useMemo(() => {
    const map = new Map();
    (statusData ?? []).forEach((s) => map.set(s.assignmentNumber, s));
    return map;
  }, [statusData]);

  const refreshStatus = () => {
    queryClient.invalidateQueries({
      queryKey: ["assignment-status", sectionId, activeSubjectId],
    });
  };

  if (isTimetableLoading) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center gap-2">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
        <p className="text-sm text-neutral-500">Loading your subjects...</p>
      </div>
    );
  }

  if (timetableError || !subjects.length) {
    return (
      <div className="rounded-2xl border border-neutral-200 bg-white p-12 text-center">
        <BookOpen className="mx-auto h-12 w-12 text-neutral-300" />
        <p className="mt-4 text-sm font-semibold text-neutral-900">
          No Theory Subjects Found
        </p>
        <p className="text-xs text-neutral-400 mt-1">
          Assignments only apply to theory subjects, and you aren't registered
          for any active ones yet.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-neutral-900">Assignments</h1>
        <p className="text-xs text-neutral-500 mt-1">
          Upload your assignment PDFs and track submission status.
        </p>
      </div>

      {/* Subject picker */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
        {subjects.map((subject) => (
          <button
            key={subject._id}
            onClick={() => setSelectedSubjectId(subject._id)}
            className={`flex flex-col items-start p-4 rounded-xl border text-left transition-all
              ${
                activeSubjectId === subject._id
                  ? "border-blue-600 bg-white shadow-md shadow-blue-50/50 ring-1 ring-blue-600"
                  : "border-neutral-200 bg-white hover:border-neutral-300"
              }`}
          >
            <span className="text-[10px] font-bold text-neutral-400 uppercase">
              {subject.code}
            </span>
            <span className="text-sm font-bold text-neutral-900 mt-0.5 truncate w-full">
              {subject.name}
            </span>
          </button>
        ))}
      </div>

      {/* Assignment cards for selected subject */}
      {isStatusLoading ? (
        <div className="flex min-h-[200px] items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-blue-600" />
        </div>
      ) : statusError ? (
        <div className="rounded-2xl border border-red-100 bg-red-50 p-6 text-center text-xs font-semibold text-red-600">
          Could not load assignment status. Please try again.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {ASSIGNMENT_NUMBERS.map((num) => (
            <UploadCard
              key={num}
              section={sectionId}
              subject={activeSubjectId}
              assignmentNumber={num}
              statusEntry={statusByNumber.get(num)}
              onUploaded={refreshStatus}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default Assignments;