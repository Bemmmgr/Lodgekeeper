import { Toaster } from "react-hot-toast";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";

import Dashboard from "./pages/Dashboard";
import Bookings from "./pages/Bookings";
import Cabins from "./pages/Cabins";
import Users from "./pages/Users";
import Settings from "./pages/Settings";
import Account from "./pages/Account";
import Login from "./pages/Login";
import SetPassword from "./pages/SetPassword";
import AppLayout from "./ui/AppLayout";
import Booking from "./pages/Booking";
import NewBooking from "./pages/NewBooking";
import Calendar from "./pages/Calendar";
import Checkin from "./pages/Checkin";
import PageNotFound from "./pages/PageNotFound";
import ProtectedRoute from "./ui/ProtectedRoute";
import StaffGate from "./features/staff/StaffGate";
import AdminOnly from "./features/staff/AdminOnly";
import { DarkModeProvider } from "./context/DarkModeContext";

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
