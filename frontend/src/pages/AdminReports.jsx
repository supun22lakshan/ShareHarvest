import { useCallback, useEffect, useState } from "react";
import api, { getApiError } from "../services/api";

export default function AdminReports() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadReports = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const { data } = await api.get("/reports/admin");
      setReports(data.data || []);
    } catch (err) {
      setError(getApiError(err, "Unable to load reports."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadReports(); }, [loadReports]);

  const review = async (reportId, decision) => {
    const labels = {
      CONFIRM_BAN: "permanently ban this provider",
      RESTORE: "restore this provider account",
      DISMISS: "dismiss this report and restore the provider if suspended",
    };
    if (!window.confirm(`Are you sure you want to ${labels[decision]}?`)) return;
    setBusyId(reportId); setError(""); setNotice("");
    try {
      const { data } = await api.patch(`/reports/admin/${reportId}`, { decision });
      setNotice(data.message);
      await loadReports();
    } catch (err) {
      setError(getApiError(err, "Unable to complete moderation action."));
    } finally {
      setBusyId("");
    }
  };

  return <div className="page">
    <section className="page-header green-header compact"><div className="container"><span className="eyebrow light">ShareHarvest administration</span><h1>Provider report review</h1><p>Review user-submitted concerns and make a documented moderation decision.</p><div className="admin-header-visual"><img src="https://images.unsplash.com/photo-1593113598332-cd288d649433?auto=format&fit=crop&w=1000&q=85" alt="Food donation boxes being prepared for community distribution" /><span>Review with care. Protect the community.</span></div></div></section>
    <section className="container admin-review-content">
      <div className="admin-review-heading"><div><h2>Open reports</h2><p>Three distinct reports can temporarily suspend a provider while an administrator reviews the evidence.</p></div><button className="button button-secondary" onClick={loadReports} disabled={loading}>Refresh</button></div>
      {notice && <div className="message success-message" role="status">{notice}</div>}
      {error && <div className="message error-message" role="alert">{error}</div>}
      {loading ? <div className="loading-state"><span className="spinner" /><p>Loading reports...</p></div> :
        reports.length === 0 ? <div className="empty-state"><div className="empty-icon">✓</div><h2>No open reports</h2><p>There are no provider reports waiting for review.</p></div> :
        <div className="admin-report-list">{reports.map((report) => <article className="admin-report-card" key={report._id}>
          <div className="admin-report-top"><div><span className="eyebrow">Report {report.reason.replaceAll("_", " ").toLowerCase()}</span><h3>{report.providerId?.name || "Unknown provider"}</h3><p>{report.providerId?.email || "Provider account unavailable"}</p></div><span className={`admin-account-status ${report.providerId?.accountStatus?.toLowerCase() || "unknown"}`}>{report.providerId?.accountStatus || "UNKNOWN"}</span></div>
          <div className="admin-report-meta"><span><strong>Reported by:</strong> {report.reporterId?.name || "Unknown user"}</span><span><strong>Listing:</strong> {report.donationId?.foodName || "Unavailable"}</span><span><strong>Submitted:</strong> {new Date(report.createdAt).toLocaleString()}</span></div>
          {report.details && <p className="admin-report-details">{report.details}</p>}
          <div className="admin-report-actions">
            <button className="button button-danger" disabled={busyId === report._id} onClick={() => review(report._id, "CONFIRM_BAN")}>Confirm ban</button>
            <button className="button button-primary" disabled={busyId === report._id} onClick={() => review(report._id, "RESTORE")}>Restore account</button>
            <button className="button button-secondary" disabled={busyId === report._id} onClick={() => review(report._id, "DISMISS")}>Dismiss report</button>
          </div>
          {busyId === report._id && <small>Saving moderation decision...</small>}
        </article>)}</div>}
    </section>
  </div>;
}
