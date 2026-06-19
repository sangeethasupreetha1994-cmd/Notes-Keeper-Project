import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/apiInstance";

const BG =
  "https://github.com/fabihabushrapiyal/coding-coney/blob/main/forms/07-animated-login-form-with-glasseffect/bg.png?raw=true";

export default function Register() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    username: "",
    email: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  const validate = () => {
    if (!form.username.trim()) return "Username is required";
    if (!form.email.trim()) return "Email is required";
    if (!form.email.includes("@")) return "Enter valid email";
    if (!form.password) return "Password is required";
    if (form.password.length < 8)
      return "Password must be at least 8 characters";

    return "";
  };

  const handleRegister = async (e) => {
    e.preventDefault();

    const validationError = validate();

    if (validationError) {
      setError(validationError);
      return;
    }

    try {
      setLoading(true);
      setError("");

      await api.post("/auth/register", {
        username: form.username,
        email: form.email.trim().toLowerCase(),
        password: form.password,
      });

      alert("Registration Successful");

      navigate("/login");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Registration failed. Please try again."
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

      <div
        className="relative z-10 w-full max-w-md
        bg-white/25 backdrop-blur-xl border border-white/40
        rounded-2xl shadow-2xl p-6 sm:p-8"
      >
        <h2 className="text-2xl text-black text-center mb-6 font-semibold">
          Create Account 🚀
        </h2>

        <form onSubmit={handleRegister} className="space-y-5">
          <input
            type="text"
            placeholder="Username"
            required
            value={form.username}
            className="w-full px-3 py-2 rounded bg-white/60 text-black"
            onChange={(e) =>
              setForm({
                ...form,
                username: e.target.value,
              })
            }
          />

          <input
            type="email"
            placeholder="Email"
            required
            value={form.email}
            className="w-full px-3 py-2 rounded bg-white/60 text-black"
            onChange={(e) =>
              setForm({
                ...form,
                email: e.target.value,
              })
            }
          />

          <div className="relative">
            <input
              type={showPass ? "text" : "password"}
              placeholder="Password"
              required
              value={form.password}
              className="w-full px-3 py-2 rounded bg-white/60 text-black"
              onChange={(e) =>
                setForm({
                  ...form,
                  password: e.target.value,
                })
              }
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
            disabled={loading}
            className="w-full bg-green-600 py-2 rounded hover:bg-green-700 text-white disabled:opacity-50"
          >
            {loading ? "Registering..." : "Register"}
          </button>

          <p className="text-black text-sm text-center">
            Already have an account?{" "}
            <span
              onClick={() => navigate("/login")}
              className="text-blue-700 cursor-pointer"
            >
              Login
            </span>
          </p>
        </form>
      </div>
    </div>
  );
}