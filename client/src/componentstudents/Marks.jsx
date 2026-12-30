
import { memo, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Loader2, GraduationCap, BookOpen, Award } from "lucide-react";

import axiosInstance from "../hooks/Authservice";
import { API_PATHS } from "../apipath";

const fetchMyMarks = async ({ signal }) => {
  const { data } = await axiosInstance.get(API_PATHS.GET_MY_MARKS, { signal });
  return data;
};

const fetchMySgpa = async ({ signal }) => {
  const { data } = await axiosInstance.get(API_PATHS.GET_MY_SGPA, { signal });
  return data;
};

// A value of null/undefined means "not entered yet" — show "--" instead
// of silently rendering it as 0, which would look like an actual score.
const isEmptyValue = (v) => v === null || v === undefined;

const formatValue = (v) => (isEmptyValue(v) ? "--" : v);

const gradeColor = (total) => {
  if (isEmptyValue(total)) return "text-neutral-400";
  if (total >= 75) return "text-emerald-600";
  if (total >= 50) return "text-amber-600";
  return "text-red-600";
};

const sgpaColor = (sgpa) => {
  if (isEmptyValue(sgpa)) return "text-neutral-400";
  if (sgpa >= 7.5) return "text-emerald-600";
  if (sgpa >= 5) return "text-amber-600";
  return "text-red-600";
};

const SubjectCell = memo(function SubjectCell({ subject }) {
  return (
    <td className="px-4 py-3">
      <div className="flex items-center gap-2.5">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-neutral-100 text-neutral-500">
          <BookOpen size={14} />
        </div>
        <div>
          <p className="text-sm font-semibold text-neutral-900">
            {subject?.name}
          </p>
          <p className="text-xs text-neutral-400">{subject?.code}</p>
        </div>
      </div>
    </td>
  );
});

// Theory: only the raw components the teacher entered (MST1, MST2,
// Assignment 1, Assignment 2, Attendance) plus Internal, External and Total.
// Internal is out of 40 or 30 depending on the scheme the teacher chose
// (stored as entry.internalMax, 40 when missing), and External is the
// remainder of 100 (60 or 70).
const TheoryRow = memo(function TheoryRow({ entry }) {
  const internalMax = entry.internalMax === 30 ? 30 : 40;
  const externalMax = 100 - internalMax;

  return (
    <tr className="border-b border-neutral-100 last:border-0">
      <SubjectCell subject={entry.subject} />
      <td className="px-3 py-3 text-center text-sm text-neutral-600">
        {formatValue(entry.mst1)}
      </td>
      <td className="px-3 py-3 text-center text-sm text-neutral-600">
        {formatValue(entry.mst2)}
      </td>
      <td className="px-3 py-3 text-center text-sm text-neutral-600">
        {formatValue(entry.assignment1)}
      </td>
      <td className="px-3 py-3 text-center text-sm text-neutral-600">
        {formatValue(entry.assignment2)}
      </td>
      <td className="px-3 py-3 text-center text-sm text-neutral-600">
        {isEmptyValue(entry.attendance) ? "--" : `${entry.attendance}/6`}
      </td>
      <td className="px-3 py-3 text-center text-sm font-semibold text-neutral-700">
        {isEmptyValue(entry.internalTotal)
          ? "--"
          : `${entry.internalTotal}/${internalMax}`}
      </td>
      <td className="px-3 py-3 text-center text-sm font-semibold text-neutral-700">
        {isEmptyValue(entry.external)
          ? "--"
          : `${entry.external}/${externalMax}`}
      </td>
      <td
        className={`px-3 py-3 text-center text-sm font-bold ${gradeColor(entry.total)}`}
      >
        {isEmptyValue(entry.total) ? "--" : `${entry.total}/100`}
      </td>
    </tr>
  );
});

