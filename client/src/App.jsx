import { Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import Layout from "./components/Layout";
import Auth from "./pages/Auth";
import Dashboard from "./pages/Dashboard";
import Projects from "./pages/Projects";
import Tasks from "./pages/Tasks";
import TaskDetail from "./pages/TaskDetail";
import Testing from "./pages/Testing";
function Guard({children}) { return useAuth().user ? children : <Navigate to="/login" />; }
export default function App() {
 const {user}=useAuth();
 return <Routes><Route path="/login" element={user?<Navigate to="/"/>:<Auth/>}/><Route path="/register" element={user?<Navigate to="/"/>:<Auth signup/>}/><Route path="/" element={<Guard><Layout/></Guard>}><Route index element={<Dashboard/>}/><Route path="projects" element={<Projects/>}/><Route path="tasks" element={<Tasks/>}/><Route path="tasks/:id" element={<TaskDetail/>}/><Route path="testing" element={<Testing/>}/></Route><Route path="*" element={<Navigate to="/"/>}/></Routes>;
}
