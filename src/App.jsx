import { Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Success from "./pages/Success";
import Profile from "./pages/Profile"
import ProtectedRoute from "./components/ProtectedRoute";
import AddNote from "./components/AddNote";
import Chatbot from "./components/Chatbot.jsx";
import ChatPage from "./pages/ChatPage.jsx";
import Trash from "./pages/Trash";
import Analytics from "./pages/Analytics";
import CalendarPage from "./pages/Calendar";
import Settings from "./pages/Settings";
import SharePage from "./pages/SharePage";
import PreviewPage from "./pages/PreviewPage";

export default function App(){

return(

<>

<Navbar/>

<Routes>

<Route path="/" element={<Home/>}/>

<Route path="/login" element={<Login/>}/>

<Route path="/register" element={<Register/>}/>

<Route path="/success" element={<Success/>}/>

<Route path="/profile" element={<Profile />} />

<Route path="/AddNote" element={<AddNote />} />

<Route path="/chatbot" element={<Chatbot />} />

<Route path="/chat" element={<ChatPage />} />

<Route path="/trash" element={<Trash />} />

<Route path="/analytics" element={<Analytics />} />

<Route path="/calendar" element={<CalendarPage />} />

<Route path="/settings" element={<Settings />} />

<Route path="/share/:id" element={<SharePage />} />

<Route path="/preview" element={<PreviewPage />} />

{/* ✅ PROTECTED DASHBOARD */}
<Route
  path="/dashboard"
  element={
    <ProtectedRoute>
      <Dashboard />
    </ProtectedRoute>
  }
/>

</Routes>

</>

);

}