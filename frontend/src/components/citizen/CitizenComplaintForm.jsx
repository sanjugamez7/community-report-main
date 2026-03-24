const DEPARTMENTS = [
  "Waste Management / Sanitation",
  "Road Maintenance",
  "KSEB",
  "Water Supply",
  "Public Health",
  "Public Property Maintenance",
];

const WARDS = [
  { value: "THIRUVADI", label: "Ward 1 - THIRUVADI" },
  { value: "KANAKKANNUR", label: "Ward 2 - KANAKKANNUR" },
  { value: "MANAPPADAM", label: "Ward 3 - MANAPPADAM" },
  { value: "ALINCHUVADU", label: "Ward 4 - ALINCHUVADU" },
  { value: "CHANDHAPURA", label: "Ward 5 - CHANDHAPURA" },
  { value: "THERUVU", label: "Ward 6 - THERUVU" },
  { value: "THACHANADI", label: "Ward 7 - THACHANADI" },
  { value: "ANJUMURI", label: "Ward 8 - ANJUMURI" },
  { value: "GRAMAM", label: "Ward 9 - GRAMAM" },
  { value: "APPAKKAD", label: "Ward 10 - APPAKKAD" },
  { value: "KEEZHA", label: "Ward 11 - KEEZHA" },
  { value: "VALAMKODE", label: "Ward 12 - VALAMKODE" },
  { value: "KOTTARASSERY", label: "Ward 13 - KOTTARASSERY" },
  { value: "THEKKEPOTTA", label: "Ward 14 - THEKKEPOTTA" },
  { value: "PATTOLA", label: "Ward 15 - PATTOLA" },
  { value: "AYYAPPANKUNNU", label: "Ward 16 - AYYAPPANKUNNU" },
  { value: "Ward 17 - KARAPOTTA", label: "Ward 17 - KARAPOTTA" },
  { value: "Ward 18 - MAATTUVAZHI", label: "Ward 18 - MAATTUVAZHI" },
  { value: "Ward 19 - POORATHARA", label: "Ward 19 - POORATHARA" },
];

function CitizenComplaintForm({
  errors,
  formData,
  imageName,
  imagePreview,
  loading,
  onImageChange,
  onInputChange,
  onSubmit,
}) {
  return (
    <div className="cd-card">
      <form onSubmit={onSubmit} className="cd-form">
        <div className="cd-form-row">
          <div className="cd-form-group">
            <label className="cd-label">Complaint Title</label>
            <input
              type="text"
              name="title"
              placeholder="Brief title of the complaint"
              value={formData.title}
              onChange={onInputChange}
              className={`cd-input ${errors.title ? "cd-input-error" : ""}`}
            />
            {errors.title && <span className="cd-field-error">{errors.title}</span>}
          </div>

          <div className="cd-form-group">
            <label className="cd-label">Department</label>
            <select
              name="department"
              value={formData.department}
              onChange={onInputChange}
              className={`cd-input cd-select ${errors.department ? "cd-input-error" : ""}`}
            >
              <option value="">Select Department</option>
              {DEPARTMENTS.map((department) => (
                <option key={department} value={department}>
                  {department}
                </option>
              ))}
            </select>
            {errors.department && <span className="cd-field-error">{errors.department}</span>}
          </div>
        </div>

        <div className="cd-section-label">📍 Location Details</div>

        <div className="cd-form-row cd-form-row-3">
          <div className="cd-form-group">
            <label className="cd-label">Panchayath</label>
            <select
              name="panchayath"
              value={formData.panchayath}
              onChange={onInputChange}
              disabled
              className="cd-input cd-select cd-disabled"
            >
              <option value="Puthucode">Puthucode</option>
            </select>
          </div>

          <div className="cd-form-group">
            <label className="cd-label">Ward</label>
            <select
              name="wardNumber"
              value={formData.wardNumber}
              onChange={onInputChange}
              className={`cd-input cd-select ${errors.wardNumber ? "cd-input-error" : ""}`}
            >
              <option value="">Select Ward</option>
              {WARDS.map((ward) => (
                <option key={ward.value} value={ward.value}>
                  {ward.label}
                </option>
              ))}
            </select>
            {errors.wardNumber && <span className="cd-field-error">{errors.wardNumber}</span>}
          </div>

          <div className="cd-form-group">
            <label className="cd-label">Street / Area Name</label>
            <input
              type="text"
              name="streetArea"
              placeholder="Enter street or area name"
              value={formData.streetArea}
              onChange={onInputChange}
              className={`cd-input ${errors.streetArea ? "cd-input-error" : ""}`}
            />
            {errors.streetArea && <span className="cd-field-error">{errors.streetArea}</span>}
          </div>
        </div>

        <div className="cd-form-group">
          <label className="cd-label">Landmark</label>
          <input
            type="text"
            name="landmark"
            placeholder="Enter a nearby landmark"
            value={formData.landmark}
            onChange={onInputChange}
            className={`cd-input ${errors.landmark ? "cd-input-error" : ""}`}
          />
          {errors.landmark && <span className="cd-field-error">{errors.landmark}</span>}
        </div>

        <div className="cd-form-group">
          <label className="cd-label">Description</label>
          <textarea
            name="description"
            placeholder="Describe the issue in detail..."
            rows="4"
            value={formData.description}
            onChange={onInputChange}
            className={`cd-input cd-textarea ${errors.description ? "cd-input-error" : ""}`}
          />
          {errors.description && <span className="cd-field-error">{errors.description}</span>}
        </div>

        <div className="cd-form-group">
          <label className="cd-label">Photo Evidence</label>
          <label className="cd-file-label">
            <input type="file" accept="image/*" onChange={onImageChange} className="cd-file-hidden" />
            <span className="cd-file-btn">📎 Choose Image</span>
            <span className="cd-file-name">{imageName || "No file chosen"}</span>
          </label>
          {errors.image && <span className="cd-field-error">{errors.image}</span>}
          {imagePreview && (
            <div className="cd-image-preview">
              <img src={imagePreview} alt="Preview" />
            </div>
          )}
        </div>

        <div className="cd-form-footer">
          <button type="submit" className="cd-submit-btn" disabled={loading}>
            {loading
              ? <><span className="cd-spinner" /> Submitting...</>
              : "Submit Complaint"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default CitizenComplaintForm;
