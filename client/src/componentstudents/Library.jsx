import { memo, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Loader2, BookOpen, CheckCircle2 } from "lucide-react";

import axiosInstance from "../hooks/Authservice";
import { API_PATHS } from "../apipath";

const fetchMyBooks = async ({ signal }) => {
  const { data } = await axiosInstance.get(API_PATHS.GET_MY_BOOKS, { signal });
  return data;
};

const computeProgress = (issueDate, returnDate) => {
  const start = new Date(issueDate).getTime();
  const end = new Date(returnDate).getTime();
  const now = Date.now();

  const totalDuration = end - start;
  const elapsed = now - start;

  if (totalDuration <= 0)
    return { percent: 100, daysLeft: 0, isOverdue: now > end };

  const percent = Math.min(100, Math.max(0, (elapsed / totalDuration) * 100));
  const daysLeft = Math.ceil((end - now) / (1000 * 60 * 60 * 24));

  return { percent, daysLeft, isOverdue: now > end };
};

const barColor = (percent, isOverdue) => {
  if (isOverdue) return "bg-red-500";
  if (percent >= 80) return "bg-amber-500";
  return "bg-[#0038a8]";
};

const BookCard = memo(function BookCard({ book }) {
  const isReturned = book.status === "returned";

  const { percent, daysLeft, isOverdue } = useMemo(
    () => computeProgress(book.issueDate, book.returnDate),
    [book.issueDate, book.returnDate],
  );

  const formattedReturnDate = new Date(book.returnDate).toLocaleDateString(
    "en-IN",
    { day: "2-digit", month: "short", year: "numeric" },
  );

  return (
    <div className="rounded-xl border border-neutral-200 p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-neutral-100 text-neutral-500">
            <BookOpen size={16} />
          </div>
          <div>
            <p className="text-sm font-semibold text-neutral-900">
              {book.bookName}
            </p>
            {book.description && (
              <p className="mt-0.5 text-xs text-neutral-400">
                {book.description}
              </p>
            )}
          </div>
        </div>

        {isReturned && (
          <span className="flex shrink-0 items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-600">
            <CheckCircle2 size={12} />
            Returned
          </span>
        )}
      </div>

      {!isReturned && (
        <>
          <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-neutral-100">
            <div
              className={`h-full rounded-full transition-all ${barColor(percent, isOverdue)}`}
              style={{ width: `${percent}%` }}
            />
          </div>

          <div className="mt-2 flex items-center justify-between text-xs">
            <span className="text-neutral-500">
              Return by {formattedReturnDate}
            </span>
            <span
              className={`font-semibold ${
                isOverdue
                  ? "text-red-600"
                  : daysLeft <= 3
                    ? "text-amber-600"
                    : "text-neutral-500"
              }`}
            >
              {isOverdue
                ? `Overdue by ${Math.abs(daysLeft)} day(s)`
                : `${daysLeft} day(s) left`}
            </span>
          </div>
        </>
      )}
    </div>
  );
});

const Library = () => {
  const { data, isLoading, isError } = useQuery({
    queryKey: ["my-books"],
    queryFn: fetchMyBooks,
    staleTime: 30_000,
  });

  const books = data?.data ?? [];

  return (
    <div className="rounded-2xl border border-neutral-200 bg-white shadow-sm">
      <div className="border-b border-neutral-100 p-6">
        <h1 className="text-xl font-bold text-neutral-900">Library</h1>
        <p className="mt-1 text-sm text-neutral-500">
          Books issued to you and their return status.
        </p>
      </div>

      <div className="space-y-3 p-6">
        {isLoading ? (
          <div className="flex items-center justify-center gap-2 py-10 text-sm text-neutral-400">
            <Loader2 size={16} className="animate-spin" />
            Loading your books...
          </div>
        ) : isError ? (
          <p className="py-10 text-center text-sm text-red-500">
            Failed to load books. Please try again.
          </p>
        ) : books.length === 0 ? (
          <div className="flex flex-col items-center gap-2 py-10 text-center text-sm text-neutral-400">
            <BookOpen size={24} className="text-neutral-300" />
            No books issued yet.
          </div>
        ) : (
          books.map((book) => <BookCard key={book._id} book={book} />)
        )}
      </div>
    </div>
  );
};

export default memo(Library);
