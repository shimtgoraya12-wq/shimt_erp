// import { memo } from "react";
// import { useQuery } from "@tanstack/react-query";
// import {
//   Loader2,
//   GraduationCap,
//   UserRound,
//   Link,
//   Briefcase,
//   Quote,
//   ArrowUpRight,
// } from "lucide-react";

// import axiosInstance from "../hooks/Authservice";
// import { API_PATHS } from "../apipath";

// const fetchPublicAlumni = async ({ signal }) => {
//   const { data } = await axiosInstance.get(API_PATHS.GET_PUBLIC_ALUMNI, {
//     signal,
//   });
//   return data;
// };

// const AlumniCard = memo(function AlumniCard({ alumni }) {
//   return (
//     <div className="group flex h-[500px] flex-col rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm transition-all duration-300 hover:scale-[1.02] hover:border-blue-400 hover:shadow-2xl hover:shadow-blue-500/10">
//       {/* Header Profile Section */}
//       <div className="flex items-start gap-4">
//         <div className="relative">
//           {alumni.photoUrl ? (
//             <img
//               src={alumni.photoUrl}
//               alt={alumni.name}
//               className="h-20 w-20 shrink-0 rounded-2xl object-cover object-[center_20%] ring-4 ring-neutral-50 transition-all group-hover:ring-blue-50"
//             />
//           ) : (
//             <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-neutral-100 text-neutral-400 transition-colors group-hover:bg-blue-50 group-hover:text-blue-500">
//               <UserRound size={32} />
//             </div>
//           )}
//           <div className="absolute -bottom-2 -right-2 rounded-lg bg-blue-600 p-1.5 text-white shadow-lg">
//             <GraduationCap size={14} />
//           </div>
//         </div>

//         <div className="min-w-0 flex-1">
//           <h3 className="truncate text-xl font-bold tracking-tight text-neutral-900 group-hover:text-blue-600 transition-colors">
//             {alumni.name}
//           </h3>
//           <p className="text-lg font-medium text-blue-600/80">
//             Batch {alumni.batchYear}
//           </p>
//           <p className="mt-0.5 truncate text-md font-medium text-neutral-400">
//             {alumni.degree}
//           </p>
//         </div>
//       </div>

//       {/* Professional Role Card */}
//       <div className="mt-6 flex items-center gap-3 rounded-2xl bg-neutral-50 p-4 transition-colors group-hover:bg-blue-50/50">
//         <div className="rounded-lg bg-white p-2 shadow-sm">
//           <Briefcase size={18} className="text-blue-600" />
//         </div>
//         <div className="min-w-0">
//           <p className="truncate text-xl font-bold text-neutral-900">
//             {alumni.role}
//           </p>
//           <p className="truncate text-lg text-neutral-500">
//             at{" "}
//             <span className="font-bold text-neutral-700">{alumni.company}</span>
//           </p>
//         </div>
//       </div>

//       {/* Testimonial Section */}
//       <div className="relative mt-6 flex-1 overflow-hidden">
//         <Quote className="absolute -left-1 -top-1 h-12 w-12 text-neutral-100" />
//         {alumni.testimonial && (
//           <div className="relative z-10 h-full overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-neutral-200">
//             <p className="text-[16px] italic leading-relaxed text-neutral-600">
//               {alumni.testimonial}
//             </p>
//           </div>
//         )}
//       </div>

//       {/* Interactive Footer */}
//       {alumni.linkedinUrl && (
//         <a
//           href={alumni.linkedinUrl}
//           target="_blank"
//           rel="noopener noreferrer"
//           className="mt-4 flex items-center justify-center gap-2 rounded-xl border border-neutral-100 py-3 text-sm font-bold text-neutral-600 transition-all hover:border-blue-600 hover:bg-blue-600 hover:text-white hover:shadow-lg hover:shadow-blue-600/20"
//         >
//           <Link size={16} />
//           Connect on LinkedIn
//           <ArrowUpRight size={14} className="opacity-50" />
//         </a>
//       )}
//     </div>
//   );
// });

// const AlumniWall = () => {
//   const { data, isLoading, isError } = useQuery({
//     queryKey: ["public-alumni"],
//     queryFn: fetchPublicAlumni,
//     staleTime: 5 * 60 * 1000,
//   });

//   const alumniList = data?.data ?? [];

//   return (
//     <div className="overflow-hidden rounded-[2rem] border border-neutral-200 bg-white shadow-xl">
//       {/* Header with Background Pattern */}
//       <div className="relative border-b border-neutral-100 bg-gradient-to-r from-blue-50/50 to-transparent p-8">
//         <div className="relative z-10">
//           <div className="inline-flex items-center gap-2 rounded-full bg-blue-100 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-blue-700">
//             <span className="relative flex h-2 w-2">
//               <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-blue-400 opacity-75"></span>
//               <span className="relative inline-flex h-2 w-2 rounded-full bg-blue-600"></span>
//             </span>
//             Our Community
//           </div>

