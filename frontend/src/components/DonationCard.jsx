import { Link } from "react-router-dom";
import StatusBadge from "./StatusBadge";
import { formatDate, isExpired } from "../utils/helpers";

const categoryPhotos = {
  Bakery: "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=900&q=80",
  "Prepared Meals": "https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=900&q=80",
  "Fruits & Vegetables": "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=900&q=80",
  Groceries: "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=900&q=80",
  Beverages: "https://images.unsplash.com/photo-1544145945-f90425340c7e?auto=format&fit=crop&w=900&q=80",
  Other: "https://images.unsplash.com/photo-1490645935967-10de6ba17061?auto=format&fit=crop&w=900&q=80",
};

export default function DonationCard({ donation }) {
  const expired = isExpired(donation);
  return (
    <article className={`donation-card ${donation.status.toLowerCase()}`}>
      <div className="donation-card-photo">
        <img src={categoryPhotos[donation.category] || categoryPhotos.Other} alt={`${donation.category} food donation`} loading="lazy" />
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
