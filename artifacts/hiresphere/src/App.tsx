import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { type ReactNode } from "react";
import { useLocation } from "wouter";
import NotFound from "@/pages/not-found";

// Pages
import Landing from "@/pages/Landing";
import Login from "@/pages/Login";
import Register from "@/pages/Register";
import Jobs from "@/pages/Jobs";
import JobDetail from "@/pages/JobDetail";
import Companies from "@/pages/Companies";
import CompanyDetail from "@/pages/CompanyDetail";
import About from "@/pages/About";
import Contact from "@/pages/Contact";
import Dashboard from "@/pages/dashboard/Dashboard";
import Profile from "@/pages/profile/Profile";
import Applications from "@/pages/applications/Applications";
import SavedJobs from "@/pages/saved-jobs/SavedJobs";
import Notifications from "@/pages/notifications/Notifications";
import Settings from "@/pages/Settings";
import RecruiterDashboard from "@/pages/recruiter/RecruiterDashboard";
import RecruiterJobs from "@/pages/recruiter/RecruiterJobs";
import CreateJob from "@/pages/recruiter/CreateJob";
import Applicants from "@/pages/recruiter/Applicants";
import CompanyProfile from "@/pages/recruiter/CompanyProfile";
import EditJob from "@/pages/recruiter/EditJob";
import AdminDashboard from "@/pages/admin/AdminDashboard";
import AdminUsers from "@/pages/admin/AdminUsers";
import AdminJobs from "@/pages/admin/AdminJobs";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 30_000,
    },
  },
});

function RequireAuth({ children, role }: { children: ReactNode; role?: "jobseeker" | "recruiter" | "admin" }) {
  const { isAuthenticated, user } = useAuth();
  const [, setLocation] = useLocation();
  if (!isAuthenticated) {
    setLocation(BASE + "/login");
    return null;
  }
  if (role && user?.role !== role) {
    setLocation(BASE + "/");
    return null;
  }
  return <>{children}</>;
}

function Router() {
  return (
    <Switch>
      {/* Public */}
      <Route path="/" component={Landing} />
      <Route path="/login" component={Login} />
      <Route path="/register" component={Register} />
      <Route path="/jobs" component={Jobs} />
      <Route path="/jobs/:id" component={JobDetail} />
      <Route path="/companies" component={Companies} />
      <Route path="/companies/:id" component={CompanyDetail} />
      <Route path="/about" component={About} />
      <Route path="/contact" component={Contact} />

      {/* Job Seeker */}
      <Route path="/dashboard">
        <RequireAuth role="jobseeker"><Dashboard /></RequireAuth>
      </Route>
      <Route path="/profile">
        <RequireAuth role="jobseeker"><Profile /></RequireAuth>
      </Route>
      <Route path="/applications">
        <RequireAuth role="jobseeker"><Applications /></RequireAuth>
      </Route>
      <Route path="/saved-jobs">
        <RequireAuth role="jobseeker"><SavedJobs /></RequireAuth>
      </Route>

      {/* Shared auth routes */}
      <Route path="/notifications">
        <RequireAuth><Notifications /></RequireAuth>
      </Route>
      <Route path="/settings">
        <RequireAuth><Settings /></RequireAuth>
      </Route>

      {/* Recruiter */}
      <Route path="/recruiter/dashboard">
        <RequireAuth role="recruiter"><RecruiterDashboard /></RequireAuth>
      </Route>
      <Route path="/recruiter/jobs">
        <RequireAuth role="recruiter"><RecruiterJobs /></RequireAuth>
      </Route>
      <Route path="/recruiter/create-job">
        <RequireAuth role="recruiter"><CreateJob /></RequireAuth>
      </Route>
      <Route path="/recruiter/edit-job/:id">
        <RequireAuth role="recruiter"><EditJob /></RequireAuth>
      </Route>
      <Route path="/recruiter/applicants">
        <RequireAuth role="recruiter"><Applicants /></RequireAuth>
      </Route>
      <Route path="/recruiter/company">
        <RequireAuth role="recruiter"><CompanyProfile /></RequireAuth>
      </Route>

      {/* Admin */}
      <Route path="/admin">
        <RequireAuth role="admin"><AdminDashboard /></RequireAuth>
      </Route>
      <Route path="/admin/users">
        <RequireAuth role="admin"><AdminUsers /></RequireAuth>
      </Route>
      <Route path="/admin/jobs">
        <RequireAuth role="admin"><AdminJobs /></RequireAuth>
      </Route>

      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
          <WouterRouter base={BASE}>
            <Router />
          </WouterRouter>
          <Toaster />
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
