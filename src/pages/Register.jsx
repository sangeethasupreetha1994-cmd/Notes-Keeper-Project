import { useState } from "react";
import { useNavigate } from "react-router-dom";

const BG = "https://github.com/fabihabushrapiyal/coding-coney/blob/main/forms/07-animated-login-form-with-glasseffect/bg.png?raw=true";

export default function Register() {

  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  const validate = () => {
    if (!form.name.trim()) return "Name is required";
    if (!form.email.trim()) return "Email is required";
    if (!form.email.includes("@")) return "Enter valid email";
    if (!form.password) return "Password is required";
    if (form.password.length < 8) return "Password must be 8+ characters";
    if (!/[A-Z]/.test(form.password)) return "Add at least 1 uppercase letter";
    if (!/[0-9]/.test(form.password)) return "Add at least 1 number";
    return "";
  };

  const handleRegister = async (e) => {
    e.preventDefault();

    const err = validate();
    if (err) {
      setError(err);
      return;
    }

    try {
      setLoading(true);
      setError("");

      // ✅ FIX: TRIM + LOWERCASE
      const email = form.email.trim().toLowerCase();

      // ✅ CHECK DUPLICATE EMAIL
      const checkRes = await fetch(`http://localhost:3000/users?email=${email}`);
      const existing = await checkRes.json();

      if (existing.length > 0) {
        setError("Email already registered. Please login.");
        setLoading(false);
        return;
      }

      // ✅ SAVE USER
      const userRes = await fetch("http://localhost:3000/users", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...form,
          email,
          createdAt: new Date().toLocaleString(),
        }),
      });

      const userData = await userRes.json();

      // ✅ SESSION
      localStorage.setItem("user", JSON.stringify(userData));

      // ✅ NOTIFICATION
      await fetch("http://localhost:3000/notifications", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          text: `🎉 Welcome ${form.name}! Account created`,
          read: false,
          time: new Date().toLocaleString(),
        }),
      });

      window.dispatchEvent(new Event("notificationUpdate"));

      navigate("/success");

    } catch (err) {
      console.error(err);
      setError("Registration failed. Try again.");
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

      <div className="relative z-10 w-full max-w-md 
        bg-white/25 backdrop-blur-xl border border-white/40
        rounded-2xl shadow-2xl p-6 sm:p-8">

        <h2 className="text-2xl text-black text-center mb-6 font-semibold">
          Create Account 🚀
        </h2>

        <form onSubmit={handleRegister} className="space-y-5">

          <input
            type="text"
            placeholder="Name"
            required
            className="w-full px-3 py-2 rounded bg-white/60 text-black"
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />

          <input
            type="email"
            placeholder="Email"
            required
            className="w-full px-3 py-2 rounded bg-white/60 text-black"
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />

          <div className="relative">
            <input
              type={showPass ? "text" : "password"}
              placeholder="Password"
              required
              className="w-full px-3 py-2 rounded bg-white/60 text-black"
              onChange={(e) => setForm({ ...form, password: e.target.value })}
            />

            <span
              onClick={() => setShowPass(!showPass)}
              className="absolute right-3 top-2 cursor-pointer text-black"
            >
              {showPass ? "🙈" : "👁️"}
            </span>
          </div>

          {error && <p className="text-red-500 text-sm">{error}</p>}

          <button
            disabled={loading}
            className="w-full bg-green-600 py-2 rounded hover:bg-green-700 text-white disabled:opacity-50"
          >
            {loading ? "Registering..." : "Register"}
          </button>

          <div className="flex justify-center gap-4 mt-5">

            <div className="group w-12 h-12 flex items-center justify-center 
              bg-white/40 rounded-lg hover:scale-110 transition cursor-pointer">
              <span className="text-black text-xl font-bold group-hover:text-blue-600">f</span>
            </div>

            <div className="group w-12 h-12 flex items-center justify-center 
              bg-white/40 rounded-lg hover:scale-110 transition cursor-pointer">
              <span className="text-black text-xl font-bold group-hover:text-blue-500">G</span>
            </div>

            <div className="group w-12 h-12 flex items-center justify-center 
              bg-white/40 rounded-lg hover:scale-110 transition cursor-pointer">
              <span className="text-black text-xl font-bold group-hover:text-black">GH</span>
            </div>

            <div className="group w-12 h-12 flex items-center justify-center 
              bg-white/40 rounded-lg hover:scale-110 transition cursor-pointer">
              <span className="text-black text-xl font-bold group-hover:text-blue-600">in</span>
            </div>

          </div>

        </form>
      </div>
    </div>
  );
}