// import { useCallback, useEffect, useMemo, useState } from "react";
// import { useNavigate } from "react-router-dom";
// import { useQuery } from "@tanstack/react-query";
// import {
//   LayoutGrid,
//   GraduationCap as MarksIcon,
//   LogOut,
//   Menu,
//   X,
//   GraduationCap,
//   Loader2,
//   CalendarCheck,
//   IndianRupee,
//   FileText,
//   UserCircle,
//   CalendarDays,
//   BookOpen,
// } from "lucide-react";

// import axiosInstance from "../hooks/Authservice";
// import { API_PATHS } from "../apipath";

// import Overview from "../componentstudents/Overview";
// import Marks from "../componentstudents/Marks";
// import Attendance from "../componentstudents/Attendance";
// import Fees from "../componentstudents/Fees";
// import ViewContent from "../componentstudents/Viewcontent";
// import Profile from "../componentstudents/Profile";
// import Timetable from "../componentstudents/Timetable";
// import Library from "../componentstudents/Library";
// import AlumniWall from "../componentstudents/Alumniwall";

// const TAB_COMPONENTS = {
//   overview: Overview,
//   marks: Marks,
//   attendance: Attendance,
//   fees: Fees,
//   content: ViewContent,
//   profile: Profile,
//   timetable: Timetable,
//   library: Library,
//   alumni: AlumniWall,
// };

// const fetchMyProfile = async ({ signal }) => {
//   const { data } = await axiosInstance.get(API_PATHS.GET_MY_PROFILE, {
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

// const StudentDashboard = () => {
//   const navigate = useNavigate();
//   const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
//   const [activeTab, setActiveTab] = useState("overview");

//   const { data: profileData, isLoading: isProfileLoading } = useQuery({
//     queryKey: ["my-profile"],
//     queryFn: fetchMyProfile,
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
//       { id: "timetable", label: "My Timetable", icon: CalendarDays },
//       { id: "attendance", label: "My Attendance", icon: CalendarCheck },
//       { id: "marks", label: "My Marks", icon: MarksIcon },
//       { id: "fees", label: "My Fees", icon: IndianRupee },
//       { id: "content", label: "Content", icon: FileText },
//       { id: "profile", label: "My Profile", icon: UserCircle },
//       { id: "alumni", label: "Alumni Wall", icon: GraduationCap },
//       { id: "library", label: "Library", icon: BookOpen },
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
//       {/* Desktop sidebar */}
//       <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col border-r border-neutral-200/80 bg-white md:flex h-dvh md:h-screen">
//         <div className="flex items-center gap-3 border-b border-neutral-100 px-6 py-5 flex-shrink-0">
//           <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#0038a8] text-white shadow-sm shadow-[#0038a8]/20">
//             <GraduationCap size={22} className="stroke-[1.8]" />
//           </div>
//           <div>
//             <h2 className="leading-none tracking-tight text-neutral-900 text-base font-bold">
//               SHIMT
//             </h2>
//             <span className="mt-1.5 block text-[9.5px] font-bold uppercase tracking-widest text-neutral-400">
//               Student
//             </span>
//           </div>
//         </div>

//         <nav
//           className="flex-1 min-h-0 overflow-y-auto space-y-1 py-6"
//           aria-label="Sidebar navigation"
//         >
//           {navItems.map((item) => renderNavButton(item))}
//         </nav>

//         <div className="space-y-1 border-t border-neutral-100 p-4 flex-shrink-0">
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

//       {/* Mobile overlay */}
//       <div
//         className={`fixed inset-0 z-40 bg-black/30 transition-opacity duration-200 md:hidden ${
//           mobileMenuOpen
//             ? "pointer-events-auto opacity-100"
//             : "pointer-events-none opacity-0"
//         }`}
//         aria-hidden={!mobileMenuOpen}
//         onClick={closeMobileMenu}
//       />

//       {/* Mobile sidebar */}
//       <aside
//         className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-neutral-200 bg-white transition-transform duration-200 ease-out md:hidden h-dvh ${
//           mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
//         }`}
//         role="dialog"
//         aria-modal="true"
//         aria-label="Mobile navigation menu"
//       >
//         <div className="flex items-center justify-between border-b border-neutral-100 px-5 py-4 flex-shrink-0">
//           <div className="flex items-center gap-3">
//             <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#0038a8] text-white">
//               <GraduationCap size={18} />
//             </div>
//             <div>
//               <h2 className="text-sm font-bold leading-none tracking-tight text-neutral-900">
//                 SHIMT
//               </h2>
//               <span className="mt-1 block text-[8px] font-bold uppercase tracking-widest text-neutral-400">
//                 Student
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

//         <nav
//           className="flex-1 min-h-0 overflow-y-auto space-y-1 py-4"
//           aria-label="Mobile navigation"
//         >
//           {navItems.map((item) => renderNavButton(item))}
//         </nav>

//         <div className="border-t border-neutral-100 p-4 flex-shrink-0">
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

// export default StudentDashboard;

