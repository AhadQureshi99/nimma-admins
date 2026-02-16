import React, { useState } from "react";
import { GrMail } from "react-icons/gr";
import { logo, lock } from "../assets";
import { useNavigate } from "react-router-dom";
import { authService } from "../services";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({ email: "", password: "" });
  const [isLoading, setIsLoading] = useState(false);
  const [loginError, setLoginError] = useState("");
  const navigate = useNavigate();

  const validate = () => {
    let newErrors = { email: "", password: "" };
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email)) {
      newErrors.email = "Please enter a valid email";
    }

    if (password.length < 6) {
      newErrors.password =
        "Please enter a valid password. 6 characters minimum";
    }

    setErrors(newErrors);
    return !newErrors.email && !newErrors.password;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoginError("");

    if (validate()) {
      setIsLoading(true);
      try {
        const { data, error } = await authService.login(email, password);

        if (error) {
          setLoginError(error);
          console.error("Login error:", error);
        } else if (data) {
          navigate("/dashboard");
        }
      } catch (err) {
        setLoginError("An unexpected error occurred. Please try again.");
        console.error("Login error:", err);
      } finally {
        setIsLoading(false);
      }
    }
  };

  const getDisplayValue = () =>
    showPassword ? password : "*".repeat(password.length);

  return (
    <div className="bg-[#FFFFFF] flex items-center justify-center p-4 my-16">
      <div className="w-full md:w-[40%] bg-[#D1DDE9] md:px-8 px-4 pt-3 pb-28">
        {/* Logo */}
        <div className="mb-6">
          <img src={logo} alt="logo" className="p-4" />
          <p className="font-[Playfair_Display] text-[#0A1857] text-[10px] font-medium uppercase">
            Cycle Tracker. Cycle Fitness. Cycle Wellness.
          </p>
        </div>

        <h2 className="font-[IBM_Plex_Sans] text-[#0A1857] text-[31px] font-bold text-center my-8">
          Login
        </h2>

        {loginError && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg mb-4 mx-2 md:mx-8">
            {loginError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6 md:px-8 px-2">
          {/* Email */}
          <div className="font-[Poppins] space-y-2">
            <label className="text-[#6F757E] text-lg ml-2">Email</label>
            <div className="relative mt-2">
              <input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-[#F5F5F5] text-[#6F757E] text-lg border border-[#E1E1E1] py-3 px-6 rounded-full outline-none"
              />
              <GrMail className="absolute right-6 top-1/2 -translate-y-1/2 text-[#6F757E]" />
            </div>
            {errors.email && (
              <p className="text-gray-500 text-sm ml-4">{errors.email}</p>
            )}
          </div>

          {/* Password */}
          <div className="font-[Poppins] space-y-2">
            <label className="text-[#6F757E] text-lg ml-2">Password</label>
            <div className="relative mt-2">
              <input
                type="text"
                placeholder="password"
                value={getDisplayValue()}
                onChange={(e) => {
                  const value = e.target.value;
                  if (showPassword) {
                    setPassword(value);
                  } else {
                    if (value.length > password.length) {
                      const newChar = value[value.length - 1];
                      setPassword(password + newChar);
                    } else {
                      setPassword(password.slice(0, value.length));
                    }
                  }
                }}
                className="w-full bg-[#F5F5F5] text-lg text-[#6F757E] border border-[#E1E1E1] py-3 px-6 rounded-full outline-none tracking-widest"
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-6 top-1/2 -translate-y-1/2 cursor-pointer"
              >
                <img src={lock} alt="toggle password" />
              </button>
            </div>

            {errors.password && (
              <p className="text-gray-500 text-sm ml-4">{errors.password}</p>
            )}
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={isLoading}
            className="font-[Poppins] cursor-pointer w-full bg-[#0A1857] text-white py-4 rounded-full text-lg mt-12 hover:bg-opacity-90 active:scale-95 disabled:opacity-50"
          >
            {isLoading ? "Logging in..." : "Log in"}
          </button>
        </form>

        {/* Demo Credentials */}
        <div className="mt-6 mx-2 md:mx-8 p-4 bg-[#0A1857]/10 rounded-xl border border-[#0A1857]/20 space-y-3">
          <p className="text-sm text-[#0A1857] font-semibold">Demo Credentials:</p>
          <div className="flex flex-col gap-2">
            <button
              type="button"
              onClick={() => {
                setEmail("superadmin@niima.com");
                setPassword("superadmin123");
              }}
              className="text-sm text-[#0A1857] hover:underline cursor-pointer text-left"
            >
              <span className="font-medium">Super Admin:</span> superadmin@niima.com / superadmin123
            </button>
            <button
              type="button"
              onClick={() => {
                setEmail("admin@niima.com");
                setPassword("admin123");
              }}
              className="text-sm text-[#0A1857] hover:underline cursor-pointer text-left"
            >
              <span className="font-medium">Admin:</span> admin@niima.com / admin123
            </button>
          </div>
          <p className="text-xs text-gray-500">Click to auto-fill</p>
        </div>
      </div>
    </div>
  );
};

export default Login;
