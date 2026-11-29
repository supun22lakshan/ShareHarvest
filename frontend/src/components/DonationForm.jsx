import { useState } from "react";
import { CATEGORIES, QUANTITY_UNITS, toDateTimeLocal, validateDonationForm } from "../utils/helpers";

export default function DonationForm({ initialValues, submitText, submitting, serverError, onSubmit, onCancel }) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});

  const updateValue = (event) => {
    const { name, value } = event.target;
    const nextValue = name === "contactNumber" ? value.replace(/\D/g, "").slice(0, 10) : value;
    setValues((current) => ({ ...current, [name]: nextValue }));
    if (errors[name]) setErrors((current) => ({ ...current, [name]: undefined }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const nextErrors = validateDonationForm(values);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) {
      document.querySelector(`[name="${Object.keys(nextErrors)[0]}"]`)?.focus();
      return;
    }
    onSubmit({
      ...values,
      quantity: Number(values.quantity),
      availableUntil: new Date(values.availableUntil).toISOString(),
      expiresAt: new Date(values.expiresAt).toISOString(),
    });
  };

  const field = (name, label, control) => (
    <div className={`form-group ${errors[name] ? "has-error" : ""}`}>
      <label htmlFor={name}>{label} <span aria-hidden="true">*</span></label>
      {control}
      {errors[name] && <p className="field-error" id={`${name}-error`}>{errors[name]}</p>}
    </div>
  );

  return (
    <form className="donation-form" onSubmit={handleSubmit} noValidate>
      {serverError && <div className="message error-message" role="alert">{serverError}</div>}
      <div className="form-section-heading"><span>1</span><div><h2>Provider details</h2><p>Who is sharing this surplus food?</p></div></div>
      <div className="form-grid">
        {field("providerName", "Provider Account Name", <input id="providerName" name="providerName" value={values.providerName} readOnly aria-readonly="true" />)}
        {field("contactNumber", "Contact Number", <input id="contactNumber" name="contactNumber" type="tel" inputMode="numeric" pattern="07[0-9]{8}" maxLength={10} value={values.contactNumber} onChange={updateValue} placeholder="0712345678" aria-describedby={errors.contactNumber ? "contactNumber-error" : undefined} />)}
      </div>
      <div className="form-section-heading"><span>2</span><div><h2>Food details</h2><p>Tell recipients what is available.</p></div></div>
      <div className="form-grid">
        {field("foodName", "Food Name", <input id="foodName" name="foodName" value={values.foodName} onChange={updateValue} placeholder="e.g. Vegetable Rice Packs" />)}
        {field("category", "Food Category", <select id="category" name="category" value={values.category} onChange={updateValue}><option value="">Select a category</option>{CATEGORIES.map((item) => <option key={item}>{item}</option>)}</select>)}
        {field("quantity", "Quantity", <input id="quantity" name="quantity" type="number" min="1" value={values.quantity} onChange={updateValue} placeholder="e.g. 15" />)}
        {field("quantityUnit", "Quantity Unit", <select id="quantityUnit" name="quantityUnit" value={values.quantityUnit} onChange={updateValue}><option value="">Select a unit</option>{QUANTITY_UNITS.map((item) => <option key={item}>{item}</option>)}</select>)}
      </div>
      <div className="form-section-heading"><span>3</span><div><h2>Pickup details</h2><p>Help recipients plan a timely collection.</p></div></div>
      <div className="form-grid">
        {field("location", "Pickup Location", <input id="location" name="location" value={values.location} onChange={updateValue} placeholder="e.g. Colombo" />)}
        {field("availableUntil", "Available Until", <input id="availableUntil" name="availableUntil" type="datetime-local" min={toDateTimeLocal(new Date())} value={values.availableUntil} onChange={updateValue}/>)}
        {field("expiresAt", "Food Expiry Date", <input id="expiresAt" name="expiresAt" type="datetime-local" min={new Date().toISOString().slice(0, 16)} value={values.expiresAt} onChange={updateValue}/>)}
        <div className="form-group full-width">
          <label htmlFor="description">Description <span aria-hidden="true">*</span></label>
          <textarea id="description" name="description" rows="5" maxLength="300" value={values.description} onChange={updateValue} placeholder="Describe the surplus food and any useful pickup information." />
          <div className="textarea-footer">{errors.description ? <p className="field-error">{errors.description}</p> : <span />}<span>{values.description.length}/300</span></div>
        </div>
      </div>
      <div className="form-note"><span aria-hidden="true">ⓘ</span><p>Enter the actual expiry date for this food. Fresh fruits and vegetables do not all last the same length of time, so do not assume a fixed three-week shelf life. Pickup must finish before expiry.</p></div>
      <div className="form-actions">
        {onCancel && <button className="button button-secondary" type="button" onClick={onCancel} disabled={submitting}>Cancel</button>}
        <button className="button button-primary button-large" type="submit" disabled={submitting}>{submitting ? "Please wait..." : submitText}</button>
      </div>
    </form>
  );
}
