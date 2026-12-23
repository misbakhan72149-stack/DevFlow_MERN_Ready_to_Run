import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
export default function Layout() {
 const {user,logout}=useAuth(),nav=useNavigate();
 return <div className="shell"><aside><div className="brand"><b>D</b> DevFlow</div><small>WORKSPACE</small><nav><NavLink end to="/">▦ Dashboard</NavLink><NavLink to="/projects">▣ Projects</NavLink><NavLink to="/tasks">☷ Tasks</NavLink>{String(user?.role || "").toLowerCase() === "tester" && <NavLink to="/testing">✓ Testing Center</NavLink>}</nav><footer><span className="avatar">{user?.name?.[0]}</span><span>{user?.name}<small>{user?.role}</small></span><button onClick={()=>{logout();nav("/login")}}>↪</button></footer></aside><main><header>● Development workspace <span>{user?.email}</span></header><section className="page"><Outlet/></section></main></div>;
}
