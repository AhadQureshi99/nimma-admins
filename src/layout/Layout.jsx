import React, { useState } from "react";
import {
  logo,
  dashboard1,
  product1,
  order,
  order1,
  cyclefitness,
  cyclefitness1,
  profile,
  profile1,
  product,
  dashboard,
} from "../assets";
import { Outlet, NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  MdOutlineKeyboardArrowDown,
  MdOutlineKeyboardArrowUp,
} from "react-icons/md";
import { HiOutlineShoppingBag } from "react-icons/hi2";
import { HiOutlineSquares2X2 } from "react-icons/hi2";
import { HiOutlineArrowRightOnRectangle } from "react-icons/hi2";
import { logoutAdmin } from "../services/authService";

/* =======================
   Sidebar Item Component
======================= */
const SidebarItem = ({
  to,
  activeIcon,
  inactiveIcon,
  label,
  hasSubmenu,
  isOpen,
  onClick,
  isActive,
  IconComponent,
}) => {
  const location = useLocation();
  const isRouteActive = to
    ? location.pathname === to || location.pathname.startsWith(`${to}/`)
    : isActive;

  const content = (
    <div
      onClick={onClick}
      className={`flex items-center justify-between gap-3 px-4 py-3 cursor-pointer transition-all duration-200 rounded-lg ${
        isRouteActive
          ? "bg-[#0A1857] text-white"
          : "text-[#6F757E] hover:bg-gray-200"
      }`}
    >
      <div className="flex items-center gap-3">
        {IconComponent ? (
          <IconComponent className="w-5 h-5" />
        ) : (
          <img
            src={isRouteActive ? activeIcon : inactiveIcon}
            alt={label}
            className="w-5 h-5 object-contain"
          />
        )}
        <span className="font-[IBM_Plex_Sans] font-medium text-base">
          {label}
        </span>
      </div>

      {hasSubmenu && (
        <span className="pointer-events-none">
          {isOpen ? (
            <MdOutlineKeyboardArrowUp size={18} />
          ) : (
            <MdOutlineKeyboardArrowDown size={18} />
          )}
        </span>
      )}
    </div>
  );

  if (to && !hasSubmenu) {
    return <NavLink to={to}>{content}</NavLink>;
  }

  return content;
};

