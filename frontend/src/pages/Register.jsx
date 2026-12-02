import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getApiError } from "../services/api";
import AuthLayout from "../components/AuthLayout";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const requestedRole = ["PROVIDER", "RECIPIENT"].includes(location.state?.role) ? location.state.role : "RECIPIENT";
  const [values, setValues] = useState({ name: "", email: "", password: "", role: requestedRole });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const change = (event) => setValues((current) => ({ ...current, [event.target.name]: event.target.value }));
  const submit = async (event) => {
    event.preventDefault(); setBusy(true); setError("");
    try {
      const user = await register(values);
      navigate(user.role === "PROVIDER" ? "/donate" : "/donations", { replace: true });
    } catch (err) { setError(getApiError(err, "Unable to create your account. Please try again.")); }
    finally { setBusy(false); }
  };
  return <AuthLayout><span className="eyebrow">Join the community</span><h1>Create your account</h1><p>Choose how you want to use ShareHarvest.</p>
    {error && <div className="message error-message" role="alert">{error}</div>}
    <form onSubmit={submit} className="auth-form">
      <label>Full name<input name="name" autoComplete="name" value={values.name} onChange={change} required maxLength={80} /></label>
      <label>Email address<input name="email" type="email" autoComplete="email" value={values.email} onChange={change} required maxLength={254} /></label>
      <label>Password<input name="password" type="password" autoComplete="new-password" value={values.password} onChange={change} required minLength={10} maxLength={128} /><small>Use at least 10 characters.</small></label>
      <fieldset className="role-options"><legend>I want to join as</legend>
        <label><input type="radio" name="role" value="PROVIDER" checked={values.role === "PROVIDER"} onChange={change} /> <span><strong>Food Provider</strong><small>Share surplus food with the community.</small></span></label>
        <label><input type="radio" name="role" value="RECIPIENT" checked={values.role === "RECIPIENT"} onChange={change} /> <span><strong>Recipient</strong><small>Find and reserve available food.</small></span></label>
      </fieldset>
      <button className="button button-primary button-block button-large" disabled={busy}>{busy ? "Creating account..." : "Create Account"}</button>
    </form><p className="auth-switch">Already have an account? <Link to="/login">Log in</Link></p>
  </AuthLayout>;
}