// Practical: Performance/File/Viva (/8 each), Attendance /6 -> Internal
// /30, External /70.
const PracticalRow = memo(function PracticalRow({ entry }) {
  return (
    <tr className="border-b border-neutral-100 last:border-0">
      <SubjectCell subject={entry.subject} />
      <td className="px-3 py-3 text-center text-sm text-neutral-600">
        {isEmptyValue(entry.performance) ? "--" : `${entry.performance}/8`}
      </td>
      <td className="px-3 py-3 text-center text-sm text-neutral-600">
        {isEmptyValue(entry.file) ? "--" : `${entry.file}/8`}
      </td>
      <td className="px-3 py-3 text-center text-sm text-neutral-600">
        {isEmptyValue(entry.viva) ? "--" : `${entry.viva}/8`}
      </td>
      <td className="px-3 py-3 text-center text-sm text-neutral-600">
        {isEmptyValue(entry.attendance) ? "--" : `${entry.attendance}/6`}
      </td>
      <td className="px-3 py-3 text-center text-sm font-semibold text-neutral-700">
        {isEmptyValue(entry.internalTotal) ? "--" : `${entry.internalTotal}/30`}
      </td>
      <td className="px-3 py-3 text-center text-sm text-neutral-600">
        {isEmptyValue(entry.external) ? "--" : `${entry.external}/70`}
      </td>
      <td
        className={`px-3 py-3 text-center text-sm font-bold ${gradeColor(entry.total)}`}
      >
        {isEmptyValue(entry.total) ? "--" : `${entry.total}/100`}
      </td>
    </tr>
  );
});

