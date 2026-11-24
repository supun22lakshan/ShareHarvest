import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-content">
        <div>
          <Link className="footer-brand" to="/">ShareHarvest</Link>
          <p>Share Surplus. Reduce Waste.</p>
        </div>
        <p>© {new Date().getFullYear()} ShareHarvest · Surplus Food Sharing Platform</p>
      </div>
    </footer>
  );
}
