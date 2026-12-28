
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { loginUser, saveAuthData } from "../services/authService";

function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (event) => {
    event.preventDefault();

    setError("");

    if (!email.trim() || !password) {
      setError("Email and password are required.");
      return;
    }

    try {
      setLoading(true);

      const response = await loginUser({
        email: email.trim(),
        password: password,
      });

      saveAuthData(response);

      navigate("/", { replace: true });
    } catch (err) {
      console.error("Login Error:", err);

      setError(
        err.response?.data?.message ||
          "Login failed. Please check your credentials."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="dashboard">
      <div className="dashboard-heading">
        <h1>Login</h1>
        <p>Sign in to your Mobile Shop Management account.</p>
      </div>

      <div className="dashboard-panel" style={{ maxWidth: "450px" }}>
        <form onSubmit={handleLogin}>
          <div style={{ marginBottom: "18px" }}>
            <label htmlFor="email">Email Address</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="Enter your email"
              required
              style={{ width: "100%", padding: "12px", marginTop: "8px" }}
            />
          </div>

          <div style={{ marginBottom: "18px" }}>
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Enter your password"
              required
              style={{ width: "100%", padding: "12px", marginTop: "8px" }}
            />
          </div>

          {error && (
            <p role="alert" style={{ color: "red", marginBottom: "15px" }}>
              {error}
            </p>
          )}

          <button type="submit" disabled={loading}>
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default Login;
