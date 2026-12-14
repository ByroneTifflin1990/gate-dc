import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, MemoryRouter, Navigate, Route, Routes } from "react-router-dom";
import { Guard } from "./components/Guard";
import { Layout } from "./components/Layout";
import { Empty } from "./components/ui";
import { AuthProvider } from "./hooks/useAuth";
import "./index.css";
import { canEditContent, canEditSundaySchool, isMember, type Role } from "./lib/types";
import About from "./pages/About";
import Events from "./pages/Events";
import Privacy from "./pages/Privacy";
import { Join, SignIn } from "./pages/Account";
import {
  AdminAnnouncements,
  AdminEvents,
  AdminHome,
  AdminLayout,
  AdminPeople,
  AdminPrayers,
  AdminServices,
  AdminSettings,
  AdminSundaySchool,
  AdminTeachings,
} from "./pages/admin/Admin";
import Give from "./pages/Give";
import Home from "./pages/Home";
import { MembersHub, MyAccount, MyPrayers, Study, SundaySchool } from "./pages/members/Members";
import Prayer from "./pages/Prayer";
import TeachingDetail from "./pages/TeachingDetail";
import Teachings from "./pages/Teachings";
import Visit from "./pages/Visit";
import Watch from "./pages/Watch";

const anyone = () => true;
const preview = import.meta.env.VITE_ROUTER === "memory";
const Router = ({ children }: { children: React.ReactNode }) =>
  preview ? <MemoryRouter>{children}</MemoryRouter> : <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, "")}>{children}</BrowserRouter>;
const isAdmin = (r?: Role) => r === "admin";
const staff = (r?: Role) => canEditContent(r) || canEditSundaySchool(r);

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <AuthProvider>
      <Router>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="watch" element={<Watch />} />
            <Route path="teachings" element={<Teachings />} />
            <Route path="teachings/:id" element={<TeachingDetail />} />
            <Route path="prayer" element={<Prayer />} />
            <Route path="visit" element={<Visit />} />
            <Route path="about" element={<About />} />
            <Route path="give" element={<Give />} />
            <Route path="events" element={<Events />} />
            <Route path="privacy" element={<Privacy />} />
            <Route path="account/sign-in" element={<SignIn />} />
            <Route path="account/join" element={<Join />} />

            <Route path="members" element={<Guard allow={anyone}><MembersHub /></Guard>} />
            <Route path="members/sunday-school" element={<Guard allow={isMember}><SundaySchool /></Guard>} />
            <Route path="members/study" element={<Guard allow={isMember}><Study /></Guard>} />
            <Route path="members/prayers" element={<Guard allow={anyone}><MyPrayers /></Guard>} />
            <Route path="members/account" element={<Guard allow={anyone}><MyAccount /></Guard>} />

            <Route path="admin" element={<Guard allow={staff}><AdminLayout /></Guard>}>
              <Route index element={<AdminHome />} />
              <Route path="prayers" element={<Guard allow={canEditContent}><AdminPrayers /></Guard>} />
              <Route path="services" element={<Guard allow={canEditContent}><AdminServices /></Guard>} />
              <Route path="teachings" element={<Guard allow={canEditContent}><AdminTeachings /></Guard>} />
              <Route path="sunday-school" element={<AdminSundaySchool />} />
              <Route path="events" element={<Guard allow={canEditContent}><AdminEvents /></Guard>} />
              <Route path="announcements" element={<Guard allow={canEditContent}><AdminAnnouncements /></Guard>} />
              <Route path="people" element={<Guard allow={isAdmin}><AdminPeople /></Guard>} />
              <Route path="settings" element={<Guard allow={isAdmin}><AdminSettings /></Guard>} />
            </Route>

            <Route path="sign-in" element={<Navigate to="/account/sign-in" replace />} />
            <Route
              path="*"
              element={
                <div className="wrap py-20">
                  <Empty title="We couldn't find that page">It may have moved. Try the menu above.</Empty>
                </div>
              }
            />
          </Route>
        </Routes>
      </Router>
    </AuthProvider>
  </StrictMode>,
);
