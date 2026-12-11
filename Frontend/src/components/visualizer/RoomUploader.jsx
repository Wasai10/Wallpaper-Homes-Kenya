import React, { useRef, useState } from "react";
import {
  FaCloudUploadAlt,
  FaCheckCircle,
  FaExclamationTriangle,
  FaSyncAlt,
  FaTrashAlt,
  FaLock,
  FaLightbulb,
  FaArrowRight,
} from "react-icons/fa";

const ALLOWED_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
const ALLOWED_EXTENSIONS = /\.(jpe?g|png|webp)$/i;
const MAX_FILE_SIZE_BYTES = 15 * 1024 * 1024; // 15 MB

const PHOTO_TIPS = [
  "Show the wall you want to decorate clearly in the frame.",
  "Move or avoid heavy furniture blocking the center of the wall where possible.",
  "Use bright, even natural or indoor lighting so shadows look realistic.",
  "Step back to capture all four corners of the wall.",
  "Avoid extreme side angles — gentle perspective works best.",
];

export default function RoomUploader({
  uploadedPhoto,
  onPhotoSelect,
  onPhotoRemove,
  onContinue,
}) {
  const fileInputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState("");
  const [isValidating, setIsValidating] = useState(false);

  const validateAndLoadFile = (file) => {
    setError("");
    if (!file) return;

    const validMime = ALLOWED_TYPES.includes(file.type?.toLowerCase());
    const validExt = ALLOWED_EXTENSIONS.test(file.name || "");

    if (!validMime && !validExt) {
      setError(
        "Unsupported file format. Please upload a JPG, JPEG, PNG, or WEBP photograph."
      );
      return;
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      setError(
        `This photo is ${(file.size / (1024 * 1024)).toFixed(1)} MB. Please choose an image smaller than 15 MB.`
      );
      return;
    }

    if (file.size < 1024) {
      setError("The selected file appears to be empty or corrupted. Please try another photo.");
      return;
    }

    setIsValidating(true);
    const objectUrl = URL.createObjectURL(file);

    // Verify browser can decode image cleanly before accepting
    const testImg = new Image();
    testImg.onload = () => {
      if (testImg.naturalWidth < 250 || testImg.naturalHeight < 200) {
        URL.revokeObjectURL(objectUrl);
        setIsValidating(false);
        setError(
          "This image resolution is too small for a clear preview. Please use a photo at least 400 × 300 pixels."
        );
        return;
      }

      setIsValidating(false);
      onPhotoSelect({
        url: objectUrl,
        name: file.name,
        sizeBytes: file.size,
        width: testImg.naturalWidth,
        height: testImg.naturalHeight,
      });
    };

    testImg.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      setIsValidating(false);
      setError("Could not read this image file. Please try another JPG, PNG, or WEBP photo.");
    };

    testImg.src = objectUrl;
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) validateAndLoadFile(file);
    // Reset input value so re-selecting the same file still fires onChange
    e.target.value = "";
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    const file = e.dataTransfer?.files?.[0];
    if (file) validateAndLoadFile(file);
  };

  const triggerBrowse = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="vz-uploader">
      <input
        ref={fileInputRef}
        type="file"
        accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
        onChange={handleFileChange}
        className="vz-hidden-input"
        aria-label="Upload room photograph"
      />

      <div className="vz-uploader__grid">
        {/* Left: Dropzone or Uploaded Image Preview */}
        <div className="vz-uploader__main">
          {!uploadedPhoto ? (
            <div
              className={`vz-dropzone ${isDragging ? "is-dragging" : ""}`}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={triggerBrowse}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  triggerBrowse();
                }
              }}
            >
              <div className="vz-dropzone__icon">
                <FaCloudUploadAlt />
              </div>
              <h3>
                {isValidating
                  ? "Preparing your room photo..."
                  : "Drag & drop your room photo here"}
              </h3>
              <p>or click below to choose a photograph from your phone or computer</p>

              <button
                type="button"
                className="vz-btn vz-btn--gold"
                onClick={(e) => {
                  e.stopPropagation();
                  triggerBrowse();
                }}
                disabled={isValidating}
              >
                Choose Room Photo
              </button>

              <span className="vz-dropzone__formats">
                Accepted formats: JPG, JPEG, PNG, WEBP • Up to 15 MB
              </span>
            </div>
          ) : (
            <div className="vz-upload-preview">
              <div className="vz-upload-preview__frame">
                <img src={uploadedPhoto.url} alt="Uploaded room preview" />
                <span className="vz-upload-preview__badge">
                  <FaCheckCircle /> Photo Ready
                </span>
              </div>

              <div className="vz-upload-preview__meta">
                <div>
                  <strong>{uploadedPhoto.name}</strong>
                  <span>
                    {uploadedPhoto.width} × {uploadedPhoto.height} px •{" "}
                    {(uploadedPhoto.sizeBytes / (1024 * 1024)).toFixed(2)} MB
                  </span>
                </div>

                <div className="vz-upload-preview__actions">
                  <button
                    type="button"
                    className="vz-btn vz-btn--outline-dark vz-btn--sm"
                    onClick={triggerBrowse}
                  >
                    <FaSyncAlt /> Replace
                  </button>
                  <button
                    type="button"
                    className="vz-btn vz-btn--danger-ghost vz-btn--sm"
                    onClick={() => {
                      setError("");
                      onPhotoRemove();
                    }}
                  >
                    <FaTrashAlt /> Remove
                  </button>
                </div>
              </div>

              <button
                type="button"
                className="vz-btn vz-btn--gold vz-btn--lg vz-btn--full"
                onClick={onContinue}
              >
                Continue to Wall Selection <FaArrowRight />
              </button>
            </div>
          )}

          {error && (
            <div className="vz-alert vz-alert--error" role="alert">
              <FaExclamationTriangle />
              <span>{error}</span>
            </div>
          )}

          <div className="vz-privacy-note">
            <FaLock />
            <span>
              <strong>100% Private:</strong> Your room photo is processed right inside your
              browser and is never uploaded or stored on external servers.
            </span>
          </div>
        </div>

        {/* Right: Guidelines Card */}
        <aside className="vz-photo-tips">
          <div className="vz-photo-tips__header">
            <FaLightbulb />
            <h4>Tips for a Realistic Preview</h4>
          </div>
          <p className="vz-photo-tips__intro">
            Follow these simple guidelines when taking or choosing your photo:
          </p>
          <ul className="vz-photo-tips__list">
            {PHOTO_TIPS.map((tip, idx) => (
              <li key={idx}>
                <FaCheckCircle />
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </div>
  );
}