const TheoryTable = memo(function TheoryTable({ entries }) {
  if (entries.length === 0) return null;

  return (
    <div className="overflow-x-auto">
      <p className="border-b border-neutral-100 bg-neutral-50/40 px-4 py-2 text-xs font-semibold text-neutral-500">
        Theory
      </p>
      <table className="w-full min-w-[700px]">
        <thead>
          <tr className="border-b border-neutral-100 text-left text-xs font-semibold uppercase tracking-wide text-neutral-400">
            <th className="px-4 py-2.5">Subject</th>
            <th className="px-3 py-2.5 text-center">MST 1</th>
            <th className="px-3 py-2.5 text-center">MST 2</th>
            <th className="px-3 py-2.5 text-center">Assign 1</th>
            <th className="px-3 py-2.5 text-center">Assign 2</th>
            <th className="px-3 py-2.5 text-center">Attendance</th>
            <th className="px-3 py-2.5 text-center">Internal</th>
            <th className="px-3 py-2.5 text-center">External</th>
            <th className="px-3 py-2.5 text-center">Total</th>
          </tr>
        </thead>
        <tbody>
          {entries.map((entry) => (
            <TheoryRow
              key={entry.subject?._id ?? entry.subject}
              entry={entry}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
});

const PracticalTable = memo(function PracticalTable({ entries }) {
  if (entries.length === 0) return null;

  return (
    <div className="overflow-x-auto">
      <p className="border-b border-neutral-100 bg-neutral-50/40 px-4 py-2 text-xs font-semibold text-neutral-500">
        Practical
      </p>
      <table className="w-full min-w-[700px]">
        <thead>
          <tr className="border-b border-neutral-100 text-left text-xs font-semibold uppercase tracking-wide text-neutral-400">
            <th className="px-4 py-2.5">Subject</th>
            <th className="px-3 py-2.5 text-center">Performance (8)</th>
            <th className="px-3 py-2.5 text-center">File (8)</th>
            <th className="px-3 py-2.5 text-center">Viva (8)</th>
            <th className="px-3 py-2.5 text-center">Attendance (6)</th>
            <th className="px-3 py-2.5 text-center">Internal (30)</th>
            <th className="px-3 py-2.5 text-center">External (70)</th>
            <th className="px-3 py-2.5 text-center">Total</th>
          </tr>
        </thead>
        <tbody>
          {entries.map((entry) => (
            <PracticalRow
              key={entry.subject?._id ?? entry.subject}
              entry={entry}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
});

const SemesterCard = memo(function SemesterCard({ semesterData, sgpa }) {
  const { theoryEntries, practicalEntries } = useMemo(() => {
    const theory = [];
    const practical = [];

    semesterData.subjects.forEach((entry) => {
      if (entry.subject?.subjectType === "practical") {
        practical.push(entry);
      } else {
        theory.push(entry);
      }
    });

    return { theoryEntries: theory, practicalEntries: practical };
  }, [semesterData.subjects]);

  return (
    <div className="overflow-hidden rounded-2xl border border-neutral-200">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-100 bg-neutral-50/60 px-5 py-4">
        <div>
          <h3 className="text-sm font-bold text-neutral-900">
            Semester {semesterData.semester}
          </h3>
          <p className="text-xs text-neutral-400">
            {semesterData.course} · Year {semesterData.year}
          </p>
        </div>

        <div className="text-right">
          <p className="text-xs font-medium text-neutral-400">SGPA</p>
          <p className={`text-lg font-bold ${sgpaColor(sgpa)}`}>
            {isEmptyValue(sgpa) ? "--" : sgpa.toFixed(2)}
          </p>
        </div>
      </div>

      <div className="divide-y divide-neutral-100">
        <TheoryTable entries={theoryEntries} />
        <PracticalTable entries={practicalEntries} />
      </div>
    </div>
  );
});

const CgpaCard = memo(function CgpaCard({ cgpa }) {
  return (
    <div className="flex items-center gap-4 rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm">
      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#0038a8]">
        <Award size={22} />
      </div>
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-neutral-400">
          Overall CGPA
        </p>
        <p className={`text-2xl font-bold ${sgpaColor(cgpa)}`}>
          {isEmptyValue(cgpa) ? "--" : cgpa.toFixed(2)}
        </p>
      </div>
    </div>
  );
});

const Marks = () => {
  const { data, isLoading, isError } = useQuery({
    queryKey: ["my-marks"],
    queryFn: fetchMyMarks,
    staleTime: 60_000,
  });

  const { data: sgpaData, isLoading: isSgpaLoading } = useQuery({
    queryKey: ["my-sgpa"],
    queryFn: fetchMySgpa,
    staleTime: 60_000,
  });

  const semesters = data?.data ?? [];
  const cgpa = sgpaData?.data?.cgpa ?? null;

  const sgpaBySemester = useMemo(() => {
    const map = new Map();
    (sgpaData?.data?.semesters ?? []).forEach((s) => {
      map.set(s.semester, s.sgpa);
    });
    return map;
  }, [sgpaData]);

  return (
    <div className="rounded-2xl border border-neutral-200 bg-white shadow-sm">
      <div className="border-b border-neutral-100 p-6">
        <h1 className="text-xl font-bold text-neutral-900">My Marks</h1>
        <p className="mt-1 text-sm text-neutral-500">
          Your marks and SGPA across all semesters. Theory and practical
          subjects are shown separately.
        </p>
      </div>

      <div className="space-y-6 p-6">
        {isLoading || isSgpaLoading ? (
          <div className="flex items-center justify-center gap-2 py-10 text-sm text-neutral-400">
            <Loader2 size={16} className="animate-spin" />
            Loading your marks...
          </div>
        ) : isError ? (
          <p className="py-10 text-center text-sm text-red-500">
            Failed to load marks. Please try again.
          </p>
        ) : semesters.length === 0 ? (
          <div className="flex flex-col items-center gap-2 py-10 text-center text-sm text-neutral-400">
            <GraduationCap size={24} className="text-neutral-300" />
            No marks published yet.
          </div>
        ) : (
          <>
            <CgpaCard cgpa={cgpa} />

            {semesters.map((sem) => (
              <SemesterCard
                key={`${sem.course}-${sem.semester}`}
                semesterData={sem}
                sgpa={sgpaBySemester.get(sem.semester) ?? null}
              />
            ))}
          </>
        )}
      </div>
    </div>
  );
};

export default memo(Marks);