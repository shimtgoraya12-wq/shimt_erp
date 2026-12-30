
import { lazy, Suspense } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  Outlet,
} from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  isAuthenticated,
  getRole,
  getRoleHomeRoute,
} from "./hooks/Authservice";

/* -------------------------- query client (no unnecessary requests) -------------------------- */

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
      refetchOnReconnect: false,
      staleTime: 5 * 60 * 1000,
    },
    mutations: { retry: 0 },
  },
});

/* --------------------------------- lazy loaded pages --------------------------------- */

const Login = lazy(() => import("./pages/Login"));
const AdminDashboard = lazy(() => import("./pages/Admindashboard"));
const StudentDashboard = lazy(() => import("./pages/Studentdashboard"));
const TeacherDashboard = lazy(() => import("./pages/Teacherdashboard"));
const MentorDashboard = lazy(() => import("./pages/Mentordashboard"));
const AccountantDashboard = lazy(() => import("./pages/Accountantdashboard"));
const LibrarianDashboard = lazy(() => import("./pages/Librariandashboard"));

const NotFound = lazy(() => import("./components/Pagenotfound"));
import PageFallback from "./components/Loader"
import IdleTimeout from "./components/Idletimeout";


/* ------------------------------------ route guards ------------------------------------ */


const ProtectedRoute = ({ allowedRoles }) => {
  if (!isAuthenticated()) {
    return <Navigate to="/" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(getRole())) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
};

/**
 * Wraps "/" (the login page). If a valid session already exists,
 * there's no reason to show the login form again — send them straight
 * to their role's dashboard instead.
 */
const PublicRoute = () => {
  if (isAuthenticated()) {
    return <Navigate to={getRoleHomeRoute(getRole())} replace />;
  }
  return <Outlet />;
};

/* ---------------------------------------- app ---------------------------------------- */

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Suspense fallback={<PageFallback />}>
          <IdleTimeout />
          <Routes>
            {/* public: login lives at "/" */}
            <Route element={<PublicRoute />}>
              <Route path="/" element={<Login />} />
            </Route>

            {/* protected: role-specific dashboards */}
            <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
              <Route path="/admin/dashboard" element={<AdminDashboard />} />
            </Route>

            <Route element={<ProtectedRoute allowedRoles={["student"]} />}>
              <Route path="/student/dashboard" element={<StudentDashboard />} />
            </Route>

            <Route element={<ProtectedRoute allowedRoles={["teacher"]} />}>
              <Route path="/teacher/dashboard" element={<TeacherDashboard />} />
            </Route>

            <Route element={<ProtectedRoute allowedRoles={["mentor"]} />}>
              <Route path="/mentor/dashboard" element={<MentorDashboard />} />
            </Route>

            <Route element={<ProtectedRoute allowedRoles={["accountant"]} />}>
              <Route
                path="/accountant/dashboard"
                element={<AccountantDashboard />}
              />
            </Route>

            <Route element={<ProtectedRoute allowedRoles={["librarian"]} />}>
              <Route
                path="/librarian/dashboard"
                element={<LibrarianDashboard />}
              />
            </Route>

            {/* unknown route -> if logged in, NotFound page; if not, ProtectedRoute
                logic isn't in play here, so guard manually */}
            <Route
              path="*"
              element={
                isAuthenticated() ? <NotFound /> : <Navigate to="/" replace />
              }
            />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </QueryClientProvider>
  );
}

export default App;