// import { useCallback, useEffect, useMemo, useState } from "react";
// import { useNavigate } from "react-router-dom";
// import { useQuery } from "@tanstack/react-query";
// import {
//   LayoutGrid,
//   Users2,
//   LogOut,
//   Menu,
//   X,
//   GraduationCap,
//   BookText,
//   CalendarDays,
//   ClipboardCheck,
//   Shapes,
//   Loader2,
//   ArrowUpCircle,
// } from "lucide-react";

// import axiosInstance from "../hooks/Authservice";
// import { API_PATHS } from "../apipath";

// import Overview from "../componentsmentor/Overview";
// import ManageStudents from "../componentsmentor/Managestudent";
// import Timetable from "../componentsmentor/Timetable";
// import Subjects from "../componentsmentor/Subjects";
// import Attendance from "../componentsmentor/Attendance";
// import Marks from "../componentsmentor/Marks";
// import PromoteSemester from "../componentsmentor/Promotesemester";

// const TAB_COMPONENTS = {
//   overview: Overview,
//   manageStudents: ManageStudents,
//   timetable: Timetable,
//   subjects: Subjects,
//   attendance: Attendance,
//   marks: Marks,
//   promote: PromoteSemester,
// };

// const fetchMyStaffProfile = async ({ signal }) => {
//   const { data } = await axiosInstance.get(API_PATHS.GET_MY_STAFF_PROFILE, {
//     signal,
//   });
//   return data;
// };

// const ProfileFooter = ({ profile, isLoading }) => {
//   if (isLoading) {
//     return (
//       <div className="flex items-center gap-2 px-2 py-2 text-xs text-neutral-400">
//         <Loader2 size={14} className="animate-spin" />
//         Loading profile...
//       </div>
//     );
//   }

//   if (!profile) return null;

// return (
//   <div className="flex items-center gap-3 px-2 py-2">
//     <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-blue-600 text-sm font-bold uppercase text-white">
//       {profile.email?.charAt(0)}
//     </div>

//     <div className="min-w-0 flex-1">
//       <p className="truncate text-sm font-semibold text-neutral-900">
//         {profile.email}
//       </p>

//       <p className="truncate text-xs text-neutral-400">{profile.loginId}</p>
//     </div>
//   </div>
// );
// };

// const MentorDashboard = () => {
//   const navigate = useNavigate();
//   const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
//   const [activeTab, setActiveTab] = useState("overview");

//   const { data: profileData, isLoading: isProfileLoading } = useQuery({
//     queryKey: ["my-staff-profile"],
//     queryFn: fetchMyStaffProfile,
//     staleTime: 5 * 60_000,
//   });

//   const profile = profileData?.data ?? null;

//   const toggleMobileMenu = useCallback(() => {
//     setMobileMenuOpen((prev) => !prev);
//   }, []);

//   const closeMobileMenu = useCallback(() => {
//     setMobileMenuOpen(false);
//   }, []);

//   const handleTabClick = useCallback((id) => {
//     setActiveTab(id);
//     setMobileMenuOpen(false);
//   }, []);

//   const handleLogout = useCallback(() => {
//     sessionStorage.clear();
//     navigate("/");
//   }, [navigate]);

//   useEffect(() => {
//     if (!mobileMenuOpen) {
//       document.body.style.overflow = "";
//       return;
//     }

//     const handleEscape = (event) => {
//       if (event.key === "Escape") setMobileMenuOpen(false);
//     };

//     document.body.style.overflow = "hidden";
//     document.addEventListener("keydown", handleEscape);

//     return () => {
//       document.body.style.overflow = "";
//       document.removeEventListener("keydown", handleEscape);
//     };
//   }, [mobileMenuOpen]);