//           <h1 className="mt-4 flex items-center gap-3 text-3xl font-black text-neutral-900">
//             Alumni Wall
//           </h1>

//           <p className="mt-3 max-w-xl text-base leading-relaxed text-neutral-500">
//             Celebrating the journeys of our graduates. Explore where our alumni
//             are making an impact across the globe.
//           </p>
//         </div>
//         {/* Subtle decorative icon */}
//         <GraduationCap className="absolute -bottom-4 -right-4 h-32 w-32 rotate-12 text-blue-500/5" />
//       </div>

//       <div className="p-8">
//         {isLoading ? (
//           <div className="flex flex-col items-center justify-center gap-4 py-24">
//             <div className="relative flex h-12 w-12 items-center justify-center">
//               <Loader2 size={40} className="animate-spin text-blue-600" />
//               <div className="absolute inset-0 animate-pulse rounded-full bg-blue-100/50"></div>
//             </div>
//             <p className="text-sm font-bold text-neutral-400">
//               Syncing with the network...
//             </p>
//           </div>
//         ) : isError ? (
//           <div className="flex flex-col items-center py-20 text-center">
//             <div className="rounded-full bg-red-50 p-4 text-red-500">
//               <UserRound size={32} />
//             </div>
//             <p className="mt-4 font-bold text-neutral-900">Connection Failed</p>
//             <p className="text-sm text-neutral-500">
//               Unable to load alumni records at this time.
//             </p>
//           </div>
//         ) : alumniList.length === 0 ? (
//           <div className="flex flex-col items-center py-20 text-center">
//             <div className="rounded-full bg-neutral-50 p-4 text-neutral-400">
//               <GraduationCap size={32} />
//             </div>
//             <p className="mt-4 font-bold text-neutral-900">
//               The wall is quiet...
//             </p>
//             <p className="text-sm text-neutral-500">
//               New alumni stories will appear here soon.
//             </p>
//           </div>
//         ) : (
//           <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
//             {alumniList.map((alumni) => (
//               <AlumniCard key={alumni._id} alumni={alumni} />
//             ))}
//           </div>
//         )}
//       </div>
//     </div>
//   );
// };

// export default memo(AlumniWall);

