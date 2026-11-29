import { Link } from "react-router-dom";

export default function AuthLayout({ children }) {
  return (
    <section className="auth-page">
      <div className="auth-layout">
        <aside className="auth-aside">
          <Link className="auth-brand" to="/" aria-label="ShareHarvest home">
            <span className="auth-brand-mark">S</span>
            <span>Share<strong>Harvest</strong></span>
          </Link>
          <div className="auth-aside-content">
            <span className="auth-aside-kicker">A community-powered food network</span>
            <h2>Good food deserves a second chance.</h2>
            <p>Connect surplus food with people and organisations who can make use of it.</p>
            <ul>
              <li><span>✓</span> Discover local food listings</li>
              <li><span>✓</span> Coordinate simple pickups</li>
              <li><span>✓</span> Help reduce avoidable food waste</li>
            </ul>
          </div>
          <p className="auth-aside-footer">Share surplus. Reduce waste.</p>
        </aside>
        <div className="auth-card">{children}</div>
      </div>
    </section>
  );
}