//   const navItems = useMemo(
//     () => [
//       { id: "overview", label: "Overview", icon: LayoutGrid },
//       { id: "manageStudents", label: "Manage Students", icon: Users2 },
//       { id: "timetable", label: "Timetable", icon: CalendarDays },
//       { id: "subjects", label: "Subjects", icon: BookText },
//       { id: "attendance", label: "Attendance", icon: ClipboardCheck },
//       { id: "marks", label: "Marks", icon: Shapes },
//       { id: "promote", label: "Promote Semester", icon: ArrowUpCircle },
//     ],
//     [],
//   );

//   const renderNavButton = useCallback(
//     (item) => {
//       const Icon = item.icon;
//       const isActive = activeTab === item.id;

//       return (
//         <button
//           key={item.id}
//           type="button"
//           onClick={() => handleTabClick(item.id)}
//           aria-pressed={isActive}
//           className={`group flex items-center gap-3 mx-[5px] w-[calc(100%-10px)] px-4 py-3 text-sm font-semibold transition-all border-l-4 rounded-xl ${
//             isActive
//               ? "bg-blue-50/70 text-blue-700 border-[#0038a8]"
//               : "text-neutral-500 border-transparent hover:bg-neutral-50 hover:text-neutral-900"
//           }`}
//         >
//           <Icon
//             size={18}
//             className={`transition-colors ${
//               isActive
//                 ? "text-[#0038a8]"
//                 : "text-neutral-400 group-hover:text-neutral-600"
//             }`}
//           />
//           <span>{item.label}</span>
//         </button>
//       );
//     },
//     [activeTab, handleTabClick],
//   );

//   const ActiveTabComponent = TAB_COMPONENTS[activeTab];

//   return (
//     <div className="relative min-h-screen w-full bg-neutral-50">
//       <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col border-r border-neutral-200/80 bg-white md:flex">
//         <div className="flex items-center gap-3 border-b border-neutral-100 px-6 py-5">
//           <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#0038a8] text-white shadow-sm shadow-[#0038a8]/20">
//             <GraduationCap size={22} className="stroke-[1.8]" />
//           </div>
//           <div>
//             <h2 className="leading-none tracking-tight text-neutral-900 text-base font-bold">
//               SHIMT
//             </h2>
//             <span className="mt-1.5 block text-[9.5px] font-bold uppercase tracking-widest text-neutral-400">
//               Mentor
//             </span>
//           </div>
//         </div>

//         <nav className="flex-1 space-y-1 py-6" aria-label="Sidebar navigation">
//           {navItems.map((item) => renderNavButton(item))}
//         </nav>

//         <div className="space-y-1 border-t border-neutral-100 p-4">
//           <ProfileFooter profile={profile} isLoading={isProfileLoading} />
//           <button
//             type="button"
//             onClick={handleLogout}
//             className="flex w-full items-center gap-3 rounded-lg px-2 py-3.5 text-sm font-semibold text-neutral-500 transition-colors hover:bg-red-50/30 hover:text-red-600"
//           >
//             <LogOut size={18} className="rotate-180" />
//             <span>Sign out</span>
//           </button>
//         </div>
//       </aside>

//       <div
//         className={`fixed inset-0 z-40 bg-black/30 transition-opacity duration-200 md:hidden ${
//           mobileMenuOpen
//             ? "pointer-events-auto opacity-100"
//             : "pointer-events-none opacity-0"
//         }`}
//         aria-hidden={!mobileMenuOpen}
//         onClick={closeMobileMenu}
//       />

//       <aside
//         className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-neutral-200 bg-white transition-transform duration-200 ease-out md:hidden ${
//           mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
//         }`}
//         role="dialog"
//         aria-modal="true"
//         aria-label="Mobile navigation menu"
//       >
//         <div className="flex items-center justify-between border-b border-neutral-100 px-5 py-4">
//           <div className="flex items-center gap-3">
//             <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#0038a8] text-white">
//               <GraduationCap size={18} />
//             </div>
//             <div>
//               <h2 className="text-sm font-bold leading-none tracking-tight text-neutral-900">
//                 SHIMT
//               </h2>
//               <span className="mt-1 block text-[8px] font-bold uppercase tracking-widest text-neutral-400">
//                 Mentor
//               </span>
//             </div>
//           </div>

