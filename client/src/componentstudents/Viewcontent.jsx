import { memo, useMemo, useState, useCallback } from "react";
import { useQuery } from "@tanstack/react-query";
import { Loader2, FileText, Search, Download } from "lucide-react";

import axiosInstance from "../hooks/Authservice";
import { API_PATHS } from "../apipath";

const fetchMyContent = async ({ signal }) => {
  const { data } = await axiosInstance.get(API_PATHS.GET_MY_CONTENT, { signal });
  return data;
};

const FILE_TYPE_LABELS = {
  pdf: "PDF",
  doc: "DOC",
  docx: "DOCX",
  ppt: "PPT",
  pptx: "PPTX",
};

const FILE_TYPE_COLORS = {
  pdf: "bg-red-50 text-red-600",
  doc: "bg-blue-50 text-blue-600",
  docx: "bg-blue-50 text-blue-600",
  ppt: "bg-orange-50 text-orange-600",
  pptx: "bg-orange-50 text-orange-600",
};

const SearchInput = memo(function SearchInput({ value, onChange }) {
  return (
    <div className="relative w-full sm:w-72">
      <Search
        size={16}
        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400"
      />
      <input
        type="text"
        value={value}
        onChange={onChange}
        placeholder="Search by subject or description..."
        className="w-full rounded-xl border border-neutral-200 bg-neutral-50 py-2.5 pl-9 pr-3 text-sm text-neutral-800 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
      />
    </div>
  );
});

const ContentCard = memo(function ContentCard({ item }) {
  const typeLabel = FILE_TYPE_LABELS[item.fileType] ?? item.fileType?.toUpperCase();
  const typeColor = FILE_TYPE_COLORS[item.fileType] ?? "bg-neutral-100 text-neutral-500";

  const formattedDate = useMemo(
    () =>
      new Date(item.createdAt).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }),
    [item.createdAt],
  );

  return (
    <div className="flex items-start justify-between gap-3 rounded-xl border border-neutral-200 p-4 transition hover:border-neutral-300">
      <div className="flex min-w-0 items-start gap-3">
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${typeColor}`}
        >
          <FileText size={18} />
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-neutral-900">
            {item.fileName}
          </p>
          <p className="mt-0.5 line-clamp-2 text-xs text-neutral-500">
            {item.description}
          </p>
          <p className="mt-1.5 text-[11px] uppercase tracking-wide text-neutral-400">
            {item.subject?.name} ({item.subject?.code}) · {item.teacher?.name} ·{" "}
            {formattedDate}
          </p>
        </div>
      </div>

      <a
        href={item.fileUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="flex shrink-0 items-center gap-1.5 rounded-lg border border-blue-200 px-3 py-1.5 text-xs font-semibold text-[#0038a8] transition hover:bg-blue-50"
      >
        <Download size={13} />
        Open
      </a>
    </div>
  );
});

const ViewContent = () => {
  const [searchTerm, setSearchTerm] = useState("");

  const { data, isLoading, isError } = useQuery({
    queryKey: ["my-content"],
    queryFn: fetchMyContent,
    staleTime: 30_000,
  });

  const content = data?.data ?? [];

  const filteredContent = useMemo(() => {
    if (!searchTerm.trim()) return content;

    const term = searchTerm.trim().toLowerCase();

    return content.filter(
      (item) =>
        item.subject?.name?.toLowerCase().includes(term) ||
        item.subject?.code?.toLowerCase().includes(term) ||
        item.description?.toLowerCase().includes(term) ||
        item.fileName?.toLowerCase().includes(term),
    );
  }, [content, searchTerm]);

  const handleSearchChange = useCallback((e) => {
    setSearchTerm(e.target.value);
  }, []);

  return (
    <div className="rounded-2xl border border-neutral-200 bg-white shadow-sm">
      <div className="flex flex-col gap-3 border-b border-neutral-100 p-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-neutral-900">Content</h1>
          <p className="mt-1 text-sm text-neutral-500">
            Notes, PDFs, and slides shared by your teachers.
          </p>
        </div>
        {content.length > 0 && (
          <SearchInput value={searchTerm} onChange={handleSearchChange} />
        )}
      </div>

      <div className="p-6">
        {isLoading ? (
          <div className="flex items-center justify-center gap-2 py-10 text-sm text-neutral-400">
            <Loader2 size={16} className="animate-spin" />
            Loading content...
          </div>
        ) : isError ? (
          <p className="py-10 text-center text-sm text-red-500">
            Failed to load content. Please try again.
          </p>
        ) : content.length === 0 ? (
          <div className="flex flex-col items-center gap-2 py-10 text-center text-sm text-neutral-400">
            <FileText size={24} className="text-neutral-300" />
            No content available yet.
          </div>
        ) : filteredContent.length === 0 ? (
          <p className="py-10 text-center text-sm text-neutral-400">
            No content matches your search.
          </p>
        ) : (
          <div className="space-y-3">
            {filteredContent.map((item) => (
              <ContentCard key={item._id} item={item} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default memo(ViewContent);