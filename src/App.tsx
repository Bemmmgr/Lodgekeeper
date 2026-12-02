import { lazy, Suspense } from "react";
import { Toaster } from "react-hot-toast";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";

import AppLayout from "./ui/AppLayout";
import ProtectedRoute from "./ui/ProtectedRoute";
import StaffGate from "./features/staff/StaffGate";
import AdminOnly from "./features/staff/AdminOnly";
import { DarkModeProvider } from "./context/DarkModeContext";
import FullPageSpinner from "./ui/FullPageSpinner";

// Each page is its own chunk, so the first visit only downloads the page it opens
const Dashboard = lazy(() => import("./pages/Dashboard"));
const Bookings = lazy(() => import("./pages/Bookings"));
const Cabins = lazy(() => import("./pages/Cabins"));
const Users = lazy(() => import("./pages/Users"));
const Settings = lazy(() => import("./pages/Settings"));
const Account = lazy(() => import("./pages/Account"));
const Login = lazy(() => import("./pages/Login"));
const SetPassword = lazy(() => import("./pages/SetPassword"));
const Booking = lazy(() => import("./pages/Booking"));
const NewBooking = lazy(() => import("./pages/NewBooking"));
const Calendar = lazy(() => import("./pages/Calendar"));
const Checkin = lazy(() => import("./pages/Checkin"));
const PageNotFound = lazy(() => import("./pages/PageNotFound"));

// Data is refetched whenever it is used again, so staff see other changes quickly
const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 0 } },
});

function App() {
  return (
    <DarkModeProvider>
      <QueryClientProvider client={queryClient}>
        <ReactQueryDevtools initialIsOpen={false} position="bottom-right" />

        <BrowserRouter>
          <Suspense fallback={<FullPageSpinner />}>
          <Routes>
            <Route
              element={
                <ProtectedRoute>
                  <StaffGate>
                    <AppLayout />
                  </StaffGate>
                </ProtectedRoute>
              }
            >
              <Route index element={<Navigate replace to="dashboard" />} />

              <Route path="dashboard" element={<Dashboard />} />
              <Route path="bookings" element={<Bookings />} />
              <Route path="bookings/new" element={<NewBooking />} />
              <Route path="bookings/:bookingId" element={<Booking />} />
              <Route path="checkin/:bookingId" element={<Checkin />} />
              <Route path="calendar" element={<Calendar />} />
              <Route path="cabins" element={<Cabins />} />
              <Route
                path="users"
                element={
                  <AdminOnly>
                    <Users />
                  </AdminOnly>
                }
              />
              <Route
                path="settings"
                element={
                  <AdminOnly>
                    <Settings />
                  </AdminOnly>
                }
              />
              <Route path="account" element={<Account />} />
            </Route>

            <Route path="login" element={<Login />} />
            <Route path="set-password" element={<SetPassword />} />
            <Route path="*" element={<PageNotFound />} />
          </Routes>
          </Suspense>
        </BrowserRouter>

        <Toaster
          position="top-center"
          gutter={12}
          containerStyle={{ margin: "8px" }}
          toastOptions={{
            success: { duration: 3000 },
            error: { duration: 3000 },
            style: {
              fontSize: "15px",
              maxWidth: "480px",
              padding: "12px 16px",
              borderRadius: "14px",
              backgroundColor: "var(--surface)",
              color: "var(--text)",
              boxShadow: "var(--shadow-popover)",
            },
          }}
        />
      </QueryClientProvider>
    </DarkModeProvider>
  );
}

export default App;
