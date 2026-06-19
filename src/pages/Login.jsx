import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/apiInstance";

const BG =
  "https://github.com/fabihabushrapiyal/coding-coney/blob/main/forms/07-animated-login-form-with-glasseffect/bg.png?raw=true";

export default function Login() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();

    if (!form.email || !form.password) {
      setError("All fields are required");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await api.post("/auth/login", {
        email: form.email.trim().toLowerCase(),
        password: form.password,
      });

      const token = response.data.token;

      if (!token) {
        setError("Token not received from server");
        return;
      }

      localStorage.setItem("token", token);

      navigate("/dashboard");
    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.message ||
          "Invalid Email or Password"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center bg-cover bg-center px-4 relative overflow-hidden"
      style={{ backgroundImage: `url(${BG})` }}
    >
      <div className="absolute inset-0 bg-white/40 backdrop-brightness-150"></div>

      <div className="absolute inset-0 z-0">
        {[...Array(25)].map((_, i) => (
          <span
            key={i}
            className="absolute bg-white/40 rounded-full animate-ping"
            style={{
              width: Math.random() * 6 + "px",
              height: Math.random() * 6 + "px",
              top: Math.random() * 100 + "%",
              left: Math.random() * 100 + "%",
              animationDuration: `${2 + Math.random() * 3}s`,
            }}
          />
        ))}
      </div>

      <div
        className="relative z-10 w-full max-w-md
        bg-white/25 backdrop-blur-xl border border-white/40
        rounded-2xl shadow-2xl p-6 sm:p-8 animate-bounce-slow"
      >
        <h2 className="text-2xl text-black text-center mb-6 font-semibold">
          Welcome Back 😀
        </h2>

        <form onSubmit={handleLogin} className="space-y-5">
          <input
            type="email"
            placeholder="Email"
            required
            value={form.email}
            onChange={(e) =>
              setForm({
                ...form,
                email: e.target.value,
              })
            }
            className="w-full px-3 py-2 rounded bg-white/60 text-black outline-none"
          />

          <div className="relative">
            <input
              type={showPass ? "text" : "password"}
              placeholder="Password"
              required
              value={form.password}
              onChange={(e) =>
                setForm({
                  ...form,
                  password: e.target.value,
                })
              }
              className="w-full px-3 py-2 rounded bg-white/60 text-black outline-none"
            />

            <span
              onClick={() => setShowPass(!showPass)}
              className="absolute right-3 top-2 cursor-pointer text-black"
            >
              {showPass ? "🙈" : "👁️"}
            </span>
          </div>

          {error && (
            <p className="text-red-500 text-sm text-center">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700 disabled:opacity-50 transition"
          >
            {loading ? "Logging In..." : "Login"}
          </button>

          <p className="text-black text-sm text-center">
            Don't have an account?{" "}
            <span
              onClick={() => navigate("/register")}
              className="text-blue-700 cursor-pointer font-medium"
            >
              Register
            </span>
          </p>
        </form>
      </div>

      <style>
        {`
          @keyframes bounceSlow {
            0%,100% {
              transform: translateY(0);
            }
            50% {
              transform: translateY(-12px);
            }
          }

          .animate-bounce-slow {
            animation: bounceSlow 4s infinite ease-in-out;
          }
        `}
      </style>
    </div>
  );
}