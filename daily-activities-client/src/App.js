import React, { useState, useEffect } from "react";
import axios from "axios";

const API_URL = "http://localhost:5096/api";

function App() {
  const [token, setToken] = useState(localStorage.getItem("token") || "");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [activities, setActivities] = useState([]);
  const [newActivity, setNewActivity] = useState({
    date: new Date().toISOString().slice(0, 10),
    getUpTime: "",
    sleepTime: "",
    expense: 0,
    badWork: false,
    salat: 0,
    quran: false,
    ramadan: false,
  });
  const [error, setError] = useState("");

  useEffect(() => {
    if (token) {
      axios.defaults.headers.common["Authorization"] = `Bearer ${token}`;
      fetchActivities();
    } else {
      delete axios.defaults.headers.common["Authorization"];
    }
  }, [token]);

  const fetchActivities = async () => {
    try {
      const res = await axios.get(`${API_URL}/DailyActivities`);
      setActivities(res.data);
    } catch {
      setError("Failed to fetch activities");
    }
  };

// Login
const login = async () => {
  setError("");

  // Validation
  if (!email || !password) {
    setError("Email and password are required.");
    return;
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    setError("Invalid email format.");
    return;
  }

  try {
    const res = await axios.post(`${API_URL}/Auth/login`, { email, password });
    setToken(res.data.token);
    localStorage.setItem("token", res.data.token);
  } catch (err) {
    const errMsg = typeof err.response?.data === "string"
      ? err.response.data
      : JSON.stringify(err.response?.data);
    setError(errMsg || "Login failed");
  }
};


// Register
const register = async () => {
  setError("");

  // Validation
  if (!email || !password) {
    setError("Email and password are required.");
    return;
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    setError("Invalid email format.");
    return;
  }

  if (password.length < 6) {
    setError("Password must be at least 6 characters.");
    return;
  }

  try {
    await axios.post(`${API_URL}/Auth/register`, { email, password });
    alert("Registered! Please login.");
  } catch (err) {
    if (err.response?.status === 400 && err.response?.data?.errors) {
      const errorsObj = err.response.data.errors;
      const messages = Object.values(errorsObj).flat().join(", ");
      setError(messages);
    } else if (typeof err.response?.data === "string") {
      setError(err.response.data);
    } else {
      setError("User Already Exists");
    }
  }
};
  const logout = () => {
    setToken("");
    localStorage.removeItem("token");
    setActivities([]);
  };

  const createActivity = async () => {
    try {
      const payload = {
        date: newActivity.date,
        getUpTime: newActivity.getUpTime ? newActivity.getUpTime + ":00" : null,
        sleepTime: newActivity.sleepTime ? newActivity.sleepTime + ":00" : null,
        expense: parseFloat(newActivity.expense),
        badWork: newActivity.badWork,
        salat: parseInt(newActivity.salat),
        quran: newActivity.quran,
        ramadan: newActivity.ramadan,
      };
      await axios.post(`${API_URL}/DailyActivities`, payload);
      fetchActivities();
      setNewActivity({
        date: new Date().toISOString().slice(0, 10),
        getUpTime: "",
        sleepTime: "",
        expense: 0,
        badWork: false,
        salat: 0,
        quran: false,
        ramadan: false,
      });
    } catch {
      setError("Failed to create activity");
    }
  };

  if (!token) {
    return (
      <div className="container mt-5" style={{ maxWidth: 400 }}>
        <h2 className="mb-4">Login or Register</h2>
        {error && <div className="alert alert-danger">{error}</div>}
        <div className="mb-3">
          <input
            placeholder="Email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            type="email"
            className="form-control"
            required
          />
        </div>
        <div className="mb-3">
          <input
            placeholder="Password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            type="password"
            className="form-control"
            required
          />
        </div>
        <div>
          <button onClick={login} className="btn btn-primary me-2">Login</button>
          <button onClick={register} className="btn btn-secondary">Register</button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mt-5">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>Daily Activities</h2>
        <button onClick={logout} className="btn btn-danger">Logout</button>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      <div className="row">
        {/* Form column - smaller width */}
        <div className="col-md-4">
          <h4>Add New Activity</h4>
          <form
            onSubmit={e => {
              e.preventDefault();
              createActivity();
            }}
          >
            <div className="mb-3">
              <label className="form-label">Date</label>
              <input
                type="date"
                value={newActivity.date}
                onChange={e => setNewActivity({ ...newActivity, date: e.target.value })}
                className="form-control"
              />
            </div>

            <div className="mb-3">
              <label className="form-label">Get Up Time</label>
              <input
                type="time"
                value={newActivity.getUpTime}
                onChange={e => setNewActivity({ ...newActivity, getUpTime: e.target.value })}
                className="form-control"
              />
            </div>

            <div className="mb-3">
              <label className="form-label">Sleep Time</label>
              <input
                type="time"
                value={newActivity.sleepTime}
                onChange={e => setNewActivity({ ...newActivity, sleepTime: e.target.value })}
                className="form-control"
              />
            </div>

            <div className="mb-3">
              <label className="form-label">Expense</label>
              <input
                type="number"
                value={newActivity.expense}
                onChange={e => setNewActivity({ ...newActivity, expense: e.target.value })}
                className="form-control"
                min="0"
                step="0.01"
              />
            </div>

            <div className="form-check mb-3">
              <input
                type="checkbox"
                checked={newActivity.badWork}
                onChange={e => setNewActivity({ ...newActivity, badWork: e.target.checked })}
                className="form-check-input"
                id="badWorkCheck"
              />
              <label className="form-check-label" htmlFor="badWorkCheck">
                Did any kind of Bad Work?
              </label>
            </div>

            <div className="mb-3">
              <label className="form-label">Salat (number)</label>
              <input
                type="number"
                value={newActivity.salat}
                onChange={e => setNewActivity({ ...newActivity, salat: e.target.value })}
                className="form-control"
                min="0"
              />
            </div>

            <div className="form-check mb-3">
              <input
                type="checkbox"
                checked={newActivity.quran}
                onChange={e => setNewActivity({ ...newActivity, quran: e.target.checked })}
                className="form-check-input"
                id="quranCheck"
              />
              <label className="form-check-label" htmlFor="quranCheck">
                Quran
              </label>
            </div>

            <div className="form-check mb-3">
              <input
                type="checkbox"
                checked={newActivity.ramadan}
                onChange={e => setNewActivity({ ...newActivity, ramadan: e.target.checked })}
                className="form-check-input"
                id="ramadanCheck"
              />
              <label className="form-check-label" htmlFor="ramadanCheck">
                Ramadan
              </label>
            </div>

            <button type="submit" className="btn btn-success w-100">Add Activity</button>
          </form>
        </div>

        {/* Table column - larger width */}
        <div className="col-md-8">
          <h4>Your Activities</h4>
          <div className="table-responsive">
            <table className="table table-bordered table-striped table-hover align-middle">
              <thead className="table-light">
                <tr>
                  <th>Date</th>
                  <th>Get Up Time</th>
                  <th>Sleep Time</th>
                  <th>Expense</th>
                  <th>Bad Work</th>
                  <th>Salat</th>
                  <th>Quran</th>
                  <th>Ramadan</th>
                </tr>
              </thead>
              <tbody>
                {activities.map(a => (
                  <tr key={a.id}>
                    <td>{new Date(a.date).toLocaleDateString()}</td>
                    <td>{a.getUpTime ?? "-"}</td>
                    <td>{a.sleepTime ?? "-"}</td>
                    <td>{a.expense}</td>
                    <td>{a.badWork ? "Yes" : "No"}</td>
                    <td>{a.salat}</td>
                    <td>{a.quran ? "Yes" : "No"}</td>
                    <td>{a.ramadan ? "Yes" : "No"}</td>
                  </tr>
                ))}
                {activities.length === 0 && (
                  <tr>
                    <td colSpan={8} className="text-center text-muted">No activities found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
