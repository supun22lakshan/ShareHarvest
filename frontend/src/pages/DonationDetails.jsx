import { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import ConfirmDialog from "../components/ConfirmDialog";
import LoadingSpinner from "../components/LoadingSpinner";
import StatusBadge from "../components/StatusBadge";
import { createProviderReport, getApiError, getDonationById, updateDonationStatus } from "../services/api";
import { formatDate, getCategoryIcon, isExpired } from "../utils/helpers";
import { getFoodDonationPhoto } from "../utils/foodPhotos";

export default function DonationDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const location = useLocation();
  const [donation, setDonation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [message, setMessage] = useState(location.state?.message || "");
  const [reportReason, setReportReason] = useState("FRAUD");
  const [reportDetails, setReportDetails] = useState("");
  const [reporting, setReporting] = useState(false);
  const [reportSubmitted, setReportSubmitted] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setDonation(null);
    setError("");
    setMessage(location.state?.message || "");
    setReportSubmitted(false);
    setReportDetails("");
    setReportReason("FRAUD");
    getDonationById(id)
      .then(({ data }) => { if (active) setDonation(data.data); })
      .catch((err) => { if (active) setError(getApiError(err, "Donation not found.")); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [id, location.state]);

  const submitProviderReport = async (event) => {
    event.preventDefault();
    setReporting(true); setError("");
    try {
      const { data } = await createProviderReport({ donationId: id, reason: reportReason, details: reportDetails });
      setMessage(data.message);
      setReportSubmitted(true);
      setReportDetails("");
    } catch (err) { setError(getApiError(err)); }
    finally { setReporting(false); }
  };

  const reserveDonation = async () => {
    setUpdating(true); setError("");
    try {
      const { data } = await updateDonationStatus(id, "RESERVED");
      setDonation(data.data); setMessage(data.message); setDialogOpen(false);
    } catch (err) { setError(getApiError(err)); setDialogOpen(false); }
    finally { setUpdating(false); }
  };

  if (loading) return <div className="container page-loading"><LoadingSpinner label="Loading donation details..." /></div>;
  if (!donation) return <div className="container standalone-state"><div className="error-state"><h1>Donation not found.</h1><p>{error}</p><Link className="button button-primary" to="/donations">Browse Donations</Link></div></div>;

  const expired = isExpired(donation);
  return (
    <div className="page details-page">
      <div className="container breadcrumb"><Link to="/donations">Find Food</Link><span>›</span><span>{donation.foodName}</span></div>
      <div className="container details-grid">
        <article className="details-card">
          <div className="details-photo"><img src={getFoodDonationPhoto(donation.category)} alt={`${donation.category} food donation shared with the community`} /></div>
          <div className="details-hero">
            <span className="details-icon" aria-hidden="true">{getCategoryIcon(donation.category)}</span>
            <div><span className="eyebrow">{donation.category}</span><h1>{donation.foodName}</h1><p>Shared by <strong>{donation.providerName}</strong></p></div>
            <StatusBadge status={donation.status} expired={expired} />
          </div>
          {message && <div className="message success-message" role="status">✓ {message}</div>}
          {error && <div className="message error-message" role="alert">{error}</div>}
          <section className="details-section"><h2>About this donation</h2><p className="details-description">{donation.description}</p></section>
          <section className="details-section"><h2>Donation details</h2><div className="detail-list">
            <div><span>◫</span><p><small>Quantity</small><strong>{donation.quantity} {donation.quantityUnit}</strong></p></div>
            <div><span>⌖</span><p><small>Pickup location</small><strong>{donation.location}</strong></p></div>
            <div><span>◷</span><p><small>Pickup available until</small><strong>{formatDate(donation.availableUntil)}</strong></p></div>
            <div><span>⌛</span><p><small>Food expiry</small><strong>{formatDate(donation.expiresAt || donation.availableUntil)}</strong></p></div>
            <div><span>☎</span><p><small>Contact number</small><strong>{donation.contactNumber || "Available after reservation"}</strong></p></div>
            <div><span>▣</span><p><small>Date posted</small><strong>{formatDate(donation.createdAt)}</strong></p></div>
            <div><span>●</span><p><small>Current status</small><strong>{donation.status}</strong></p></div>
          </div></section>
        </article>
        <aside className="reservation-card">
          <div className="reservation-icon" aria-hidden="true">{donation.status === "AVAILABLE" && !expired ? "🤝" : donation.status === "RESERVED" ? "◷" : "✓"}</div>
          {donation.status === "AVAILABLE" && !expired && user?.role === "RECIPIENT" && !donation.providerAccountLinked && <><h2>Provider confirmation required</h2><p>This older listing has not yet been linked to a provider account, so online reservation is temporarily unavailable.</p><Link className="button button-secondary button-block" to="/donations">Find Other Food</Link></>}
          {donation.status === "AVAILABLE" && !expired && user?.role === "RECIPIENT" && donation.providerAccountLinked && <><h2>Ready to collect this food?</h2><p>Reserve the listing so the provider knows someone is planning to collect it.</p><button className="button button-primary button-block button-large" onClick={() => setDialogOpen(true)}>Reserve This Donation</button><small>No payment is required through ShareHarvest.</small></>}
          {donation.status === "AVAILABLE" && !expired && !user && !donation.providerAccountLinked && <><h2>Provider confirmation required</h2><p>This older listing cannot be reserved online until its provider account is linked.</p><Link className="button button-secondary button-block" to="/donations">Browse other food</Link></>}
          {donation.status === "AVAILABLE" && !expired && !user && donation.providerAccountLinked && <><h2>Want to reserve this food?</h2><p>Create a recipient account or log in to reserve this listing.</p><Link className="button button-primary button-block button-large" to="/login" state={{ from: { pathname: location.pathname } }}>Log in to Reserve</Link><small>New here? <Link to="/register">Create an account</Link>.</small></>}
          {donation.status === "AVAILABLE" && !expired && user?.role === "PROVIDER" && <><h2>Available for recipients</h2><p>Only recipient accounts can reserve food listings.</p><Link className="button button-secondary button-block" to="/manage">Manage your donations</Link></>}
          {expired && <><h2>Pickup time has passed.</h2><p>This listing can no longer be reserved. Browse other available donations instead.</p><button className="button button-disabled button-block" disabled>Reservation unavailable</button></>}
          {donation.status === "RESERVED" && <><h2>This donation has already been reserved.</h2><p>Another recipient is arranging to collect this listing.</p><Link className="button button-secondary button-block" to="/donations">Find Other Food</Link></>}
          {donation.status === "COLLECTED" && <><h2>This donation has been collected.</h2><p>The provider has confirmed that pickup is complete.</p><Link className="button button-secondary button-block" to="/donations">Browse Donations</Link></>}
          <div className="safety-note"><strong>Pickup reminder</strong><p>Contact the provider and make appropriate arrangements before travelling.</p></div>
        </aside>
        {user?.role === "RECIPIENT" && donation.providerAccountLinked && !reportSubmitted && <section className="details-card provider-report-card">
          <h2>Report a concern</h2>
          <p>If this listing or provider appears suspicious, send a report for administrator review.</p>
          <form onSubmit={submitProviderReport}>
            <label htmlFor="report-reason">Reason</label>
            <select id="report-reason" value={reportReason} onChange={(event) => setReportReason(event.target.value)}>
              <option value="FRAUD">Suspected fraud</option>
              <option value="MISLEADING_LISTING">Misleading listing</option>
              <option value="UNSAFE_FOOD">Food safety concern</option>
              <option value="NO_SHOW">Provider did not show up</option>
              <option value="HARASSMENT">Harassment or inappropriate conduct</option>
              <option value="OTHER">Other concern</option>
            </select>
            <label htmlFor="report-details">Additional details (optional)</label>
            <textarea id="report-details" rows="4" maxLength="1000" value={reportDetails} onChange={(event) => setReportDetails(event.target.value)} placeholder="Share relevant details to help the review." />
            <button className="button button-secondary" type="submit" disabled={reporting}>{reporting ? "Submitting..." : "Submit report"}</button>
          </form>
        </section>}
      </div>
      <ConfirmDialog open={dialogOpen} title="Reserve this donation?" message={`You are about to reserve ${donation.foodName} from ${donation.providerName}.`} confirmText="Yes, Reserve" busy={updating} onConfirm={reserveDonation} onCancel={() => setDialogOpen(false)} />
    </div>
  );
}
