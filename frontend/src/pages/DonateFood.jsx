import { useState } from "react";
import { useNavigate } from "react-router-dom";
import DonationForm from "../components/DonationForm";
import { createDonation, getApiError } from "../services/api";
import { initialFormValues } from "../utils/helpers";
import { useAuth } from "../context/AuthContext";

export default function DonateFood() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const submit = async (values) => {
    setSubmitting(true); setError("");
    try {
      const { data } = await createDonation(values);
      navigate(`/donations/${data.data._id}`, { state: { message: "Donation published successfully." } });
    } catch (err) { setError(getApiError(err, "Failed to publish donation.")); }
    finally { setSubmitting(false); }
  };

  return (
    <div className="page form-page">
      <section className="page-header warm-header"><div className="container"><span className="eyebrow">For food providers</span><h1>Share Surplus Food</h1><p>List available surplus food so it can be discovered and reserved.</p></div></section>
      <div className="container form-layout"><div className="form-intro"><div className="form-intro-photo"><img src="https://images.unsplash.com/photo-1593113646773-028c64a8f1b8?auto=format&fit=crop&w=900&q=85" alt="Volunteers preparing donated food boxes for community sharing" /><span>Make surplus food useful</span></div><span className="form-intro-icon">↗</span><h2>Create a donation listing</h2><p>Provide clear details so recipients can quickly understand what is available and where to collect it.</p><div className="form-benefits"><span>✓ Takes only a few minutes</span><span>✓ Visible to local recipients</span><span>✓ Manage it after publishing</span></div></div><DonationForm initialValues={{ ...initialFormValues, providerName: user?.name || "" }} submitText="Publish Donation" submitting={submitting} serverError={error} onSubmit={submit} /></div>
    </div>
  );
}