//           <button
//             type="button"
//             onClick={closeMobileMenu}
//             aria-label="Close navigation menu"
//             className="rounded-md p-1 text-neutral-400 hover:bg-neutral-50 hover:text-neutral-600"
//           >
//             <X size={18} />
//           </button>
//         </div>

//         <nav className="flex-1 space-y-1 py-4" aria-label="Mobile navigation">
//           {navItems.map((item) => renderNavButton(item))}
//         </nav>

//         <div className="border-t border-neutral-100 p-4">
//           <ProfileFooter profile={profile} isLoading={isProfileLoading} />
//           <button
//             type="button"
//             onClick={handleLogout}
//             className="flex w-full items-center gap-3 px-2 py-3 text-sm font-semibold text-neutral-500 transition-colors hover:text-red-600"
//           >
//             <LogOut size={16} className="rotate-180" />
//             <span>Sign out</span>
//           </button>
//         </div>
//       </aside>

//       <div className="flex flex-1 flex-col md:pl-64">
//         <header className="sticky top-0 z-30 flex h-14 w-full items-center justify-between border-b border-neutral-200 bg-white px-4 md:hidden">
//           <div className="flex items-center gap-2">
//             <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0038a8] text-white">
//               <GraduationCap size={16} />
//             </div>
//             <span className="text-sm font-bold text-neutral-900">SHIMT</span>
//           </div>

//           <button
//             type="button"
//             onClick={toggleMobileMenu}
//             aria-label="Open navigation menu"
//             aria-expanded={mobileMenuOpen}
//             className="rounded-lg border border-neutral-200 p-1.5 text-neutral-500 hover:bg-neutral-50"
//           >
//             <Menu size={18} />
//           </button>
//         </header>

//         <main className="mx-auto w-full max-w-7xl flex-1 p-6 sm:p-10">
//           <ActiveTabComponent onNavigate={handleTabClick} />
//         </main>
//       </div>
//     </div>
//   );
// };

// export default MentorDashboard;

// import { useCallback, useEffect, useMemo, useState, useRef } from "react";
// import { useNavigate } from "react-router-dom";
// import { useQuery } from "@tanstack/react-query";
// import { LayoutGridIcon } from "@/components/ui/layout-grid-icon";
// import { UsersRoundIcon } from "@/components/ui/users-round-icon";
// import { CalendarCogIcon } from "@/components/ui/calendar-cog";
// import { BookTextIcon } from "@/components/ui/book-text";
// import { ClipboardCheckIcon } from "@/components/ui/clipboard-check";
// import { FolderOpenIcon } from "@/components/ui/folder-open-icon";
// import { TrendingUpIcon } from "@/components/ui/trending-up";
// import { LogOut, Menu, X, GraduationCap, Loader2 } from "lucide-react";

// import axiosInstance from "../hooks/Authservice";
// import { API_PATHS } from "../apipath";

// import Overview from "../componentsmentor/Overview";
// import ManageStudents from "../componentsmentor/Managestudent";
// import Timetable from "../componentsmentor/Timetable";
// import Subjects from "../componentsmentor/Subjects";
// import Attendance from "../componentsmentor/Attendance";
// import Marks from "../componentsmentor/Marks";
// import PromoteSemester from "../componentsmentor/Promotesemester";
// import TeacherLeaveRequests from "../componentsmentor/Leaverequest";
// const TAB_COMPONENTS = {
//   overview: Overview,
//   manageStudents: ManageStudents,
//   timetable: Timetable,
//   subjects: Subjects,
//   attendance: Attendance,
//   marks: Marks,
//   promote: PromoteSemester,
//   leaveRequests: TeacherLeaveRequests,
// };

// const fetchMyStaffProfile = async ({ signal }) => {
//   const { data } = await axiosInstance.get(API_PATHS.GET_MY_STAFF_PROFILE, {
//     signal,
//   });
//   return data;
// };