import { useCallback, useEffect, useMemo, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { LayoutListIcon } from "@/components/ui/layout-list-icon";
import { CalendarCogIcon } from "@/components/ui/calendar-cog";
import { ClipboardCheckIcon } from "@/components/ui/clipboard-check";
import { FolderOpenIcon } from "@/components/ui/folder-open-icon";
import { IndianRupeeIcon } from "@/components/ui/indian-rupee";
import { FileTextIcon } from "@/components/ui/file-text";
import { UsersRoundIcon } from "@/components/ui/users-round-icon";
import { BookTextIcon } from "@/components/ui/book-text";
import { MessageCircleDashedIcon } from "@/components/ui/message-circle-dashed";
import { GraduationCapIcon } from "@/components/ui/graduation-cap";
import { LogOut, Menu, X, Loader2, GraduationCap } from "lucide-react";

import axiosInstance from "../hooks/Authservice";
import { API_PATHS } from "../apipath";

import Overview from "../componentstudents/Overview";
import Marks from "../componentstudents/Marks";
import Attendance from "../componentstudents/Attendance";
import Fees from "../componentstudents/Fees";
import ViewContent from "../componentstudents/Viewcontent";
import Profile from "../componentstudents/Profile";
import Timetable from "../componentstudents/Timetable";
import Library from "../componentstudents/Library";
import AlumniWall from "../componentstudents/Alumniwall";
import AssignmentUpload from "../componentstudents/Assignmentupload";
import StudentLeaveRequest from "../componentstudents/Studentleaverequest";
const TAB_COMPONENTS = {
  overview: Overview,
  marks: Marks,
  attendance: Attendance,
  fees: Fees,
  content: ViewContent,
  profile: Profile,
  timetable: Timetable,
  library: Library,
  alumni: AlumniWall,
  assignments: AssignmentUpload,
  leave: StudentLeaveRequest,
};

const fetchMyProfile = async ({ signal }) => {
  const { data } = await axiosInstance.get(API_PATHS.GET_MY_PROFILE, {
    signal,
  });
  return data;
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

const StudentDashboard = () => {
  const navIconRefs = useRef({});
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");

  const { data: profileData, isLoading: isProfileLoading } = useQuery({
    queryKey: ["my-profile"],
    queryFn: fetchMyProfile,
    staleTime: 5 * 60_000,
  });

  const profile = profileData?.data ?? null;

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
      { id: "overview", label: "Overview", icon: LayoutListIcon },
      { id: "timetable", label: "My Timetable", icon: CalendarCogIcon },
      { id: "attendance", label: "My Attendance", icon: ClipboardCheckIcon },
      { id: "marks", label: "My Marks", icon: FolderOpenIcon },
      { id: "fees", label: "My Fees", icon: IndianRupeeIcon },
      { id: "content", label: "Content", icon: FileTextIcon },
      { id: "profile", label: "My Profile", icon: UsersRoundIcon },
      { id: "alumni", label: "Alumni Wall", icon: GraduationCapIcon },
      { id: "library", label: "Library", icon: BookTextIcon },
      { id: "assignments", label: "Assignments", icon: FileTextIcon },
      { id: "leave", label: "Leave Request", icon: MessageCircleDashedIcon },
    ],
    [],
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
          <span>{item.label}</span>
        </button>
      );
    },
    [activeTab, handleTabClick],
  );

  const ActiveTabComponent = TAB_COMPONENTS[activeTab];

  return (
    <div className="relative min-h-screen w-full bg-neutral-50">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col border-r border-neutral-200/80 bg-white md:flex h-dvh md:h-screen">
        <div className="flex items-center gap-3 border-b border-neutral-100 px-6 py-5 flex-shrink-0">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#0038a8] text-white shadow-sm shadow-[#0038a8]/20">
            <GraduationCap size={22} className="stroke-[1.8]" />
          </div>
          <div>
            <h2 className="leading-none tracking-tight text-neutral-900 text-base font-bold">
              SHIMT
            </h2>
            <span className="mt-1.5 block text-[9.5px] font-bold uppercase tracking-widest text-neutral-400">
              Student
            </span>
          </div>
        </div>

        <nav
          className="flex-1 min-h-0 overflow-y-auto space-y-1 py-6"
          aria-label="Sidebar navigation"
        >
          {navItems.map((item) => renderNavButton(item, "desktop"))}
        </nav>

        <div className="space-y-1 border-t border-neutral-100 p-4 flex-shrink-0">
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

      {/* Mobile overlay */}
      <div
        className={`fixed inset-0 z-40 bg-black/30 transition-opacity duration-200 md:hidden ${
          mobileMenuOpen
            ? "pointer-events-auto opacity-100"
            : "pointer-events-none opacity-0"
        }`}
        aria-hidden={!mobileMenuOpen}
        onClick={closeMobileMenu}
      />

      {/* Mobile sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-neutral-200 bg-white transition-transform duration-200 ease-out md:hidden h-dvh ${
          mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
        role="dialog"
        aria-modal="true"
        aria-label="Mobile navigation menu"
      >
        <div className="flex items-center justify-between border-b border-neutral-100 px-5 py-4 flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#0038a8] text-white">
              <GraduationCap size={18} />
            </div>
            <div>
              <h2 className="text-sm font-bold leading-none tracking-tight text-neutral-900">
                SHIMT
              </h2>
              <span className="mt-1 block text-[8px] font-bold uppercase tracking-widest text-neutral-400">
                Student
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

        <nav
          className="flex-1 min-h-0 overflow-y-auto space-y-1 py-4"
          aria-label="Mobile navigation"
        >
          {navItems.map((item) => renderNavButton(item, "mobile"))}
        </nav>

        <div className="border-t border-neutral-100 p-4 flex-shrink-0">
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

export default StudentDashboard;