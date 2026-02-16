import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import Login from "./pages/Login";
import Layout from "./layout/Layout";
import Dashboard from "./pages/Dashboard";
import Orders from "./pages/Orders";
import Profile from "./pages/Profile";
import Fitness from "./pages/Fitness";
import Product from "./pages/Product";
import ScrollToTop from "./layout/ScrollToTop";
import Status from "./components/Order/Status";
import Subscriptions from "./pages/Subscriptions";
import CycleWellness from "./pages/CycleWellness";
import Nutrition from "./pages/Nutrition";

function App() {
  return (
    <>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3000,
          style: {
            background: "#363636",
            color: "#fff",
          },
          success: {
            style: {
              background: "#10B981",
            },
          },
          error: {
            style: {
              background: "#EF4444",
            },
          },
        }}
      />
      <BrowserRouter>
        <ScrollToTop />
        <Routes>
          <Route index element={<Login />} />
          <Route path="/" element={<Layout />}>
            <Route path="Dashboard" element={<Dashboard />} />
            <Route path="order" element={<Orders />} />
            <Route path="profile" element={<Profile />} />
            <Route path="cycle-fitness" element={<Fitness />} />
            <Route path="/product" element={<Product />} />
            <Route path="/product/status" element={<Status />} />
            <Route path="/subscriptions" element={<Subscriptions />} />
            <Route path="/cycle-wellness" element={<CycleWellness />} />
            <Route path="/nutrition" element={<Nutrition />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </>
  );
}

export default App;
