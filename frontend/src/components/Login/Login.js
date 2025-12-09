import { useState } from "react";
import api from "../../api";
import "./Login.css"; // Create this CSS file

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post("/user/login", { email, password });

      if (res.data.success) {
        localStorage.setItem("token", res.data.token);
        alert("Login Successful!");
        window.location.href = "/home"; 
      } else {
        alert(res.data.message);
      }
    } catch (err) {
      alert("Login failed. Try again.");
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <h2>Login</h2>
        <p className="subtitle">Welcome back! Please login to continue.</p>

        <form onSubmit={handleLogin}>
          <label>Email</label>
          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <label>Password</label>
          <input
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <button type="submit" className="login-btn">Login</button>
        </form>

        <p className="register-text">
          Don't have an account? <a href="/">Register</a>
        </p>
      </div>
    </div>
  );
}

export default Login;


