import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

export default function Success() {

  const navigate = useNavigate();

  // 🔄 AUTO REDIRECT
  useEffect(() => {
    setTimeout(() => {
      navigate("/dashboard");
    }, 2000);
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-400 to-green-600">

      <div className="bg-white p-10 rounded-2xl shadow-2xl text-center
        animate-fadeIn">

        {/* ✅ ICON */}
        <div className="w-20 h-20 mx-auto rounded-full bg-green-500 
          flex items-center justify-center text-white text-3xl 
          animate-scaleBounce">
          ✔
        </div>

        {/* TEXT */}
        <h2 className="text-2xl font-bold mt-4 text-gray-800">
          Registration Successful 🎉
        </h2>

        <p className="text-gray-500 mt-2">
          Redirecting to dashboard...
        </p>

      </div>
    </div>
  );
}