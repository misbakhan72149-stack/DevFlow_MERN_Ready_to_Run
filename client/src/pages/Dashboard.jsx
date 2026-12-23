import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api";
import { useAuth } from "../context/AuthContext";

export default function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    api.get("/dashboard/overview")
      .then((response) => { if (active) setData(response.data); })
      .catch((err) => { if (active) setError(err.response?.data?.message || "Could not load dashboard"); });
    return () => { active = false; };
  }, []);

  const roles = [...new Set((data?.projects || []).map((project) => project.role))];
  const isManager = user?.role === "Manager" || roles.some((role) => role === "Owner" || role === "Admin");
  const isDeveloper = user?.role === "Developer" || roles.some((role) => role === "Developer" || role === "Member");
  const isTester = user?.role === "Tester" || roles.includes("Tester");

  return <>
    <div className="heading">
      <div><small>ROLE-BASED WORKSPACE</small><h1>Welcome, {user?.name || "there"}</h1><p>Your dashboard is based on your role in each project.</p></div>
      <Link className="primary" to="/projects">View projects →</Link>
    </div>
    {error && <p className="error">{error}</p>}
    {!data && !error && <div className="card muted">Loading your workspace...</div>}
    {data && <>
      <div className="stats">
        <div className="card"><small>My projects</small><strong>{data.projects.length}</strong></div>
        <div className="card"><small>Tasks assigned to me</small><strong>{data.tasks.assignedToMe}</strong></div>
        <div className="card"><small>In progress</small><strong>{data.tasks.inProgress}</strong></div>
        <div className="card"><small>Completed tasks</small><strong>{data.tasks.done}</strong></div>
      </div>

      {isManager && <section className="card role-dashboard">
        <div className="section-heading"><div><h2>Owner / Admin workspace</h2><p className="muted">Project, team and quality overview for projects you manage.</p></div><Link to="/projects">Manage team →</Link></div>
        <div className="role-counts">
          {["Owner", "Admin", "Developer", "Tester"].map((role) => <div key={role}><small>{role} projects</small><strong>{data.roleCounts[role] || 0}</strong></div>)}
          <div><small>Failed test runs</small><strong className="result-fail">{data.testing.failed}</strong></div>
          <div><small>Open bugs</small><strong>{data.bugs.open}</strong></div>
        </div>
        <p className="muted">Monitor development progress, failed test runs and unresolved defects.</p>
      </section>}

      {isDeveloper && <section className="card role-dashboard">
        <div className="section-heading"><div><h2>Developer workspace</h2><p className="muted">Your assigned work and defects that need fixing.</p></div><Link to="/tasks">Open my tasks →</Link></div>
        <h3 className="subheading">My assigned tasks</h3>
        {!data.myTasks.length && <p className="muted">No tasks are assigned to you yet.</p>}
        {data.myTasks.map((task) => <div className="row" key={task._id}>
          <span><b>{task.title}</b><small>{task.project?.name || "Project"} · {task.status}</small></span><em>{task.priority}</em>
        </div>)}
        <h3 className="subheading">Failed test runs to investigate</h3>
        {!data.failedRuns.length && <p className="muted">No failed test runs recorded.</p>}
        {data.failedRuns.map((run) => <div className="row" key={run._id}>
          <span><b>{run.testCase?.title || "Test case"}</b><small>{run.project?.name || "Project"} · Tested by {run.executedBy?.name || "Tester"} · {new Date(run.createdAt).toLocaleString()}</small><small>{run.actualResult || "No actual result details provided."}</small></span><b className="result-fail">Fail</b>
        </div>)}
        <h3 className="subheading">Open bugs</h3>
        {!data.bugs.openList.length && <p className="muted">No open bugs.</p>}
        {data.bugs.openList.map((bug) => <div className="row" key={bug._id}>
          <span><b>{bug.title}</b><small>{bug.project?.name || "Project"} · {bug.severity} · {bug.testCase?.title || "Unlinked test"}</small></span><em>{bug.status}</em>
        </div>)}
        <p className="muted">Use the Testing Center to review bug details and update defect status.</p>
        <Link to="/testing">Open Testing Center →</Link>
      </section>}

      {isTester && <section className="card role-dashboard">
        <div className="section-heading"><div><h2>Tester workspace</h2><p className="muted">Execute test cases and review quality results.</p></div><Link className="primary" to="/testing">Open Testing Center →</Link></div>
        <div className="role-counts qa-counts">
          <div><small>Test cases</small><strong>{data.testing.testCases}</strong></div>
          <div><small>Executions</small><strong>{data.testing.executions}</strong></div>
          <div><small>Passed</small><strong className="result-pass">{data.testing.passed}</strong></div>
          <div><small>Failed</small><strong className="result-fail">{data.testing.failed}</strong></div>
          <div><small>Blocked</small><strong>{data.testing.blocked}</strong></div>
          <div><small>Open bugs</small><strong>{data.bugs.open}</strong></div>
        </div>
        <p className="muted">Choose a project where your role is Tester, run each test case and save its Pass / Fail / Blocked result. Your results are stored in execution history.</p>
      </section>}

      {!isManager && !isDeveloper && !isTester && <section className="card">
        <h2>Project member workspace</h2><p className="muted">You have access to the projects listed below. Ask the project owner to confirm your project role if you need additional permissions.</p>
      </section>}

      {(data.pendingProjects?.length > 0) && <section className="card role-dashboard">
        <div className="section-heading"><div><h2>Projects awaiting approval</h2><p className="muted">These projects are locked until a Manager reviews them.</p></div><Link to="/projects">Open approval queue →</Link></div>
        {data.pendingProjects.map((project) => <div className="row" key={project._id}>
          <span><b>{project.name}</b><small>{project.description || "No description"} · {project.role}</small></span><em>Pending Approval</em>
        </div>)}
      </section>}

      {(data.rejectedProjects?.length > 0) && <section className="card">
        <h2>Rejected project submissions</h2>
        {data.rejectedProjects.map((project) => <div className="row" key={project._id}>
          <span><b>{project.name}</b><small>{project.rejectionReason || "No rejection reason provided."}</small></span><em>Rejected</em>
        </div>)}
      </section>}

      <section className="card">
        <h2>My projects and roles</h2>
        {!data.projects.length && <p className="muted">You are not a member of any project yet. Create a project or ask to be added to one.</p>}
        {data.projects.map((project) => <div className="row" key={project._id}>
          <span><b>{project.name}</b><small>{project.description || "No description"}</small></span><em>{project.role}</em>
        </div>)}
      </section>
    </>}
  </>;
}
