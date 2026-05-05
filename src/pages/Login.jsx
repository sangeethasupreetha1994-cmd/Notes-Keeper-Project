import { useState } from "react";
import { useNavigate } from "react-router-dom";

const BG = "https://github.com/fabihabushrapiyal/coding-coney/blob/main/forms/07-animated-login-form-with-glasseffect/bg.png?raw=true";

export default function Login() {

  const navigate = useNavigate();

  const [form, setForm] = useState({
    email: "",
    password: ""
  });

  const [error, setError] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();

    // ✅ TRIM + LOWERCASE (NEW FIX)
    const email = form.email.trim().toLowerCase();
    const password = form.password.trim();

    if (!email || !password) {
      setError("All fields are required");
      return;
    }

    try {
      setLoading(true);
      setError("");

      // ✅ API CALL - GET USERS
      const res = await fetch(`http://localhost:3000/users?email=${email}`);
      const data = await res.json();

      const user = Array.isArray(data) ? data[0] : null;

      if (!user) {
        setError("No account found. Please register.");
        setLoading(false);
        return;
      }

      if (user.password !== password) {
        setError("Invalid email or password");
        setLoading(false);
        return;
      }

      // ✅ UPDATE LAST LOGIN (API)
      await fetch(`http://localhost:3000/users/${user.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          lastLogin: new Date().toLocaleString()
        })
      });

      // ✅ SAVE SESSION
      localStorage.setItem("user", JSON.stringify(user));

      // ✅ ADD NOTIFICATION
      await fetch("http://localhost:3000/notifications", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          text: `👋 Welcome back ${user.name || ""}`,
          read: false,
          time: new Date().toLocaleString()
        })
      });

      // 🔥 REFRESH NAVBAR
      window.dispatchEvent(new Event("notificationUpdate"));

      setLoading(false);
      navigate("/dashboard");

    } catch (err) {
      console.error(err);
      setError("Server error. Try again.");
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
              animationDuration: (2 + Math.random() * 3) + "s"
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

          {error && (
            <p className="text-red-500 text-sm text-center">{error}</p>
          )}

          <button
            disabled={loading}
            className="w-full bg-blue-600 py-2 rounded hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? "Logging..." : "Login"}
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

          <p className="text-black text-sm text-center">
            Don’t have an account?{" "}
            <span
              onClick={() => navigate("/register")}
              className="text-blue-700 cursor-pointer"
            >
              Register
            </span>
          </p>

        </form>
      </div>

      <style>
        {`
          @keyframes bounceSlow {
            0%,100%{transform:translateY(0)}
            50%{transform:translateY(-12px)}
          }
          .animate-bounce-slow{
            animation:bounceSlow 4s infinite ease-in-out;
          }
        `}
      </style>

    </div>
  );
}