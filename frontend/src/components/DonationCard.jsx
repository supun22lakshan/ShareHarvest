import { Link } from "react-router-dom";
import StatusBadge from "./StatusBadge";
import { formatDate, isExpired } from "../utils/helpers";
import { getFoodDonationPhoto } from "../utils/foodPhotos";

export default function DonationCard({ donation }) {
  const expired = isExpired(donation);
  return (
    <article className={`donation-card ${donation.status.toLowerCase()}`}>
      <div className="donation-card-photo">
        <img src={getFoodDonationPhoto(donation.category)} alt={`${donation.category} food donation`} loading="lazy" />
        <StatusBadge status={donation.status} expired={expired} />
      </div>
      <div className="card-copy">
        <span className="eyebrow">{donation.category}</span>
        <h2>{donation.foodName}</h2>
        <p className="provider-name">{donation.providerName}</p>
        <p className="description-clamp">{donation.description}</p>
      </div>
      <div className="donation-meta">
        <span><b aria-hidden="true">◫</b> {donation.quantity} {donation.quantityUnit}</span>
        <span><b aria-hidden="true">⌖</b> {donation.location}</span>
        <span className="meta-wide"><b aria-hidden="true">◷</b> Pickup until {formatDate(donation.availableUntil)}</span>
        <span className="meta-wide"><b aria-hidden="true">⌛</b> Expires {formatDate(donation.expiresAt || donation.availableUntil)}</span>
      </div>
      <Link className="button button-card" to={`/donations/${donation._id}`}>View Details <span aria-hidden="true">→</span></Link>
    </article>
  );
}