/* =======================
   Layout Component
======================= */
const Layout = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [openMenu, setOpenMenu] = useState(null);
  const [productSubOpen, setProductSubOpen] = useState(false);

  const handleLogout = () => {
    logoutAdmin();
    navigate("/");
  };

  // Determine which menu should be open based on current route
  const isShopRoute =
    location.pathname.startsWith("/product") ||
    location.pathname.startsWith("/order");
  const isAppRoute =
    location.pathname.startsWith("/subscriptions") ||
    location.pathname.startsWith("/cycle-fitness") ||
    location.pathname.startsWith("/cycle-wellness") ||
    location.pathname.startsWith("/nutrition");
  const isDashboardRoute = location.pathname.startsWith("/dashboard");
  const isProductRoute = location.pathname.startsWith("/product");

  // Auto-open menu based on route
  React.useEffect(() => {
    if (isShopRoute) {
      setOpenMenu("shop");
      if (isProductRoute) setProductSubOpen(true);
    } else if (isAppRoute) setOpenMenu("app");
    else if (isDashboardRoute) setOpenMenu("dashboard");
  }, [location.pathname]);

  const toggleMenu = (menu) => {
    setOpenMenu(openMenu === menu ? null : menu);
    if (menu !== "shop") setProductSubOpen(false);
  };

  const toggleProductSub = (e) => {
    e.preventDefault();
    setProductSubOpen(!productSubOpen);
  };

  return (
    <div className="flex min-h-screen w-full bg-[#D1DDE9]">
      {/* SIDEBAR */}
      <aside className="w-[218px] rounded-[20px] m-5 bg-white flex flex-col justify-between border-r border-gray-200 flex-shrink-0 sticky top-5 h-[calc(100vh-40px)] overflow-y-auto">
        <div className="p-6">
          {/* Logo */}
          <div className="w-[90%] mx-auto mb-10">
            <img src={logo} alt="NIIMA" className="w-32 mx-auto mb-2" />
            <p className="font-[Playfair_Display] text-[10px] text-center font-medium text-[#0A1857] uppercase tracking-tighter">
              Cycle Tracker. Cycle Fitness. Cycle Wellness.
            </p>
          </div>

          {/* Navigation */}
          <nav className="space-y-2">
            {/* DASHBOARD */}
            <SidebarItem
              to="/dashboard"
              activeIcon={dashboard1}
              inactiveIcon={dashboard}
              label="Dashboard"
            />

            {/* SHOP SECTION */}
            <div
              className={`flex flex-col transition-all duration-300 ${
                openMenu === "shop" ? "bg-[#0A1857] rounded-lg" : ""
              }`}
            >
              <SidebarItem
                label="Shop"
                hasSubmenu
                isOpen={openMenu === "shop"}
                isActive={openMenu === "shop"}
                onClick={() => toggleMenu("shop")}
                IconComponent={HiOutlineShoppingBag}
              />

              {openMenu === "shop" && (
                <div className="bg-[#0A1857] rounded-b-lg flex flex-col space-y-1 pb-4">
                  <div className="w-full h-[0.5px] bg-white/30 mb-2" />

                  {/* Product with nested submenu */}
                  <div>
                    <div
                      onClick={toggleProductSub}
                      className={`px-8 py-2 text-base font-[IBM_Plex_Sans] cursor-pointer flex items-center justify-between ${
                        isProductRoute
                          ? "text-white font-medium"
                          : "text-gray-300 hover:text-white"
                      }`}
                    >
                      <span>Product</span>
                      {productSubOpen ? (
                        <MdOutlineKeyboardArrowUp size={16} />
                      ) : (
                        <MdOutlineKeyboardArrowDown size={16} />
                      )}
                    </div>

                    {productSubOpen && (
                      <div className="flex flex-col space-y-1 mt-1 ml-4 border-l border-white/20">
                        <NavLink
                          to="/product"
                          end
                          className={({ isActive }) =>
                            `px-6 py-1.5 text-sm font-[IBM_Plex_Sans] ${
                              isActive
                                ? "text-white font-medium"
                                : "text-gray-400 hover:text-white"
                            }`
                          }
                        >
                          All Products
                        </NavLink>

                        <NavLink
                          to="/product/status"
                          className={({ isActive }) =>
                            `px-6 py-1.5 text-sm font-[IBM_Plex_Sans] ${
                              isActive
                                ? "text-white font-medium"
                                : "text-gray-400 hover:text-white"
                            }`
                          }
                        >
                          Status
                        </NavLink>
                      </div>
                    )}
                  </div>

                  <NavLink
                    to="/order"
                    className={({ isActive }) =>
                      `px-8 py-2 text-base font-[IBM_Plex_Sans] ${
                        isActive
                          ? "text-white font-medium"
                          : "text-gray-300 hover:text-white"
                      }`
                    }
                  >
                    Order
                  </NavLink>
                </div>
              )}
            </div>

            {/* APP SECTION */}
            <div
              className={`flex flex-col transition-all duration-300 ${
                openMenu === "app" ? "bg-[#0A1857] rounded-lg" : ""
              }`}
            >
              <SidebarItem
                label="App"
                hasSubmenu
                isOpen={openMenu === "app"}
                isActive={openMenu === "app"}
                onClick={() => toggleMenu("app")}
                IconComponent={HiOutlineSquares2X2}
              />

              {openMenu === "app" && (
                <div className="bg-[#0A1857] rounded-b-lg flex flex-col space-y-1 pb-4">
                  <div className="w-full h-[0.5px] bg-white/30 mb-2" />

                  <NavLink
                    to="/subscriptions"
                    className={({ isActive }) =>
                      `px-8 py-2 text-base font-[IBM_Plex_Sans] ${
                        isActive
                          ? "text-white font-medium"
                          : "text-gray-300 hover:text-white"
                      }`
                    }
                  >
                    Subscriptions
                  </NavLink>

                  <NavLink
                    to="/cycle-fitness"
                    className={({ isActive }) =>
                      `px-8 py-2 text-base font-[IBM_Plex_Sans] ${
                        isActive
                          ? "text-white font-medium"
                          : "text-gray-300 hover:text-white"
                      }`
                    }
                  >
                    Cycle Fitness
                  </NavLink>

                  <NavLink
                    to="/cycle-wellness"
                    className={({ isActive }) =>
                      `px-8 py-2 text-base font-[IBM_Plex_Sans] ${
                        isActive
                          ? "text-white font-medium"
                          : "text-gray-300 hover:text-white"
                      }`
                    }
                  >
                    Cycle Wellness
                  </NavLink>

                  <NavLink
                    to="/nutrition"
                    className={({ isActive }) =>
                      `px-8 py-2 text-base font-[IBM_Plex_Sans] ${
                        isActive
                          ? "text-white font-medium"
                          : "text-gray-300 hover:text-white"
                      }`
                    }
                  >
                    Nutrition
                  </NavLink>
                </div>
              )}
            </div>
          </nav>
        </div>

        {/* Logout Button */}
        <div className="p-6 pt-10">
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 w-full px-4 py-3 text-[#6F757E] hover:bg-red-50 hover:text-red-600 rounded-lg transition-all duration-200 cursor-pointer"
          >
            <HiOutlineArrowRightOnRectangle className="w-5 h-5" />
            <span className="font-[IBM_Plex_Sans] font-medium text-base">Logout</span>
          </button>
        </div>

        {/* Footer */}
        <div className="p-6 pt-4">
          <p className="text-[#0A1857] text-center font-[Poppins] text-sm font-medium">
            © 2025 NIIMA | All Rights Reserved
          </p>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="flex-1 h-full overflow-y-auto custom-scrollbar">
        <div className="py-6 px-2">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default Layout;
