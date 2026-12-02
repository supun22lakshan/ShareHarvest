import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getApiError } from "../services/api";
import AuthLayout from "../components/AuthLayout";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [values, setValues] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const change = (event) => setValues((current) => ({ ...current, [event.target.name]: event.target.value }));
  const submit = async (event) => {
    event.preventDefault(); setBusy(true); setError("");
    try {
      const user = await login(values);
      navigate(location.state?.from?.pathname || (user.role === "ADMIN" ? "/admin/reports" : user.role === "PROVIDER" ? "/manage" : "/donations"), { replace: true });
    } catch (err) { setError(getApiError(err, "Unable to log in. Please try again.")); }
    finally { setBusy(false); }
  };
  return <AuthLayout><span className="eyebrow">Welcome back</span><h1>Log in to ShareHarvest</h1><p>Access your food sharing account.</p>
    {error && <div className="message error-message" role="alert">{error}</div>}
    <form onSubmit={submit} className="auth-form">
      <label>Email address<input name="email" type="email" autoComplete="email" value={values.email} onChange={change} required maxLength={254} /></label>
      <label>Password<input name="password" type="password" autoComplete="current-password" value={values.password} onChange={change} required maxLength={128} /></label>
      <button className="button button-primary button-block button-large" disabled={busy}>{busy ? "Logging in..." : "Log In"}</button>
    </form><p className="auth-switch">New to ShareHarvest? <Link to="/register">Create an account</Link></p>
  </AuthLayout>;
}
