import React from 'react';
import { FaMapMarkerAlt, FaClock, FaPhoneAlt, FaWhatsapp, FaDirections, FaCar, FaShieldAlt } from 'react-icons/fa';

const StoreLocation = () => {
  const mapQuery = encodeURIComponent('Westlands Commercial Centre, Ring Rd Parklands, Nairobi, Kenya');
  const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${mapQuery}`;
  const whatsappUrl = 'https://wa.me/254700000000?text=Hello%20Wallpaper%20Homes%20Kenya,%20I%20would%20like%20directions%20to%20your%20shop';

  return (
    <section className="store-location-section py-5 bg-light" id="store-location">
      <div className="container">
        {/* Section Heading */}
        <div className="text-center mb-5">
          <span className="badge bg-success bg-opacity-10 text-success fw-bold px-3 py-2 rounded-pill small mb-2 text-uppercase letter-spacing-1">
            📍 Physical Showroom
          </span>
          <h2 className="fw-bold section-main-title mb-2 fs-2 text-dark">
            Visit Our Nairobi Showroom
          </h2>
          <p className="text-muted small mx-auto mb-0" style={{ maxWidth: '600px' }}>
            Experience our full collection of textured, floral, and luxury marble wallpapers in person. Feel the embossed vinyl quality and get expert roll calculation advice.
          </p>
        </div>

        <div className="row g-4 align-items-stretch">
          {/* Left Column: Store Details & Actions */}
          <div className="col-12 col-lg-5">
            <div className="card border-0 shadow-sm rounded-4 h-100 p-4 bg-white d-flex flex-column justify-content-between">
              <div>
                <h3 className="fw-bold fs-5 text-dark mb-4 pb-2 border-bottom">
                  Store Details & Directions
                </h3>

                {/* Address */}
                <div className="d-flex align-items-start gap-3 mb-4">
                  <div className="p-3 rounded-circle bg-success bg-opacity-10 text-success fs-5 flex-shrink-0">
                    <FaMapMarkerAlt />
                  </div>
                  <div>
                    <h6 className="fw-bold mb-1 text-dark">Physical Address</h6>
                    <p className="text-muted small mb-1">
                      Westlands Commercial Center, Ring Road Parklands
                    </p>
                    <p className="text-muted small mb-0">
                      Westlands, Nairobi, Kenya
                    </p>
                  </div>
                </div>

                {/* Operating Hours */}
                <div className="d-flex align-items-start gap-3 mb-4">
                  <div className="p-3 rounded-circle bg-warning bg-opacity-10 text-warning fs-5 flex-shrink-0">
                    <FaClock />
                  </div>
                  <div>
                    <h6 className="fw-bold mb-1 text-dark">Opening Hours</h6>
                    <ul className="list-unstyled text-muted small mb-0">
                      <li className="d-flex justify-content-between gap-3 mb-1">
                        <span>Monday – Friday:</span>
                        <strong className="text-dark">8:30 AM – 6:00 PM</strong>
                      </li>
                      <li className="d-flex justify-content-between gap-3 mb-1">
                        <span>Saturday:</span>
                        <strong className="text-dark">9:00 AM – 5:00 PM</strong>
                      </li>
                      <li className="d-flex justify-content-between gap-3">
                        <span>Sunday & Holidays:</span>
                        <strong className="text-dark">By Appointment</strong>
                      </li>
                    </ul>
                  </div>
                </div>

                {/* Contact Information */}
                <div className="d-flex align-items-start gap-3 mb-4">
                  <div className="p-3 rounded-circle bg-primary bg-opacity-10 text-primary fs-5 flex-shrink-0">
                    <FaPhoneAlt />
                  </div>
                  <div>
                    <h6 className="fw-bold mb-1 text-dark">Call or Inquire</h6>
                    <p className="text-muted small mb-1">
                      Phone: <a href="tel:+254700000000" className="text-decoration-none fw-semibold text-dark">+254 700 000 000</a>
                    </p>
                    <p className="text-muted small mb-0">
                      Direct Showroom Pickups & Countrywide Courier Dispatch
                    </p>
                  </div>
                </div>

                {/* Perks pills */}
                <div className="d-flex flex-wrap gap-2 mb-4 pt-2">
                  <span className="badge bg-light text-dark border px-3 py-2 rounded-pill small d-flex align-items-center gap-1">
                    <FaCar className="text-muted" /> Free Customer Parking
                  </span>
                  <span className="badge bg-light text-dark border px-3 py-2 rounded-pill small d-flex align-items-center gap-1">
                    <FaShieldAlt className="text-success" /> Physical Roll Inspection
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="d-flex flex-column flex-sm-row gap-2 pt-3 border-top">
                <a
                  href={googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-success rounded-pill fw-semibold py-2 px-3 flex-grow-1 d-flex align-items-center justify-content-center gap-2"
                  style={{ backgroundColor: '#003d29', borderColor: '#003d29' }}
                >
                  <FaDirections />
                  <span>Get Directions</span>
                </a>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-outline-success rounded-pill fw-semibold py-2 px-3 flex-grow-1 d-flex align-items-center justify-content-center gap-2"
                >
                  <FaWhatsapp />
                  <span>Chat on WhatsApp</span>
                </a>
              </div>
            </div>
          </div>

          {/* Right Column: Google Maps Interactive Embed */}
          <div className="col-12 col-lg-7">
            <div className="card border-0 shadow-sm rounded-4 overflow-hidden h-100 position-relative" style={{ minHeight: '440px' }}>
              <iframe
                title="Wallpaper Homes Kenya Location"
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3988.824874288072!2d36.8043658!3d-1.2644265!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x182f173f462a6bbf%3A0x2f90547900b95c34!2sWestlands%20Commercial%20Centre%2C%20Ring%20Rd%20Parklands%2C%20Nairobi!5e0!3m2!1sen!2ske!4v1700000000000!5m2!1sen!2ske"
                width="100%"
                height="100%"
                style={{ border: 0, minHeight: '440px', display: 'block' }}
                allowFullScreen=""
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />

              {/* Floating Overlay Badge on Map */}
              <div
                className="position-absolute bottom-0 start-0 m-3 p-3 bg-white bg-opacity-95 rounded-4 shadow-sm border d-none d-md-flex align-items-center gap-3"
                style={{ maxWidth: '340px', backdropFilter: 'blur(8px)' }}
              >
                <div className="p-2 rounded-circle text-white d-flex align-items-center justify-content-center" style={{ backgroundColor: '#003d29', width: '38px', height: '38px' }}>
                  🏠
                </div>
                <div>
                  <h6 className="fw-bold mb-0 text-dark small">Wallpaper Homes Kenya</h6>
                  <p className="text-muted small mb-0" style={{ fontSize: '0.8rem' }}>
                    Westlands Commercial Center, Nairobi
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default StoreLocation;
