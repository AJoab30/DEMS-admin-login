import { useEffect, useState } from "react";
import "./App.css";

const API_BASE = "http://localhost:5000/api";
const AUTH_URL = `${API_BASE}/auth`;
const EVIDENCE_URL = `${API_BASE}/evidence`;

function LoginScreen({ onLogin }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const response = await fetch(`${AUTH_URL}/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password })
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Unable to log in.");
      onLogin(result, remember);
    } catch (err) {
      setError(err.message || "Unable to connect to the server.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="login-page">
      <div className="login-decoration login-decoration-one" />
      <div className="login-decoration login-decoration-two" />
      <section className="login-card">
        <div className="login-brand">
          <div className="login-logo">DE</div>
          <div>
            <span className="eyebrow">DIGITAL FORENSICS</span>
            <h1>Welcome back</h1>
            <p>Sign in to access your evidence workspace.</p>
          </div>
        </div>

        <div className="login-divider" />
        <div className="login-heading">
          <h2>Administrator Login</h2>
          <p>Enter your administrator credentials to continue.</p>
        </div>

        <form className="login-form" onSubmit={handleSubmit}>
          <label htmlFor="username">Username</label>
          <div className="login-input-wrap">
            <span className="input-icon">◎</span>
            <input
              id="username"
              type="text"
              autoComplete="username"
              placeholder="Enter your username"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              required
            />
          </div>

          <label htmlFor="password">Password</label>
          <div className="login-input-wrap">
            <span className="input-icon">▣</span>
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="Enter your password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
            <button
              className="password-toggle"
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>

          <div className="login-options">
            <label className="remember-label">
              <input
                type="checkbox"
                checked={remember}
                onChange={(event) => setRemember(event.target.checked)}
              />
              <span>Keep me signed in</span>
            </label>
            <span className="admin-only-label">ADMIN ACCESS</span>
          </div>

          {error && <div className="login-error" role="alert">{error}</div>}

          <button className="login-submit" type="submit" disabled={submitting}>
            {submitting ? "Signing in..." : "Sign In"}
            <span>→</span>
          </button>
        </form>

        <div className="login-security">
          <span className="security-icon">▣</span>
          <span>Protected administrator access</span>
        </div>
      </section>
      <footer className="login-footer">Digital Evidence Management System <span>•</span> DEMS</footer>
    </main>
  );
}

function App() {
  const [token, setToken] = useState(() =>
    localStorage.getItem("dems_admin_token") || sessionStorage.getItem("dems_admin_token") || ""
  );
  const [authLoading, setAuthLoading] = useState(true);
  const [admin, setAdmin] = useState(null);
  const [evidence, setEvidence] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");

  const emptyForm = {
    caseNumber: "",
    evidenceTag: "",
    evidenceName: "",
    evidenceType: "Storage Device",
    description: "",
    collectedBy: "",
    collectionDate: "",
    storageLocation: "",
    status: "Collected"
  };
  const [form, setForm] = useState(emptyForm);

  const authHeaders = () => ({
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`
  });

  const logout = () => {
    localStorage.removeItem("dems_admin_token");
    sessionStorage.removeItem("dems_admin_token");
    setToken("");
    setAdmin(null);
    setEvidence([]);
    setShowForm(false);
    setEditingId(null);
    setForm(emptyForm);
  };

  const handleLogin = (result, remember) => {
    if (remember) {
      localStorage.setItem("dems_admin_token", result.token);
      sessionStorage.removeItem("dems_admin_token");
    } else {
      sessionStorage.setItem("dems_admin_token", result.token);
      localStorage.removeItem("dems_admin_token");
    }
    setAdmin(result.user);
    setToken(result.token);
  };

  useEffect(() => {
    let active = true;
    const verifySession = async () => {
      if (!token) {
        setAuthLoading(false);
        return;
      }
      try {
        const response = await fetch(`${AUTH_URL}/me`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (!response.ok) throw new Error("Session expired");
        const result = await response.json();
        if (active) setAdmin(result.user);
      } catch {
        localStorage.removeItem("dems_admin_token");
        sessionStorage.removeItem("dems_admin_token");
        if (active) {
          setToken("");
          setAdmin(null);
        }
      } finally {
        if (active) setAuthLoading(false);
      }
    };
    verifySession();
    return () => { active = false; };
  }, [token]);

  const fetchEvidence = async () => {
    if (!token) return;
    try {
      const response = await fetch(EVIDENCE_URL, { headers: authHeaders() });
      if (response.status === 401) {
        logout();
        return;
      }
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Unable to load evidence.");
      setEvidence(result.data || []);
    } catch (error) {
      console.error("Error fetching evidence:", error);
      alert(error.message || "Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token && admin) fetchEvidence();
  }, [token, admin]);

  const handleChange = (event) => {
    setForm({ ...form, [event.target.name]: event.target.value });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      const url = editingId ? `${EVIDENCE_URL}/${editingId}` : EVIDENCE_URL;
      const response = await fetch(url, {
        method: editingId ? "PUT" : "POST",
        headers: authHeaders(),
        body: JSON.stringify(form)
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Failed to save evidence.");
      alert(editingId ? "Evidence updated successfully!" : "Evidence added successfully!");
      setForm(emptyForm);
      setEditingId(null);
      setShowForm(false);
      fetchEvidence();
    } catch (error) {
      alert(error.message);
    }
  };

  const handleEdit = (item) => {
    setForm({
      caseNumber: item.caseNumber || "",
      evidenceTag: item.evidenceTag || "",
      evidenceName: item.evidenceName || "",
      evidenceType: item.evidenceType || "Storage Device",
      description: item.description || "",
      collectedBy: item.collectedBy || "",
      collectionDate: item.collectionDate ? new Date(item.collectionDate).toISOString().slice(0, 10) : "",
      storageLocation: item.storageLocation || "",
      status: item.status || "Collected"
    });
    setEditingId(item._id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this evidence?")) return;
    try {
      const response = await fetch(`${EVIDENCE_URL}/${id}`, {
        method: "DELETE",
        headers: authHeaders()
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Failed to delete evidence.");
      alert("Evidence deleted successfully!");
      fetchEvidence();
    } catch (error) {
      alert(error.message);
    }
  };

  const filteredEvidence = evidence.filter((item) =>
    [item.caseNumber, item.evidenceTag, item.evidenceName, item.collectedBy]
      .some((value) => value?.toLowerCase().includes(search.toLowerCase()))
  );

  if (authLoading) {
    return <main className="auth-loading"><div className="loading-mark">DE</div><p>Securing your workspace...</p></main>;
  }

  if (!token || !admin) return <LoginScreen onLogin={handleLogin} />;

  return (
    <div className="app">
      <aside className="sidebar">
        <h2>DEMS</h2>
        <p className="sidebar-subtitle">Digital Evidence System</p>
        <nav>
          <a className="active">▦ Dashboard</a>
          <a>▤ Evidence Records</a>
        </nav>
        <div className="sidebar-footer">Digital Forensics Project<br />Activity 1.1</div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <h2>Digital Evidence Management</h2>
            <p>Manage and monitor digital evidence records.</p>
          </div>
          <div className="topbar-actions">
            <span className="system-status">● System Online</span>
            <div className="admin-chip"><span className="admin-avatar">A</span><span>{admin.username}</span></div>
            <button className="logout-button" onClick={logout}>Log out</button>
          </div>
        </header>

        <section className="dashboard">
          <div className="stat-card"><span>Total Evidence</span><h1>{evidence.length}</h1></div>
          <div className="stat-card"><span>Collected</span><h1>{evidence.filter(e => e.status === "Collected").length}</h1></div>
          <div className="stat-card"><span>Under Examination</span><h1>{evidence.filter(e => e.status === "Under Examination").length}</h1></div>
          <div className="stat-card"><span>Archived</span><h1>{evidence.filter(e => e.status === "Archived").length}</h1></div>
        </section>

        <section className="evidence-section">
          <div className="section-header">
            <div><h2>Evidence Records</h2><p>View, add, update, and manage collected evidence.</p></div>
            <button className="add-button" onClick={() => {
              setForm(emptyForm); setEditingId(null); setShowForm(!showForm);
            }}>+ Add Evidence</button>
          </div>

          {showForm && (
            <form className="evidence-form" onSubmit={handleSubmit}>
              <h3>{editingId ? "Edit Evidence" : "Add New Evidence"}</h3>
              <div className="form-grid">
                {[
                  ["caseNumber", "Case Number"],
                  ["evidenceTag", "Evidence Tag"],
                  ["evidenceName", "Evidence Name"],
                  ["collectedBy", "Collected By"],
                  ["storageLocation", "Storage Location"]
                ].map(([name, label]) => (
                  <input key={name} name={name} placeholder={label} value={form[name]} onChange={handleChange} required />
                ))}
                <select name="evidenceType" value={form.evidenceType} onChange={handleChange}>
                  <option>Storage Device</option><option>Mobile Device</option><option>Computer</option>
                  <option>Digital File</option><option>Network Evidence</option><option>Other</option>
                </select>
                <input type="date" name="collectionDate" value={form.collectionDate} onChange={handleChange} required />
                <select name="status" value={form.status} onChange={handleChange}>
                  <option>Collected</option><option>Under Examination</option><option>Analyzed</option><option>Archived</option>
                </select>
                <textarea name="description" placeholder="Evidence Description" value={form.description} onChange={handleChange} required />
              </div>
              <div className="form-actions">
                <button type="submit" className="add-button">{editingId ? "Update Evidence" : "Save Evidence"}</button>
                <button type="button" className="cancel-button" onClick={() => {
                  setShowForm(false); setEditingId(null); setForm(emptyForm);
                }}>Cancel</button>
              </div>
            </form>
          )}

          <input className="search-input" placeholder="Search by case number, evidence name, tag, or investigator..." value={search} onChange={(event) => setSearch(event.target.value)} />

          {loading ? <p>Loading evidence records...</p> : (
            <div className="table-container">
              <table>
                <thead><tr><th>Case Number</th><th>Evidence Tag</th><th>Evidence Name</th><th>Collected By</th><th>Status</th><th>Actions</th></tr></thead>
                <tbody>
                  {filteredEvidence.map((item) => (
                    <tr key={item._id}>
                      <td>{item.caseNumber}</td><td>{item.evidenceTag}</td><td>{item.evidenceName}</td><td>{item.collectedBy}</td>
                      <td><span className={`status status-${(item.status || "collected").toLowerCase().replaceAll(" ", "-")}`}>{item.status}</span></td>
                      <td><button className="edit-button" onClick={() => handleEdit(item)}>Edit</button><button className="delete-button" onClick={() => handleDelete(item._id)}>Delete</button></td>
                    </tr>
                  ))}
                  {filteredEvidence.length === 0 && <tr><td colSpan="6">No evidence records found.</td></tr>}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default App;