// const ProfileFooter = ({ profile, isLoading }) => {
//   if (isLoading) {
//     return (
//       <div className="flex items-center gap-2 px-2 py-2 text-xs text-neutral-400">
//         <Loader2 size={14} className="animate-spin" />
//         Loading profile...
//       </div>
//     );
//   }

//   if (!profile) return null;

//   return (
//     <div className="flex items-center gap-3 px-2 py-2">
//       <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-blue-600 text-sm font-bold uppercase text-white">
//         {profile.email?.charAt(0)}
//       </div>

//       <div className="min-w-0 flex-1">
//         <p className="truncate text-sm font-semibold text-neutral-900">
//           {profile.email}
//         </p>

//         <p className="truncate text-xs text-neutral-400">{profile.loginId}</p>
//       </div>
//     </div>
//   );
// };

// const MentorDashboard = () => {
//   const navIconRefs = useRef({});
//   const navigate = useNavigate();
//   const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
//   const [activeTab, setActiveTab] = useState("overview");

//   const { data: profileData, isLoading: isProfileLoading } = useQuery({
//     queryKey: ["my-staff-profile"],
//     queryFn: fetchMyStaffProfile,
//     staleTime: 5 * 60_000,
//   });

//   const profile = profileData?.data ?? null;

//   const toggleMobileMenu = useCallback(() => {
//     setMobileMenuOpen((prev) => !prev);
//   }, []);

//   const closeMobileMenu = useCallback(() => {
//     setMobileMenuOpen(false);
//   }, []);

//   const handleTabClick = useCallback((id) => {
//     setActiveTab(id);
//     setMobileMenuOpen(false);
//   }, []);

//   const handleLogout = useCallback(() => {
//     sessionStorage.clear();
//     navigate("/");
//   }, [navigate]);

//   useEffect(() => {
//     if (!mobileMenuOpen) {
//       document.body.style.overflow = "";
//       return;
//     }

//     const handleEscape = (event) => {
//       if (event.key === "Escape") setMobileMenuOpen(false);
//     };

//     document.body.style.overflow = "hidden";
//     document.addEventListener("keydown", handleEscape);

//     return () => {
//       document.body.style.overflow = "";
//       document.removeEventListener("keydown", handleEscape);
//     };
//   }, [mobileMenuOpen]);

//   const navItems = useMemo(
//     () => [
//       { id: "overview", label: "Overview", icon: LayoutGridIcon },
//       { id: "manageStudents", label: "Manage Students", icon: UsersRoundIcon },
//       { id: "timetable", label: "Timetable", icon: CalendarCogIcon },
//       { id: "subjects", label: "Subjects", icon: BookTextIcon },
//       { id: "attendance", label: "Attendance", icon: ClipboardCheckIcon },
//       { id: "marks", label: "Marks", icon: FolderOpenIcon },
//       { id: "promote", label: "Promote Semester", icon: TrendingUpIcon },
//       { id: "leaveRequests", label: "Leave Requests", icon: FolderOpenIcon },
//     ],
//     [],
//   );

//   // variant ("desktop" | "mobile") taaki dono sidebars ke icon-refs
//   // aapas me overwrite na hon
//   const renderNavButton = useCallback(
//     (item, variant = "desktop") => {
//       const Icon = item.icon;
//       const isActive = activeTab === item.id;
//       const refKey = `${variant}-${item.id}`;

//       if (!navIconRefs.current[refKey]) {
//         navIconRefs.current[refKey] = { current: null };
//       }
//       const iconRef = navIconRefs.current[refKey];

//       return (
//         <button
//           key={item.id}
//           type="button"
//           onClick={() => handleTabClick(item.id)}
//           onMouseEnter={() => iconRef.current?.startAnimation?.()}
//           onMouseLeave={() => iconRef.current?.stopAnimation?.()}
//           aria-pressed={isActive}
//           className={`group flex items-center gap-3 mx-[5px] w-[calc(100%-10px)] px-4 py-3 text-sm font-semibold transition-all border-l-4 rounded-xl ${
//             isActive
//               ? "bg-blue-50/70 text-blue-700 border-[#0038a8]"
//               : "text-neutral-500 border-transparent hover:bg-neutral-50 hover:text-neutral-900"
//           }`}
//         >
//           <Icon
//             ref={iconRef}
//             size={18}
//             className={`transition-colors ${
//               isActive
//                 ? "text-[#0038a8]"
//                 : "text-neutral-400 group-hover:text-neutral-600"
//             }`}
//           />
//           <span>{item.label}</span>
//         </button>
//       );
//     },
//     [activeTab, handleTabClick],
//   );

