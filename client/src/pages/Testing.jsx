import { useEffect, useMemo, useState } from "react";
import { Navigate } from "react-router-dom";
import api from "../api";
import { useAuth } from "../context/AuthContext";

const blankCase = { title: "", description: "", preconditions: "", steps: "", expectedResult: "", priority: "Medium" };
const blankBug = { title: "", description: "", stepsToReproduce: "", expectedResult: "", actualResult: "", severity: "Medium", testCase: "" };
const blankExecution = { result: "Pass", actualResult: "", notes: "" };

export default function Testing() {
  const { user } = useAuth();
  const [projects, setProjects] = useState([]);
  const [projectId, setProjectId] = useState("");
  const [role, setRole] = useState("");
  const [cases, setCases] = useState([]);
  const [runs, setRuns] = useState([]);
  const [bugs, setBugs] = useState([]);
  const [summary, setSummary] = useState(null);
  const [caseForm, setCaseForm] = useState(blankCase);
  const [bugForm, setBugForm] = useState(blankBug);
  const [execution, setExecution] = useState(blankExecution);
  const [selectedCase, setSelectedCase] = useState(null);
  const [showCase, setShowCase] = useState(false);
  const [showBug, setShowBug] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    if (String(user?.role || "").toLowerCase() !== "tester") return;
    api.get("/projects")
      .then((response) => {
        const approvedProjects = response.data.filter((project) => !project.status || project.status === "Approved");
        setProjects(approvedProjects);
        if (approvedProjects[0]) setProjectId(approvedProjects[0]._id);
      })
      .catch((err) => setError(err.response?.data?.message || "Could not load projects"));
  }, [user?.role]);

  async function load(id = projectId) {
    if (!id) return;
    setError("");
    try {
      const [caseResponse, runResponse, bugResponse, summaryResponse, memberResponse, projectResponse] = await Promise.all([
        api.get("/testing/projects/" + id + "/cases"),
        api.get("/testing/projects/" + id + "/runs"),
        api.get("/testing/projects/" + id + "/bugs"),
        api.get("/testing/projects/" + id + "/summary"),
        api.get("/projects/" + id + "/members"),
        api.get("/projects")
      ]);
      setCases(caseResponse.data);
      setRuns(runResponse.data);
      setBugs(bugResponse.data);
      setSummary(summaryResponse.data);

      const uid = String(user?._id || user?.id || "");
      const member = memberResponse.data.find((item) => {
        const memberUserId = item.user?._id || item.user?.id || item.user;
        return String(memberUserId || "") === uid;
      });
      const project = projectResponse.data.find((item) => String(item._id) === String(id));
      const ownerId = project?.owner?._id || project?.owner;
      setRole(String(ownerId || "") === uid ? "Owner" : (member?.role || ""));
    } catch (err) {
      setError(err.response?.data?.message || "Could not load testing workspace");
    }
  }

  useEffect(() => {
    if (String(user?.role || "").toLowerCase() === "tester" && projectId) load(projectId);
  }, [projectId, user?.role]);

  async function createCase(event) {
    event.preventDefault();
    setError("");
    try {
      await api.post("/testing/projects/" + projectId + "/cases", {
        ...caseForm,
        steps: caseForm.steps.split("\n").map((step) => step.trim()).filter(Boolean)
      });
      setCaseForm(blankCase);
      setShowCase(false);
      setNotice("Test case created successfully.");
      await load();
    } catch (err) {
      setError(err.response?.data?.message || "Could not create test case");
    }
  }

  function openExecution(item) {
    setSelectedCase(item);
    setExecution(blankExecution);
    setError("");
    setNotice("");
  }

  async function saveExecution(event) {
    event.preventDefault();
    if (!selectedCase) return;
    setError("");
    try {
      await api.post("/testing/cases/" + selectedCase._id + "/runs", execution);
      const savedResult = execution.result;
      setSelectedCase(null);
      setExecution(blankExecution);
      setNotice("Test result saved: " + savedResult + ". The result is now visible in the execution history.");
      await load();
    } catch (err) {
      setError(err.response?.data?.message || "Could not save test result");
    }
  }

  async function createBug(event) {
    event.preventDefault();
    setError("");
    try {
      await api.post("/testing/projects/" + projectId + "/bugs", bugForm);
      setBugForm(blankBug);
      setShowBug(false);
      setNotice("Bug report submitted successfully.");
      await load();
    } catch (err) {
      setError(err.response?.data?.message || "Could not submit bug");
    }
  }

  async function changeBug(id, status) {
    try {
      await api.patch("/testing/bugs/" + id, { status });
      setNotice("Bug status updated.");
      await load();
    } catch (err) {
      setError(err.response?.data?.message || "Could not update bug");
    }
  }

  const canDesign = ["Owner", "Admin", "Tester"].includes(role);
  const canTriage = ["Owner", "Admin", "Developer"].includes(role);
  const latestRuns = useMemo(() => {
    const map = {};
    runs.forEach((run) => {
      const caseId = run.testCase?._id || run.testCase;
      if (caseId && !map[String(caseId)]) map[String(caseId)] = run;
    });
    return map;
  }, [runs]);

  if (String(user?.role || "").toLowerCase() !== "tester") return <Navigate to="/" replace />;

  return <>
    <div className="heading"><div><small>QUALITY ASSURANCE</small><h1>Testing Center</h1><p>Create test cases, execute real test runs and track Pass / Fail results.</p></div></div>
    {error && <p className="error">{error}</p>}
    {notice && <p className="success">{notice}</p>}
    <section className="card testing-toolbar">
      <label>Project<select value={projectId} onChange={(event) => { setProjectId(event.target.value); setSelectedCase(null); }}><option value="">Select project</option>{projects.map((project) => <option key={project._id} value={project._id}>{project.name}</option>)}</select></label>
      <span className="muted">Your project role: <b>{role || "Not detected"}</b></span>
      <button type="button" onClick={() => load()} disabled={!projectId}>Refresh results</button>
    </section>

    {!projectId ? <div className="card muted">Create or join a project to use Testing Center.</div> : <>
      {!role && <p className="error">Your project role could not be identified. Ask the project owner to confirm that your account is added to this project.</p>}
      <div className="stats testing-stats">
        {[["Test cases", summary?.testCases], ["Executions", summary?.runs], ["Failed runs", summary?.failed], ["Open bugs", summary?.openBugs]].map(([label, value]) => <div className="card" key={label}><small>{label}</small><strong>{value ?? "—"}</strong></div>)}
      </div>

      <section className="card">
        <div className="section-heading"><div><h2>Project test cases</h2><p className="muted">Select a test case and record the actual outcome after checking the project.</p></div>{canDesign && <button className="primary" onClick={() => setShowCase(!showCase)}>＋ New test case</button>}</div>
        {showCase && <form className="testing-form" onSubmit={createCase}>
          <label>Test case title<input value={caseForm.title} onChange={(event) => setCaseForm({ ...caseForm, title: event.target.value })} required /></label>
          <label>Description<textarea value={caseForm.description} onChange={(event) => setCaseForm({ ...caseForm, description: event.target.value })} /></label>
          <label>Preconditions<textarea value={caseForm.preconditions} onChange={(event) => setCaseForm({ ...caseForm, preconditions: event.target.value })} /></label>
          <label>Test steps (one per line)<textarea value={caseForm.steps} onChange={(event) => setCaseForm({ ...caseForm, steps: event.target.value })} /></label>
          <label>Expected result<textarea value={caseForm.expectedResult} onChange={(event) => setCaseForm({ ...caseForm, expectedResult: event.target.value })} required /></label>
          <label>Priority<select value={caseForm.priority} onChange={(event) => setCaseForm({ ...caseForm, priority: event.target.value })}><option>Low</option><option>Medium</option><option>High</option></select></label>
          <div className="actions"><button type="button" onClick={() => setShowCase(false)}>Cancel</button><button className="primary">Save test case</button></div>
        </form>}

        {!cases.length && <p className="muted">No test cases yet. Create a test case before starting execution.</p>}
        {cases.map((item) => {
          const latest = latestRuns[item._id];
          return <article className="testcase-row" key={item._id}>
            <div className="testcase-details">
              <b>{item.title}</b><p className="muted">{item.description || "No description"} · {item.priority} priority</p>
              <small>Expected result: {item.expectedResult}</small>
              {item.steps?.length > 0 && <ol>{item.steps.map((step, index) => <li key={index}>{step}</li>)}</ol>}
              <div className="latest-result">
                <span>Latest result: </span>
                {latest ? <b className={"result-" + latest.result.toLowerCase().replace(" ", "-")}>{latest.result}</b> : <b className="result-not-run">Not run yet</b>}
                {latest && <small> · by {latest.executedBy?.name || "Tester"} · {new Date(latest.createdAt).toLocaleString()}</small>}
              </div>
            </div>
            {canDesign && <div className="inline-actions"><button className="primary" onClick={() => openExecution(item)}>▶ Run test</button></div>}
          </article>;
        })}
      </section>

      {selectedCase && <section className="card execution-panel">
        <div className="section-heading"><div><h2>Execute test: {selectedCase.title}</h2><p className="muted">Follow the listed steps, compare the actual behavior with the expected result, then save the outcome.</p></div><button onClick={() => setSelectedCase(null)}>Close</button></div>
        <form className="testing-form" onSubmit={saveExecution}>
          <label>Test outcome<select value={execution.result} onChange={(event) => setExecution({ ...execution, result: event.target.value })}><option value="Pass">Pass</option><option value="Fail">Fail</option><option value="Blocked">Blocked</option></select></label>
          <label>Actual result<textarea value={execution.actualResult} onChange={(event) => setExecution({ ...execution, actualResult: event.target.value })} placeholder="What happened when you tested this feature?" /></label>
          <label>Execution notes<textarea value={execution.notes} onChange={(event) => setExecution({ ...execution, notes: event.target.value })} placeholder="Optional observations or environment details" /></label>
          <div className="actions"><button type="button" onClick={() => setSelectedCase(null)}>Cancel</button><button className="primary">Save test result</button></div>
        </form>
      </section>}

      <section className="card">
        <h2>Test execution history</h2><p className="muted">Every saved execution appears here with its result and tester details.</p>
        {!runs.length && <p className="muted">No test executions recorded yet.</p>}
        {runs.slice(0, 20).map((run) => <div className="row execution-row" key={run._id}>
          <span><b>{run.testCase?.title || "Test case"}</b><small>{run.executedBy?.name || "Tester"} · {new Date(run.createdAt).toLocaleString()}</small>{run.actualResult && <small>Actual result: {run.actualResult}</small>}{run.notes && <small>Notes: {run.notes}</small>}</span>
          <b className={"result-" + run.result.toLowerCase().replace(" ", "-")}>{run.result}</b>
        </div>)}
      </section>

      <section className="card">
        <div className="section-heading"><div><h2>Bug reports</h2><p className="muted">Report a defect when a test fails. Developers can update its status.</p></div><button className="primary" onClick={() => setShowBug(!showBug)}>＋ Report bug</button></div>
        {showBug && <form className="testing-form" onSubmit={createBug}>
          <label>Bug title<input value={bugForm.title} onChange={(event) => setBugForm({ ...bugForm, title: event.target.value })} required /></label>
          <label>Description<textarea value={bugForm.description} onChange={(event) => setBugForm({ ...bugForm, description: event.target.value })} required /></label>
          <label>Related test case<select value={bugForm.testCase} onChange={(event) => setBugForm({ ...bugForm, testCase: event.target.value })}><option value="">None</option>{cases.map((item) => <option key={item._id} value={item._id}>{item.title}</option>)}</select></label>
          <label>Steps to reproduce<textarea value={bugForm.stepsToReproduce} onChange={(event) => setBugForm({ ...bugForm, stepsToReproduce: event.target.value })} /></label>
          <label>Expected result<textarea value={bugForm.expectedResult} onChange={(event) => setBugForm({ ...bugForm, expectedResult: event.target.value })} /></label>
          <label>Actual result<textarea value={bugForm.actualResult} onChange={(event) => setBugForm({ ...bugForm, actualResult: event.target.value })} /></label>
          <label>Severity<select value={bugForm.severity} onChange={(event) => setBugForm({ ...bugForm, severity: event.target.value })}><option>Low</option><option>Medium</option><option>High</option><option>Critical</option></select></label>
          <div className="actions"><button type="button" onClick={() => setShowBug(false)}>Cancel</button><button className="primary">Submit bug report</button></div>
        </form>}
        {!bugs.length && <p className="muted">No bug reports.</p>}
        {bugs.map((bug) => <div className="row bug-row" key={bug._id}>
          <span><b>{bug.title}</b><small>{bug.severity} severity · {bug.reportedBy?.name || "Reporter"} · {bug.testCase?.title || "Unlinked test"}</small><small>{bug.description}</small></span>
          {canTriage ? <select value={bug.status} onChange={(event) => changeBug(bug._id, event.target.value)}>{["Open", "In Progress", "Fixed", "Closed", "Reopened"].map((status) => <option key={status}>{status}</option>)}</select> : <em>{bug.status}</em>}
        </div>)}
      </section>
    </>}
  </>;
}
