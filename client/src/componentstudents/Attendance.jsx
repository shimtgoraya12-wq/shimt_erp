
import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Calendar as CalendarIcon,
  CheckCircle,
  XCircle,
  AlertCircle,
  Loader2,
  TrendingUp,
} from "lucide-react";
import axiosInstance from "../hooks/Authservice";

const fetchMyAttendance = async () => {
  const { data } = await axiosInstance.get("/attendance/my");
  return data?.data ?? [];
};

const Attendance = () => {
  const {
    data: attendanceData,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["student-attendance"],
    queryFn: fetchMyAttendance,
  });

  const [selectedSemesterIdx, setSelectedSemesterIdx] = useState(0);
  const [selectedSubjectId, setSelectedSubjectId] = useState(null);

  const currentSemester = attendanceData?.[selectedSemesterIdx] ?? null;

  const activeSubject = useMemo(() => {
    if (!currentSemester?.subjects?.length) return null;
    const found = currentSemester.subjects.find(
      (s) => s.subject._id === selectedSubjectId,
    );
    return found || currentSemester.subjects[0];
  }, [currentSemester, selectedSubjectId]);

  if (isLoading) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center gap-2">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
        <p className="text-sm text-neutral-500">
          Retrieving attendance logs...
        </p>
      </div>
    );
  }

  if (error || !attendanceData?.length) {
    return (
      <div className="rounded-2xl border border-neutral-200 bg-white p-12 text-center">
        <CalendarIcon className="mx-auto h-12 w-12 text-neutral-300" />
        <p className="mt-4 text-sm font-semibold text-neutral-900">
          No Attendance Records Found
        </p>
        <p className="text-xs text-neutral-400 mt-1">
          You aren't registered for any active classes yet.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header & Semester Selection */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-neutral-900">
            Academic Attendance
          </h1>
          <p className="text-xs text-neutral-500 mt-1">
            Track your day-to-day presence across enrolled courses.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-neutral-400 uppercase tracking-wider">
            Term:
          </span>
          <select
            value={selectedSemesterIdx}
            onChange={(e) => {
              setSelectedSemesterIdx(Number(e.target.value));
              setSelectedSubjectId(null);
            }}
            className="rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs font-semibold text-neutral-700 outline-none hover:border-neutral-300"
          >
            {attendanceData.map((sem, idx) => (
              <option key={idx} value={idx}>
                {sem.course} - Sem {sem.semester}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Grid of Subject Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
        {currentSemester?.subjects.map((item) => (
          <button
            key={item.subject._id}
            onClick={() => setSelectedSubjectId(item.subject._id)}
            className={`flex flex-col items-start p-4 rounded-xl border text-left transition-all relative overflow-hidden
              ${
                activeSubject?.subject._id === item.subject._id
                  ? "border-blue-600 bg-white shadow-md shadow-blue-50/50 ring-1 ring-blue-600"
                  : "border-neutral-200 bg-white hover:border-neutral-300"
              }`}
          >
            <span className="text-[10px] font-bold text-neutral-400 uppercase">
              {item.subject.code}
            </span>
            <span className="text-sm font-bold text-neutral-900 mt-0.5 truncate w-full">
              {item.subject.name}
            </span>

            <div className="mt-4 flex items-baseline gap-1.5">
              <span className="text-2xl font-black text-neutral-900">
                {item.percentage}%
              </span>
              <span className="text-[10px] text-neutral-400">attendance</span>
            </div>

            <div className="w-full bg-neutral-100 h-1.5 rounded-full mt-3 overflow-hidden">
              <div
                className={`h-full rounded-full ${item.percentage >= 75 ? "bg-emerald-500" : "bg-amber-500"}`}
                style={{ width: `${item.percentage}%` }}
              />
            </div>
          </button>
        ))}
      </div>

      {/* Visual Analytics & Selected Subject Logs */}
      {activeSubject && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Column 1: Summary Statistics & Quick Insights */}
          <div className="lg:col-span-1 rounded-2xl border border-neutral-200 bg-white p-6 shadow-xs flex flex-col justify-between space-y-6">
            <div>
              <h3 className="font-bold text-neutral-900 text-sm">
                Subject Report
              </h3>
              <p className="text-xs text-neutral-400 mt-0.5">
                {activeSubject.subject.name}
              </p>

              {/* Attendance breakdowns */}
              <div className="mt-6 space-y-3">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <div className="flex items-center gap-2 text-neutral-600">
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                    <span>Present Classes</span>
                  </div>
                  <span className="text-neutral-900 font-bold">
                    {activeSubject.present}
                  </span>
                </div>

                <div className="flex items-center justify-between text-xs font-semibold">
                  <div className="flex items-center gap-2 text-neutral-600">
                    <span className="h-2.5 w-2.5 rounded-full bg-red-500" />
                    <span>Absent Classes</span>
                  </div>
                  <span className="text-neutral-900 font-bold">
                    {activeSubject.absent}
                  </span>
                </div>

                <div className="flex items-center justify-between text-xs font-semibold">
                  <div className="flex items-center gap-2 text-neutral-600">
                    <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                    <span>Authorized Leave</span>
                  </div>
                  <span className="text-neutral-900 font-bold">
                    {activeSubject.leave}
                  </span>
                </div>
              </div>
            </div>

            {/* Attendance percentage indicator */}
            <div className="pt-6 border-t border-neutral-100 text-center">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-neutral-400">
                <TrendingUp size={14} className="text-neutral-400" />
                Status check
              </div>
              <p className="text-3xl font-black text-neutral-900 mt-2">
                {activeSubject.percentage}%
              </p>
              {activeSubject.percentage >= 75 ? (
                <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-bold text-emerald-700">
                  On Track
                </span>
              ) : (
                <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-1 text-[10px] font-bold text-rose-700">
                  Below 75% Criteria
                </span>
              )}
            </div>
          </div>

          {/* Column 2 & 3: Detailed Date-Wise Timeline */}
          <div className="lg:col-span-2 rounded-2xl border border-neutral-200 bg-white p-6 shadow-xs flex flex-col">
            <div className="border-b border-neutral-100 pb-4 mb-4">
              <h3 className="font-bold text-neutral-900 text-sm">
                Attendance Ledger
              </h3>
            </div>

            <div className="flex-1">
              {activeSubject.history && activeSubject.history.length > 0 ? (
                <div className="flow-root max-h-[420px] overflow-y-auto pr-2">
                  <ul className="-mb-8">
                    {activeSubject.history.map((record, recordIdx) => {
                      const dateObj = new Date(record.date);
                      const formattedDate = dateObj.toLocaleDateString(
                        "en-US",
                        {
                          weekday: "short",
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        },
                      );

                      return (
                        <li key={`${record.date}-${record.period}`}>
                          <div className="relative pb-8">
                            {recordIdx !== activeSubject.history.length - 1 ? (
                              <span
                                className="absolute top-4 left-4 -ml-px h-full w-0.5 bg-neutral-200"
                                aria-hidden="true"
                              />
                            ) : null}
                            <div className="relative flex space-x-3">
                              <div>
                                <span
                                  className={`flex h-8 w-8 items-center justify-center rounded-full ring-8 ring-white
                                  ${record.status === "present" ? "bg-emerald-50 text-emerald-600" : ""}
                                  ${record.status === "absent" ? "bg-red-50 text-red-600" : ""}
                                  ${record.status === "leave" ? "bg-amber-50 text-amber-600" : ""}`}
                                >
                                  {record.status === "present" && (
                                    <CheckCircle size={16} />
                                  )}
                                  {record.status === "absent" && (
                                    <XCircle size={16} />
                                  )}
                                  {record.status === "leave" && (
                                    <AlertCircle size={16} />
                                  )}
                                </span>
                              </div>
                              <div className="flex min-w-0 flex-1 justify-between items-center pt-1.5">
                                <div>
                                  <p className="text-xs font-semibold text-neutral-800">
                                    {formattedDate}
                                  </p>
                                  <p className="text-[10px] text-neutral-400 mt-0.5">
                                    Period {record.period}
                                  </p>
                                </div>
                                <div className="text-right text-xs">
                                  <span
                                    className={`inline-flex items-center rounded-md px-2 py-1 text-[10px] font-bold uppercase tracking-wider
                                    ${record.status === "present" ? "bg-emerald-50 text-emerald-700" : ""}
                                    ${record.status === "absent" ? "bg-red-50 text-red-700" : ""}
                                    ${record.status === "leave" ? "bg-amber-50 text-amber-700" : ""}`}
                                  >
                                    {record.status}
                                  </span>
                                </div>
                              </div>
                            </div>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center h-[240px] text-center text-neutral-400">
                  <CalendarIcon size={32} className="stroke-[1.5]" />
                  <p className="text-xs mt-2 font-medium">
                    No sessions marked for this subject yet.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Attendance;