//   const ActiveTabComponent = TAB_COMPONENTS[activeTab];

//   return (
//     <div className="relative min-h-screen w-full bg-neutral-50">
//       <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col border-r border-neutral-200/80 bg-white md:flex">
//         <div className="flex items-center gap-3 border-b border-neutral-100 px-6 py-5">
//           <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#0038a8] text-white shadow-sm shadow-[#0038a8]/20">
//             <GraduationCap size={22} className="stroke-[1.8]" />
//           </div>
//           <div>
//             <h2 className="leading-none tracking-tight text-neutral-900 text-base font-bold">
//               SHIMT
//             </h2>
//             <span className="mt-1.5 block text-[9.5px] font-bold uppercase tracking-widest text-neutral-400">
//               Mentor
//             </span>
//           </div>
//         </div>

//         <nav className="flex-1 space-y-1 py-6" aria-label="Sidebar navigation">
//           {navItems.map((item) => renderNavButton(item, "desktop"))}
//         </nav>

//         <div className="space-y-1 border-t border-neutral-100 p-4">
//           <ProfileFooter profile={profile} isLoading={isProfileLoading} />
//           <button
//             type="button"
//             onClick={handleLogout}
//             className="flex w-full items-center gap-3 rounded-lg px-2 py-3.5 text-sm font-semibold text-neutral-500 transition-colors hover:bg-red-50/30 hover:text-red-600"
//           >
//             <LogOut size={18} className="rotate-180" />
//             <span>Sign out</span>
//           </button>
//         </div>
//       </aside>

//       <div
//         className={`fixed inset-0 z-40 bg-black/30 transition-opacity duration-200 md:hidden ${
//           mobileMenuOpen
//             ? "pointer-events-auto opacity-100"
//             : "pointer-events-none opacity-0"
//         }`}
//         aria-hidden={!mobileMenuOpen}
//         onClick={closeMobileMenu}
//       />

//       <aside
//         className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-neutral-200 bg-white transition-transform duration-200 ease-out md:hidden ${
//           mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
//         }`}
//         role="dialog"
//         aria-modal="true"
//         aria-label="Mobile navigation menu"
//       >
//         <div className="flex items-center justify-between border-b border-neutral-100 px-5 py-4">
//           <div className="flex items-center gap-3">
//             <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#0038a8] text-white">
//               <GraduationCap size={18} />
//             </div>
//             <div>
//               <h2 className="text-sm font-bold leading-none tracking-tight text-neutral-900">
//                 SHIMT
//               </h2>
//               <span className="mt-1 block text-[8px] font-bold uppercase tracking-widest text-neutral-400">
//                 Mentor
//               </span>
//             </div>
//           </div>

//           <button
//             type="button"
//             onClick={closeMobileMenu}
//             aria-label="Close navigation menu"
//             className="rounded-md p-1 text-neutral-400 hover:bg-neutral-50 hover:text-neutral-600"
//           >
//             <X size={18} />
//           </button>
//         </div>

//         <nav className="flex-1 space-y-1 py-4" aria-label="Mobile navigation">
//           {navItems.map((item) => renderNavButton(item, "mobile"))}
//         </nav>

//         <div className="border-t border-neutral-100 p-4">
//           <ProfileFooter profile={profile} isLoading={isProfileLoading} />
//           <button
//             type="button"
//             onClick={handleLogout}
//             className="flex w-full items-center gap-3 px-2 py-3 text-sm font-semibold text-neutral-500 transition-colors hover:text-red-600"
//           >
//             <LogOut size={16} className="rotate-180" />
//             <span>Sign out</span>
//           </button>
//         </div>
//       </aside>

