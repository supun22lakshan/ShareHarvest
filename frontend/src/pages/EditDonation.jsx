import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import DonationForm from "../components/DonationForm";
import LoadingSpinner from "../components/LoadingSpinner";
import { getApiError, getDonationById, updateDonation } from "../services/api";
import { toDateTimeLocal } from "../utils/helpers";

export default function EditDonation() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [values, setValues] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    setValues(null);
    setError("");
    getDonationById(id)
      .then(({ data }) => {
        if (!active) return;
        const item = data.data;
        setValues({ providerName: item.providerName, foodName: item.foodName, category: item.category, quantity: item.quantity, quantityUnit: item.quantityUnit, location: item.location, contactNumber: item.contactNumber, availableUntil: toDateTimeLocal(item.availableUntil), expiresAt: toDateTimeLocal(item.expiresAt || item.availableUntil), description: item.description });
      })
      .catch((err) => { if (active) setError(getApiError(err, "Donation not found.")); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [id]);

  const submit = async (formValues) => {
    setSubmitting(true); setError("");
    try { await updateDonation(id, formValues); navigate(`/donations/${id}`); }
    catch (err) { setError(getApiError(err, "Failed to update donation.")); }
    finally { setSubmitting(false); }
  };

  if (loading) return <div className="container page-loading"><LoadingSpinner label="Loading donation..." /></div>;
  if (!values) return <div className="container standalone-state"><div className="error-state"><h1>Donation not found.</h1><p>{error}</p><Link className="button button-primary" to="/manage">Back to Manage Donations</Link></div></div>;

  return (
    <div className="page form-page">
      <section className="page-header warm-header"><div className="container"><span className="eyebrow">Manage listing</span><h1>Edit Donation</h1><p>Update the listing details. Status changes use the dedicated actions on the manage page.</p></div></section>
      <div className="container form-layout single-form"><aside className="form-intro edit-form-intro"><div className="form-intro-photo"><img src="https://images.unsplash.com/photo-1628717341663-0007b0ee2597?auto=format&fit=crop&w=900&q=85" alt="Volunteers packing food donations for distribution" /><span>Keep your listing up to date</span></div><span className="form-intro-icon">✎</span><h2>Update your food listing</h2><p>Clear, accurate details help recipients understand what is available and arrange collection on time.</p><div className="form-benefits"><span>✓ Review food details</span><span>✓ Update pickup information</span><span>✓ Save changes securely</span></div></aside><DonationForm initialValues={values} submitText="Save Changes" submitting={submitting} serverError={error} onSubmit={submit} onCancel={() => navigate("/manage")} /></div>
    </div>
  );
}