import { memo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Loader2,
  GraduationCap,
  UserRound,
  Link,
  Briefcase,
  Quote,
  ArrowUpRight,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

import axiosInstance from "../hooks/Authservice";
import { API_PATHS } from "../apipath";

const fetchPublicAlumni = async ({ signal }) => {
  const { data } = await axiosInstance.get(API_PATHS.GET_PUBLIC_ALUMNI, {
    signal,
  });
  return data;
};

const AlumniCard = memo(function AlumniCard({ alumni }) {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div className="group flex flex-col rounded-3xl border border-neutral-200 bg-white p-4 sm:p-6 shadow-sm transition-all duration-300 hover:border-blue-400 hover:shadow-2xl hover:shadow-blue-500/10 h-full min-h-[450px]">
      {/* Header Profile Section */}
      <div className="flex items-start gap-3 sm:gap-4">
        <div className="relative shrink-0">
          {alumni.photoUrl ? (
            <img
              src={alumni.photoUrl}
              alt={alumni.name}
              className="h-16 w-16 sm:h-20 sm:w-20 rounded-2xl object-cover object-[center_20%] ring-4 ring-neutral-50 transition-all group-hover:ring-blue-50"
            />
          ) : (
            <div className="flex h-16 w-16 sm:h-20 sm:w-20 shrink-0 items-center justify-center rounded-2xl bg-neutral-100 text-neutral-400 transition-colors group-hover:bg-blue-50 group-hover:text-blue-500">
              <UserRound size={28} />
            </div>
          )}
          <div className="absolute -bottom-1 -right-1 sm:-bottom-2 sm:-right-2 rounded-lg bg-blue-600 p-1 sm:p-1.5 text-white shadow-lg">
            <GraduationCap size={12} className="sm:w-[14px] sm:h-[14px]" />
          </div>
        </div>

        <div className="min-w-0 flex-1">
          <h3 className="text-lg sm:text-xl font-bold tracking-tight text-neutral-900 group-hover:text-blue-600 transition-colors leading-tight break-words">
            {alumni.name}
          </h3>
          <p className="text-md sm:text-lg font-medium text-blue-600/80">
            Batch {alumni.batchYear}
          </p>
          <p className="mt-0.5 text-sm sm:text-md font-medium text-neutral-400 break-words">
            {alumni.degree}
          </p>
        </div>
      </div>

      {/* Professional Role Card */}
      <div className="mt-5 flex items-center gap-3 rounded-2xl bg-neutral-50 p-3 sm:p-4 transition-colors group-hover:bg-blue-50/50">
        <div className="rounded-lg bg-white p-2 shadow-sm shrink-0">
          <Briefcase
            size={16}
            className="text-blue-600 sm:w-[18px] sm:h-[18px]"
          />
        </div>
        <div className="min-w-0">
          <p className="text-md sm:text-lg font-bold text-neutral-900 leading-tight">
            {alumni.role}
          </p>
          <p className="text-sm sm:text-md text-neutral-500 leading-tight">
            at{" "}
            <span className="font-bold text-neutral-700">{alumni.company}</span>
          </p>
        </div>
      </div>

      {/* Testimonial Section with View More */}
      <div className="relative mt-5 flex-1 flex flex-col">
        <Quote className="absolute -left-1 -top-1 h-8 w-8 sm:h-12 sm:w-12 text-neutral-100 opacity-50" />
        {alumni.testimonial && (
          <div className="relative z-10 flex-1">
            <p
              className={`text-[14px] sm:text-[16px] italic leading-relaxed text-neutral-600 transition-all duration-300 ${
                !isExpanded ? "line-clamp-4" : ""
              }`}
            >
              "{alumni.testimonial}"
            </p>
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="mt-2 flex items-center gap-1 text-xs font-bold text-blue-600 hover:text-blue-800 transition-colors"
            >
              {isExpanded ? (
                <>
                  {" "}
                  <ChevronUp size={14} /> View Less{" "}
                </>
              ) : (
                <>
                  {" "}
                  <ChevronDown size={14} /> View Full Testimonial{" "}
                </>
              )}
            </button>
          </div>
        )}
      </div>

      {/* Interactive Footer */}
      {alumni.linkedinUrl && (
        <a
          href={alumni.linkedinUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-6 flex items-center justify-center gap-2 rounded-xl border border-neutral-100 py-2.5 sm:py-3 text-xs sm:text-sm font-bold text-neutral-600 transition-all hover:border-blue-600 hover:bg-blue-600 hover:text-white hover:shadow-lg"
        >
          <Link size={16} />
          Connect on LinkedIn
          <ArrowUpRight size={14} className="opacity-50" />
        </a>
      )}
    </div>
  );
});

const AlumniWall = () => {
  const { data, isLoading, isError } = useQuery({
    queryKey: ["public-alumni"],
    queryFn: fetchPublicAlumni,
    staleTime: 5 * 60 * 1000,
  });

  const alumniList = data?.data ?? [];

  return (
    <div className="overflow-hidden rounded-2xl sm:rounded-[2rem] border border-neutral-200 bg-white shadow-xl">
      {/* Header */}
      <div className="relative border-b border-neutral-100 bg-gradient-to-r from-blue-50/50 to-transparent p-5 sm:p-8">
        <div className="relative z-10">
          <div className="inline-flex items-center gap-2 rounded-full bg-blue-100 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-blue-700">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-blue-400 opacity-75"></span>
              <span className="relative inline-flex h-2 w-2 rounded-full bg-blue-600"></span>
            </span>
            Our Community
          </div>

          <h1 className="mt-3 sm:mt-4 flex items-center gap-2 sm:gap-3 text-2xl sm:text-3xl font-black text-neutral-900">
            Alumni Wall
          </h1>

          <p className="mt-2 sm:mt-3 max-w-xl text-sm sm:text-base leading-relaxed text-neutral-500">
            Celebrating the journeys of our graduates. Explore where our alumni
            are making an impact across the globe.
          </p>
        </div>
        <GraduationCap className="absolute -bottom-4 -right-4 h-24 w-24 sm:h-32 sm:w-32 rotate-12 text-blue-500/5" />
      </div>

      <div className="p-4 sm:p-8">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center gap-4 py-20 sm:py-24">
            <Loader2 size={40} className="animate-spin text-blue-600" />
            <p className="text-sm font-bold text-neutral-400">
              Syncing network...
            </p>
          </div>
        ) : isError ? (
          <div className="flex flex-col items-center py-16 sm:py-20 text-center">
            <div className="rounded-full bg-red-50 p-4 text-red-500">
              <UserRound size={32} />
            </div>
            <p className="mt-4 font-bold text-neutral-900 text-sm sm:text-base">
              Connection Failed
            </p>
          </div>
        ) : alumniList.length === 0 ? (
          <div className="flex flex-col items-center py-16 sm:py-20 text-center">
            <div className="rounded-full bg-neutral-50 p-4 text-neutral-400">
              <GraduationCap size={32} />
            </div>
            <p className="mt-4 font-bold text-neutral-900 text-sm sm:text-base">
              No alumni records yet.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {alumniList.map((alumni) => (
              <AlumniCard key={alumni._id} alumni={alumni} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default memo(AlumniWall);