//       <div className="flex flex-1 flex-col md:pl-64">
//         <header className="sticky top-0 z-30 flex h-14 w-full items-center justify-between border-b border-neutral-200 bg-white px-4 md:hidden">
//           <div className="flex items-center gap-2">
//             <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0038a8] text-white">
//               <GraduationCap size={16} />
//             </div>
//             <span className="text-sm font-bold text-neutral-900">SHIMT</span>
//           </div>

//           <button
//             type="button"
//             onClick={toggleMobileMenu}
//             aria-label="Open navigation menu"
//             aria-expanded={mobileMenuOpen}
//             className="rounded-lg border border-neutral-200 p-1.5 text-neutral-500 hover:bg-neutral-50"
//           >
//             <Menu size={18} />
//           </button>
//         </header>

//         <main className="mx-auto w-full max-w-7xl flex-1 p-6 sm:p-10">
//           <ActiveTabComponent onNavigate={handleTabClick} />
//         </main>
//       </div>
//     </div>
//   );
// };

// export default MentorDashboard;

import { useCallback, useEffect, useMemo, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { LayoutGridIcon } from "@/components/ui/layout-grid-icon";
import { UsersRoundIcon } from "@/components/ui/users-round-icon";
import { CalendarCogIcon } from "@/components/ui/calendar-cog";
import { BookTextIcon } from "@/components/ui/book-text";
import { ClipboardCheckIcon } from "@/components/ui/clipboard-check";
import { FolderOpenIcon } from "@/components/ui/folder-open-icon";
import { TrendingUpIcon } from "@/components/ui/trending-up";
import {MessageCircleDashedIcon} from "@/components/ui/message-circle-dashed"
import { LogOut, Menu, X, GraduationCap, Loader2 } from "lucide-react";

import axiosInstance from "../hooks/Authservice";
import { API_PATHS } from "../apipath";

import Overview from "../componentsmentor/Overview";
import ManageStudents from "../componentsmentor/Managestudent";
import Timetable from "../componentsmentor/Timetable";
import Subjects from "../componentsmentor/Subjects";
import Attendance from "../componentsmentor/Attendance";
import Marks from "../componentsmentor/Marks";
import PromoteSemester from "../componentsmentor/Promotesemester";
import TeacherLeaveRequests from "../componentsmentor/Leaverequest";
const TAB_COMPONENTS = {
  overview: Overview,
  manageStudents: ManageStudents,
  timetable: Timetable,
  subjects: Subjects,
  attendance: Attendance,
  marks: Marks,
  promote: PromoteSemester,
  leaveRequests: TeacherLeaveRequests,
};

const fetchMyStaffProfile = async ({ signal }) => {
  const { data } = await axiosInstance.get(API_PATHS.GET_MY_STAFF_PROFILE, {
    signal,
  });
  return data;
};

// Mentor's own pending-count endpoint — same route family the teacher
// dashboard polls, just scoped server-side to sections this mentor owns.
const fetchPendingLeaveCount = async ({ signal }) => {
  const { data } = await axiosInstance.get(
    API_PATHS.GET_MY_PENDING_LEAVE_COUNT,
    {
      signal,
    },
  );
  return data?.data?.count ?? 0;
};

const ProfileFooter = ({ profile, isLoading }) => {
  if (isLoading) {
    return (
      <div className="flex items-center gap-2 px-2 py-2 text-xs text-neutral-400">
        <Loader2 size={14} className="animate-spin" />
        Loading profile...
      </div>
    );
  }

  if (!profile) return null;

  return (
    <div className="flex items-center gap-3 px-2 py-2">
      <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-blue-600 text-sm font-bold uppercase text-white">
        {profile.email?.charAt(0)}
      </div>

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-neutral-900">
          {profile.email}
        </p>

        <p className="truncate text-xs text-neutral-400">{profile.loginId}</p>
      </div>
    </div>
  );
};

const MentorDashboard = () => {
  const navIconRefs = useRef({});
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");

  const { data: profileData, isLoading: isProfileLoading } = useQuery({
    queryKey: ["my-staff-profile"],
    queryFn: fetchMyStaffProfile,
    staleTime: 5 * 60_000,
  });

  const profile = profileData?.data ?? null;

  // Polls in the background so the badge stays fresh even while the
  // mentor is sitting on another tab. Query key is shared with
  // MentorLeaveRequests's invalidation on approve/reject.
  const { data: pendingLeaveCount = 0 } = useQuery({
    queryKey: ["pending-leave-count"],
    queryFn: fetchPendingLeaveCount,
    refetchInterval: 30_000,
    staleTime: 15_000,
  });

  const toggleMobileMenu = useCallback(() => {
    setMobileMenuOpen((prev) => !prev);
  }, []);

  const closeMobileMenu = useCallback(() => {
    setMobileMenuOpen(false);
  }, []);

  const handleTabClick = useCallback((id) => {
    setActiveTab(id);
    setMobileMenuOpen(false);
  }, []);

  const handleLogout = useCallback(() => {
    sessionStorage.clear();
    navigate("/");
  }, [navigate]);

  useEffect(() => {
    if (!mobileMenuOpen) {
      document.body.style.overflow = "";
      return;
    }

    const handleEscape = (event) => {
      if (event.key === "Escape") setMobileMenuOpen(false);
    };

    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.body.style.overflow = "";
      document.removeEventListener("keydown", handleEscape);
    };
  }, [mobileMenuOpen]);

  const navItems = useMemo(
    () => [
      { id: "overview", label: "Overview", icon: LayoutGridIcon },
      { id: "manageStudents", label: "Manage Students", icon: UsersRoundIcon },
      { id: "timetable", label: "Timetable", icon: CalendarCogIcon },
      { id: "subjects", label: "Subjects", icon: BookTextIcon },
      { id: "attendance", label: "Attendance", icon: ClipboardCheckIcon },
      { id: "marks", label: "Marks", icon: FolderOpenIcon },
      { id: "promote", label: "Promote Semester", icon: TrendingUpIcon },
      {
        id: "leaveRequests",
        label: "Leave Requests",
        icon: MessageCircleDashedIcon,
        badge: pendingLeaveCount > 0 ? pendingLeaveCount : null,
      },
    ],
    [pendingLeaveCount],
  );

  // variant ("desktop" | "mobile") taaki dono sidebars ke icon-refs
  // aapas me overwrite na hon
  const renderNavButton = useCallback(
    (item, variant = "desktop") => {
      const Icon = item.icon;
      const isActive = activeTab === item.id;
      const refKey = `${variant}-${item.id}`;

      if (!navIconRefs.current[refKey]) {
        navIconRefs.current[refKey] = { current: null };
      }
      const iconRef = navIconRefs.current[refKey];

      return (
        <button
          key={item.id}
          type="button"
          onClick={() => handleTabClick(item.id)}
          onMouseEnter={() => iconRef.current?.startAnimation?.()}
          onMouseLeave={() => iconRef.current?.stopAnimation?.()}
          aria-pressed={isActive}
          className={`group flex items-center gap-3 mx-[5px] w-[calc(100%-10px)] px-4 py-3 text-sm font-semibold transition-all border-l-4 rounded-xl ${
            isActive
              ? "bg-blue-50/70 text-blue-700 border-[#0038a8]"
              : "text-neutral-500 border-transparent hover:bg-neutral-50 hover:text-neutral-900"
          }`}
        >
          <Icon
            ref={iconRef}
            size={18}
            className={`transition-colors ${
              isActive
                ? "text-[#0038a8]"
                : "text-neutral-400 group-hover:text-neutral-600"
            }`}
          />
          <span className="flex-1 text-left">{item.label}</span>

          {item.badge != null && (
            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1.5 text-[10px] font-bold text-white">
              {item.badge > 99 ? "99+" : item.badge}
            </span>
          )}
        </button>
      );
    },
    [activeTab, handleTabClick],
  );

  const ActiveTabComponent = TAB_COMPONENTS[activeTab];

  return (
    <div className="relative min-h-screen w-full bg-neutral-50">
      <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col border-r border-neutral-200/80 bg-white md:flex">
        <div className="flex items-center gap-3 border-b border-neutral-100 px-6 py-5">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#0038a8] text-white shadow-sm shadow-[#0038a8]/20">
            <GraduationCap size={22} className="stroke-[1.8]" />
          </div>
          <div>
            <h2 className="leading-none tracking-tight text-neutral-900 text-base font-bold">
              SHIMT
            </h2>
            <span className="mt-1.5 block text-[9.5px] font-bold uppercase tracking-widest text-neutral-400">
              Mentor
            </span>
          </div>
        </div>

        <nav className="flex-1 space-y-1 py-6" aria-label="Sidebar navigation">
          {navItems.map((item) => renderNavButton(item, "desktop"))}
        </nav>

        <div className="space-y-1 border-t border-neutral-100 p-4">
          <ProfileFooter profile={profile} isLoading={isProfileLoading} />
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-lg px-2 py-3.5 text-sm font-semibold text-neutral-500 transition-colors hover:bg-red-50/30 hover:text-red-600"
          >
            <LogOut size={18} className="rotate-180" />
            <span>Sign out</span>
          </button>
        </div>
      </aside>

      <div
        className={`fixed inset-0 z-40 bg-black/30 transition-opacity duration-200 md:hidden ${
          mobileMenuOpen
            ? "pointer-events-auto opacity-100"
            : "pointer-events-none opacity-0"
        }`}
        aria-hidden={!mobileMenuOpen}
        onClick={closeMobileMenu}
      />

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-neutral-200 bg-white transition-transform duration-200 ease-out md:hidden ${
          mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
        role="dialog"
        aria-modal="true"
        aria-label="Mobile navigation menu"
      >
        <div className="flex items-center justify-between border-b border-neutral-100 px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#0038a8] text-white">
              <GraduationCap size={18} />
            </div>
            <div>
              <h2 className="text-sm font-bold leading-none tracking-tight text-neutral-900">
                SHIMT
              </h2>
              <span className="mt-1 block text-[8px] font-bold uppercase tracking-widest text-neutral-400">
                Mentor
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={closeMobileMenu}
            aria-label="Close navigation menu"
            className="rounded-md p-1 text-neutral-400 hover:bg-neutral-50 hover:text-neutral-600"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="flex-1 space-y-1 py-4" aria-label="Mobile navigation">
          {navItems.map((item) => renderNavButton(item, "mobile"))}
        </nav>

        <div className="border-t border-neutral-100 p-4">
          <ProfileFooter profile={profile} isLoading={isProfileLoading} />
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 px-2 py-3 text-sm font-semibold text-neutral-500 transition-colors hover:text-red-600"
          >
            <LogOut size={16} className="rotate-180" />
            <span>Sign out</span>
          </button>
        </div>
      </aside>

      <div className="flex flex-1 flex-col md:pl-64">
        <header className="sticky top-0 z-30 flex h-14 w-full items-center justify-between border-b border-neutral-200 bg-white px-4 md:hidden">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0038a8] text-white">
              <GraduationCap size={16} />
            </div>
            <span className="text-sm font-bold text-neutral-900">SHIMT</span>
          </div>

          <button
            type="button"
            onClick={toggleMobileMenu}
            aria-label="Open navigation menu"
            aria-expanded={mobileMenuOpen}
            className="rounded-lg border border-neutral-200 p-1.5 text-neutral-500 hover:bg-neutral-50"
          >
            <Menu size={18} />
          </button>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 p-6 sm:p-10">
          <ActiveTabComponent onNavigate={handleTabClick} />
        </main>
      </div>
    </div>
  );
};

export default MentorDashboard;