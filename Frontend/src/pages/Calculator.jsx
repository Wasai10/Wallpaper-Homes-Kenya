import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import Navbar from '../components/layout/Navbar';
import { useCart } from '../context/CartContext';
import { api, FALLBACK_WALLPAPERS } from '../services/api';
import { FaCalculator, FaFileInvoiceDollar, FaWhatsapp, FaShoppingCart, FaPlus, FaTrash } from 'react-icons/fa';
import '../assets/css/calculator.scss';

const STANDARD_ROLL_WIDTH = 0.53; // meters (Kenyan / European standard)
const STANDARD_ROLL_LENGTH = 10.05; // meters
const STANDARD_ROLL_COVERAGE = 5.33; // sq. meters
const GLUE_PACKET_PRICE = 350; // KSh per packet of wallpaper adhesive powder
const LABOUR_COST_PER_ROLL = 700; // KSh per roll professional installation

export default function Calculator() {
  const { addToCart } = useCart();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const requestedProductSlug = searchParams.get('product');

  const [products, setProducts] = useState(FALLBACK_WALLPAPERS);
  const [selectedProduct, setSelectedProduct] = useState(() => {
    if (requestedProductSlug) {
      const match = FALLBACK_WALLPAPERS.find((p) => p.slug === requestedProductSlug);
      if (match) return match;
    }
    return FALLBACK_WALLPAPERS[0];
  });

  // Wall measurements state - allows multi-wall projects (e.g. 4 room walls)
  const [walls, setWalls] = useState([
    { id: 1, name: 'Main Feature Wall', width: 4.0, height: 2.8 },
  ]);

  // Exclusions (windows / doors to subtract from wall area)
  const [deductions, setDeductions] = useState([
    { id: 1, name: 'Standard Door', width: 0.9, height: 2.1, enabled: false },
    { id: 2, name: 'Window', width: 1.5, height: 1.2, enabled: false },
  ]);

  // Project options
  const [includeGlue, setIncludeGlue] = useState(true);
  const [includeLabour, setIncludeLabour] = useState(false);
  const [wasteFactorPercent, setWasteFactorPercent] = useState(10); // 10% standard pattern matching buffer
  const [roomName, setRoomName] = useState('Living Room Feature Wall');
  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [showQuotationModal, setShowQuotationModal] = useState(false);
  const [quotationNumber] = useState(() => `WHK-EST-${Date.now().toString().slice(-6)}`);

  // Load live catalogue from API
  useEffect(() => {
    api.getProducts().then((res) => {
      if (res && res.length > 0) {
        setProducts(res);
        const matched = requestedProductSlug
          ? res.find((p) => p.slug === requestedProductSlug)
          : null;
        setSelectedProduct(matched || res[0]);
      }
    });
  }, [requestedProductSlug]);

  // Calculation Math
  const totalGrossWallArea = walls.reduce((sum, w) => sum + (Number(w.width || 0) * Number(w.height || 0)), 0);

  const totalDeductionsArea = deductions
    .filter((d) => d.enabled)
    .reduce((sum, d) => sum + (Number(d.width || 0) * Number(d.height || 0)), 0);

  const netWallArea = Math.max(0, totalGrossWallArea - totalDeductionsArea);

  // Coverage per roll of chosen wallpaper
  const rollCoverage = Number(selectedProduct?.coverage_area) || STANDARD_ROLL_COVERAGE;
  const rollPrice = Number(selectedProduct?.price) || 2400;

  // Rolls calculation with pattern wastage allowance
  const areaWithWaste = netWallArea * (1 + wasteFactorPercent / 100);
  const rawRollsNeeded = areaWithWaste > 0 ? areaWithWaste / rollCoverage : 0;
  const recommendedRolls = Math.max(1, Math.ceil(rawRollsNeeded));

  // Glue calculation: 1 packet covers approx 4 to 5 rolls
  const gluePacketsNeeded = includeGlue ? Math.max(1, Math.ceil(recommendedRolls / 4)) : 0;
  const glueCost = gluePacketsNeeded * GLUE_PACKET_PRICE;

  // Labour calculation: installation per roll
  const labourCost = includeLabour ? recommendedRolls * LABOUR_COST_PER_ROLL : 0;

  // Total estimates
  const wallpaperCost = recommendedRolls * rollPrice;
  const totalEstimatedCost = wallpaperCost + glueCost + labourCost;

  // Handlers for adding/removing walls
  const addWall = () => {
    const nextId = walls.length > 0 ? Math.max(...walls.map((w) => w.id)) + 1 : 1;
    setWalls([...walls, { id: nextId, name: `Wall ${nextId}`, width: 3.5, height: 2.8 }]);
  };

  const removeWall = (id) => {
    if (walls.length === 1) return; // Keep at least one wall
    setWalls(walls.filter((w) => w.id !== id));
  };

  const updateWall = (id, field, value) => {
    setWalls(
      walls.map((w) => (w.id === id ? { ...w, [field]: value } : w))
    );
  };

  const toggleDeduction = (id) => {
    setDeductions(
      deductions.map((d) => (d.id === id ? { ...d, enabled: !d.enabled } : d))
    );
  };

  // One-click Add to Cart handler
  const handleAddToCart = () => {
    if (!selectedProduct) return;
    addToCart(selectedProduct, recommendedRolls);

    // Optionally add adhesive as an accessory if selected
    if (includeGlue && gluePacketsNeeded > 0) {
      const glueProduct = {
        id: 99901,
        name: 'Heavy Duty Wallpaper Adhesive Powder (Packet)',
        price: GLUE_PACKET_PRICE,
        primary_image: 'https://images.unsplash.com/photo-1589939705384-5185137a7f0f?q=80&w=400&auto=format&fit=crop',
      };
      addToCart(glueProduct, gluePacketsNeeded);
    }

    alert(`✓ Added ${recommendedRolls} rolls of "${selectedProduct.name}" ${includeGlue ? `and ${gluePacketsNeeded} glue packets ` : ''}to your cart!`);
    navigate('/cart');
  };

  // WhatsApp Quotation Sharing
  const handleShareWhatsApp = () => {
    const message = encodeURIComponent(
      `Hello Wallpaper Homes Kenya! 🏠\n` +
      `I just calculated my wallpaper project quotation:\n\n` +
      `📋 Quotation Ref: ${quotationNumber}\n` +
      `🏷️ Room/Project: ${roomName}\n` +
      `📏 Total Net Wall Area: ${netWallArea.toFixed(2)} m²\n` +
      `🖼️ Wallpaper: ${selectedProduct.name}\n` +
      `📦 Recommended Rolls: ${recommendedRolls} rolls\n` +
      `💵 Wallpaper Cost: KSh ${wallpaperCost.toLocaleString()}\n` +
      (includeGlue ? `🧪 Adhesive Glue (${gluePacketsNeeded} pkts): KSh ${glueCost.toLocaleString()}\n` : '') +
      (includeLabour ? `🛠️ Installation Labour: KSh ${labourCost.toLocaleString()}\n` : '') +
      `💰 Total Estimated Quotation: KSh ${totalEstimatedCost.toLocaleString()}\n\n` +
      `Please confirm stock availability and booking!`
    );
    window.open(`https://wa.me/254700123456?text=${message}`, '_blank');
  };

  return (
    <div className="calculator-page">
      <Navbar />

      <main className="container py-4 py-lg-5">
        {/* Header Title */}
        <div className="calculator-hero mb-4 text-center">
          <span className="badge bg-gold-subtle text-gold px-3 py-2 rounded-pill fw-bold mb-2">
            Module C: Smart Wallpaper Calculator & Quotation
          </span>
          <h1 className="fw-bold display-5 text-dark mb-2">
            Calculate Rolls & Get an Instant Quotation
          </h1>
          <p className="text-muted fs-6 mx-auto" style={{ maxWidth: '680px' }}>
            Measure your wall dimensions, pick your wallpaper design, estimate adhesive and installation labor, and export your itemized quotation directly to your shopping cart.
          </p>
        </div>

        <div className="row g-4">
          {/* LEFT COLUMN: Input Measurements & Add-ons */}
          <div className="col-12 col-lg-7">
            {/* 1. Room Name & Wallpaper Selection */}
            <div className="card border-0 shadow-sm rounded-4 p-4 mb-4">
              <h5 className="fw-bold mb-3 d-flex align-items-center gap-2">
                <span className="step-number">1</span>
                <span>Select Wallpaper & Project Details</span>
              </h5>

              <div className="row g-3 mb-3">
                <div className="col-12 col-md-6">
                  <label className="form-label small fw-semibold text-dark">Project / Room Name</label>
                  <input
                    type="text"
                    className="form-control rounded-3"
                    value={roomName}
                    onChange={(e) => setRoomName(e.target.value)}
                    placeholder="e.g. Master Bedroom Accent Wall"
                  />
                </div>

                <div className="col-12 col-md-6">
                  <label className="form-label small fw-semibold text-dark">Choose Wallpaper Design</label>
                  <select
                    className="form-select rounded-3"
                    value={selectedProduct?.id}
                    onChange={(e) => {
                      const found = products.find((p) => p.id === Number(e.target.value));
                      if (found) setSelectedProduct(found);
                    }}
                  >
                    {products.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} — KSh {Number(p.price).toLocaleString()} / roll
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Selected Wallpaper Specs Pill */}
              {selectedProduct && (
                <div className="selected-wp-pill p-3 rounded-3 d-flex align-items-center gap-3">
                  <img
                    src={selectedProduct.primary_image}
                    alt={selectedProduct.name}
                    className="rounded-3 shadow-xs"
                    style={{ width: '60px', height: '60px', objectFit: 'cover' }}
                  />
                  <div className="flex-grow-1 small">
                    <strong className="d-block text-dark fs-6">{selectedProduct.name}</strong>
                    <span className="text-muted">
                      Roll dimensions: 0.53m × 10.05m ({selectedProduct.coverage_area || 5.33} m² coverage) • Pattern: {selectedProduct.pattern || 'Embossed'}
                    </span>
                  </div>
                  <div className="text-end">
                    <span className="fw-bold text-gold fs-5">
                      KSh {Number(selectedProduct.price).toLocaleString()}
                    </span>
                    <small className="d-block text-muted">per roll</small>
                  </div>
                </div>
              )}
            </div>

            {/* 2. Wall Dimensions (Width × Height) */}
            <div className="card border-0 shadow-sm rounded-4 p-4 mb-4">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h5 className="fw-bold mb-0 d-flex align-items-center gap-2">
                  <span className="step-number">2</span>
                  <span>Wall Measurements (Meters)</span>
                </h5>
                <button
                  type="button"
                  onClick={addWall}
                  className="btn btn-outline-dark btn-sm rounded-pill fw-semibold d-inline-flex align-items-center gap-1"
                >
                  <FaPlus size={11} /> Add Another Wall
                </button>
              </div>

              <p className="text-muted small mb-3">
                Enter the width and height of each wall you wish to cover. Standard residential wall height in Kenya is ~2.7m to 3.0m.
              </p>

              <div className="walls-list d-flex flex-column gap-3 mb-3">
                {walls.map((wall, index) => (
                  <div key={wall.id} className="wall-row p-3 rounded-3 bg-light border position-relative">
                    <div className="d-flex justify-content-between align-items-center mb-2">
                      <strong className="small text-dark">Wall #{index + 1}: {wall.name}</strong>
                      {walls.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeWall(wall.id)}
                          className="btn btn-link text-danger p-0 small text-decoration-none"
                          title="Remove this wall"
                        >
                          <FaTrash size={12} /> Remove
                        </button>
                      )}
                    </div>

                    <div className="row g-2 align-items-center">
                      <div className="col-12 col-md-5">
                        <div className="input-group input-group-sm">
                          <span className="input-group-text bg-white">Width (m)</span>
                          <input
                            type="number"
                            step="0.1"
                            min="0.5"
                            className="form-control"
                            value={wall.width}
                            onChange={(e) => updateWall(wall.id, 'width', parseFloat(e.target.value) || 0)}
                          />
                        </div>
                      </div>
                      <div className="col-12 col-md-5">
                        <div className="input-group input-group-sm">
                          <span className="input-group-text bg-white">Height (m)</span>
                          <input
                            type="number"
                            step="0.1"
                            min="0.5"
                            className="form-control"
                            value={wall.height}
                            onChange={(e) => updateWall(wall.id, 'height', parseFloat(e.target.value) || 0)}
                          />
                        </div>
                      </div>
                      <div className="col-12 col-md-2 text-end text-muted small fw-semibold">
                        {(Number(wall.width || 0) * Number(wall.height || 0)).toFixed(2)} m²
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Deductions (Doors / Windows) */}
              <div className="p-3 rounded-3 bg-light-subtle border">
                <strong className="small d-block mb-2 text-dark">Exclude Doors / Windows (Optional Deduction)</strong>
                <div className="row g-2">
                  {deductions.map((d) => (
                    <div key={d.id} className="col-12 col-md-6">
                      <label className="form-check d-flex align-items-center gap-2 p-2 border rounded-2 bg-white cursor-pointer mb-0">
                        <input
                          type="checkbox"
                          className="form-check-input mt-0"
                          checked={d.enabled}
                          onChange={() => toggleDeduction(d.id)}
                        />
                        <span className="small text-dark">
                          {d.name} ({d.width}m × {d.height}m = -{(d.width * d.height).toFixed(2)} m²)
                        </span>
                      </label>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* 3. Wastage Allowance & Professional Add-ons */}
            <div className="card border-0 shadow-sm rounded-4 p-4">
              <h5 className="fw-bold mb-3 d-flex align-items-center gap-2">
                <span className="step-number">3</span>
                <span>Installation & Materials Add-ons</span>
              </h5>

              <div className="mb-3">
                <div className="d-flex justify-content-between align-items-center mb-1">
                  <label className="form-label small fw-semibold text-dark mb-0">
                    Pattern Match & Cutting Waste Allowance:
                  </label>
                  <span className="badge bg-dark text-white">{wasteFactorPercent}% Recommended</span>
                </div>
                <input
                  type="range"
                  className="form-range"
                  min="5"
                  max="20"
                  step="5"
                  value={wasteFactorPercent}
                  onChange={(e) => setWasteFactorPercent(Number(e.target.value))}
                />
                <small className="text-muted d-block">
                  Compensates for pattern repeats, top/bottom trimming, and wall slant imperfections.
                </small>
              </div>

              <div className="d-flex flex-column gap-2 pt-2 border-top">
                <label className="d-flex align-items-center justify-content-between p-3 border rounded-3 cursor-pointer">
                  <div className="d-flex align-items-center gap-3">
                    <input
                      type="checkbox"
                      className="form-check-input"
                      checked={includeGlue}
                      onChange={(e) => setIncludeGlue(e.target.checked)}
                    />
                    <div>
                      <strong className="d-block text-dark small">Add Heavy-Duty Adhesive Glue</strong>
                      <small className="text-muted">High-bond antifungal adhesive powder (KES 350 / packet)</small>
                    </div>
                  </div>
                  <span className="fw-bold text-dark small">
                    {includeGlue ? `+ KSh ${glueCost.toLocaleString()} (${gluePacketsNeeded} pkts)` : 'None'}
                  </span>
                </label>

                <label className="d-flex align-items-center justify-content-between p-3 border rounded-3 cursor-pointer">
                  <div className="d-flex align-items-center gap-3">
                    <input
                      type="checkbox"
                      className="form-check-input"
                      checked={includeLabour}
                      onChange={(e) => setIncludeLabour(e.target.checked)}
                    />
                    <div>
                      <strong className="d-block text-dark small">Include Certified Expert Installation</strong>
                      <small className="text-muted">Professional fitment by certified WHK technicians (KES 700 / roll)</small>
                    </div>
                  </div>
                  <span className="fw-bold text-dark small">
                    {includeLabour ? `+ KSh ${labourCost.toLocaleString()}` : 'Self Install'}
                  </span>
                </label>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: Live Project Quotation Summary Card */}
          <div className="col-12 col-lg-5">
            <div className="card border-0 shadow-sm rounded-4 p-4 sticky-top" style={{ top: '90px' }}>
              <div className="d-flex justify-content-between align-items-center border-bottom pb-3 mb-3">
                <div>
                  <span className="text-muted small d-block">Instant Quotation</span>
                  <h4 className="fw-bold text-dark mb-0">Project Summary</h4>
                </div>
                <span className="badge bg-success-subtle text-success px-3 py-1 rounded-pill small fw-semibold">
                  {recommendedRolls} Rolls Required
                </span>
              </div>

              {/* Area Breakdown */}
              <div className="mb-3 small">
                <div className="d-flex justify-content-between py-1 text-muted">
                  <span>Gross Wall Surface:</span>
                  <span className="fw-semibold text-dark">{totalGrossWallArea.toFixed(2)} m²</span>
                </div>
                {totalDeductionsArea > 0 && (
                  <div className="d-flex justify-content-between py-1 text-danger">
                    <span>Doors/Windows Deduction:</span>
                    <span>-{totalDeductionsArea.toFixed(2)} m²</span>
                  </div>
                )}
                <div className="d-flex justify-content-between py-1 text-muted">
                  <span>Net Wallpaper Area:</span>
                  <span className="fw-semibold text-dark">{netWallArea.toFixed(2)} m²</span>
                </div>
                <div className="d-flex justify-content-between py-1 text-muted">
                  <span>With {wasteFactorPercent}% Pattern Wastage:</span>
                  <span className="fw-bold text-dark">{areaWithWaste.toFixed(2)} m²</span>
                </div>
              </div>

              {/* Itemized Price Quotation */}
              <div className="bg-light p-3 rounded-3 mb-3 small">
                <div className="d-flex justify-content-between mb-2">
                  <div>
                    <strong className="text-dark d-block">{selectedProduct?.name}</strong>
                    <span className="text-muted">{recommendedRolls} rolls × KSh {rollPrice.toLocaleString()}</span>
                  </div>
                  <strong className="text-dark">KSh {wallpaperCost.toLocaleString()}</strong>
                </div>

                {includeGlue && (
                  <div className="d-flex justify-content-between mb-2">
                    <div>
                      <span className="text-dark d-block">Wallpaper Adhesive Powder</span>
                      <span className="text-muted">{gluePacketsNeeded} packet{gluePacketsNeeded > 1 ? 's' : ''} × KSh {GLUE_PACKET_PRICE}</span>
                    </div>
                    <strong className="text-dark">KSh {glueCost.toLocaleString()}</strong>
                  </div>
                )}

                {includeLabour && (
                  <div className="d-flex justify-content-between mb-1">
                    <div>
                      <span className="text-dark d-block">Professional Installation</span>
                      <span className="text-muted">{recommendedRolls} rolls × KSh {LABOUR_COST_PER_ROLL}</span>
                    </div>
                    <strong className="text-dark">KSh {labourCost.toLocaleString()}</strong>
                  </div>
                )}

                <hr className="my-2" />

                <div className="d-flex justify-content-between align-items-baseline pt-1">
                  <span className="fw-bold fs-6 text-dark">Estimated Project Total:</span>
                  <span className="fw-bold fs-4 text-gold">
                    KSh {totalEstimatedCost.toLocaleString()}
                  </span>
                </div>
              </div>

              {/* Call to Action Buttons */}
              <button
                type="button"
                onClick={handleAddToCart}
                className="btn btn-gold w-100 py-3 rounded-pill fw-bold d-flex align-items-center justify-content-center gap-2 mb-2 shadow-sm"
              >
                <FaShoppingCart />
                <span>Add {recommendedRolls} Rolls to Cart & Checkout</span>
              </button>

              <div className="row g-2 mb-3">
                <div className="col-6">
                  <button
                    type="button"
                    onClick={() => setShowQuotationModal(true)}
                    className="btn btn-outline-dark btn-sm rounded-pill w-100 py-2 fw-semibold d-flex align-items-center justify-content-center gap-1"
                  >
                    <FaFileInvoiceDollar /> View Quotation
                  </button>
                </div>
                <div className="col-6">
                  <button
                    type="button"
                    onClick={handleShareWhatsApp}
                    className="btn btn-success btn-sm rounded-pill w-100 py-2 fw-semibold d-flex align-items-center justify-content-center gap-1"
                  >
                    <FaWhatsapp /> Share on WhatsApp
                  </button>
                </div>
              </div>

              <div className="alert alert-info py-2 px-3 small rounded-3 mb-0 text-muted" style={{ fontSize: '0.78rem' }}>
                💡 <em>Note:</em> Standard rolls are <strong>0.53m × 10.05m</strong>. Roll quantities are calculated based on wall surface area plus pattern-repeat alignment buffer.
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Printable / Downloadable Formal Quotation Modal */}
      {showQuotationModal && (
        <div className="quotation-modal-backdrop" onClick={() => setShowQuotationModal(false)}>
          <div className="quotation-modal-content card border-0 shadow-lg rounded-4 p-4 p-md-5" onClick={(e) => e.stopPropagation()}>
            <div className="d-flex justify-content-between align-items-start border-bottom pb-3 mb-4">
              <div>
                <h3 className="fw-bold text-dark mb-1">WALLPAPER HOMES KENYA</h3>
                <p className="text-muted small mb-0">Official Wallpaper Measurement & Material Quotation</p>
                <span className="text-muted small">Ref: {quotationNumber} • Date: {new Date().toLocaleDateString()}</span>
              </div>
              <button
                type="button"
                className="btn-close"
                onClick={() => setShowQuotationModal(false)}
                aria-label="Close"
              ></button>
            </div>

            <div className="row g-3 mb-4 small">
              <div className="col-6">
                <strong className="text-muted d-block">Client / Project:</strong>
                <span className="fs-6 fw-semibold text-dark">{roomName}</span>
              </div>
              <div className="col-6 text-end">
                <strong className="text-muted d-block">Showroom:</strong>
                <span className="text-dark">Westlands Commercial Center, Nairobi</span>
              </div>
            </div>

            <table className="table table-bordered small align-middle mb-4">
              <thead className="table-light">
                <tr>
                  <th>Item Description</th>
                  <th className="text-center">Coverage / Area</th>
                  <th className="text-center">Quantity</th>
                  <th className="text-end">Unit Price</th>
                  <th className="text-end">Subtotal</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    <strong>{selectedProduct.name}</strong>
                    <div className="text-muted small">0.53m × 10.05m Standard Roll • {selectedProduct.pattern}</div>
                  </td>
                  <td className="text-center">{netWallArea.toFixed(2)} m²</td>
                  <td className="text-center fw-bold">{recommendedRolls} rolls</td>
                  <td className="text-end">KSh {rollPrice.toLocaleString()}</td>
                  <td className="text-end fw-bold">KSh {wallpaperCost.toLocaleString()}</td>
                </tr>
                {includeGlue && (
                  <tr>
                    <td>Heavy-Duty Wallpaper Adhesive Powder (Packet)</td>
                    <td className="text-center">-</td>
                    <td className="text-center fw-bold">{gluePacketsNeeded} packets</td>
                    <td className="text-end">KSh {GLUE_PACKET_PRICE.toLocaleString()}</td>
                    <td className="text-end fw-bold">KSh {glueCost.toLocaleString()}</td>
                  </tr>
                )}
                {includeLabour && (
                  <tr>
                    <td>Certified Professional Wallpaper Installation Labour</td>
                    <td className="text-center">{netWallArea.toFixed(2)} m²</td>
                    <td className="text-center fw-bold">{recommendedRolls} rolls</td>
                    <td className="text-end">KSh {LABOUR_COST_PER_ROLL.toLocaleString()}</td>
                    <td className="text-end fw-bold">KSh {labourCost.toLocaleString()}</td>
                  </tr>
                )}
              </tbody>
              <tfoot>
                <tr>
                  <th colSpan="4" className="text-end fs-6">Estimated Total:</th>
                  <th className="text-end fs-5 text-gold fw-bold">KSh {totalEstimatedCost.toLocaleString()}</th>
                </tr>
              </tfoot>
            </table>

            <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">
              <button
                type="button"
                onClick={() => window.print()}
                className="btn btn-outline-dark rounded-pill px-4 py-2 small fw-semibold"
              >
                🖨️ Print Quotation
              </button>
              <div className="d-flex gap-2">
                <button
                  type="button"
                  onClick={handleShareWhatsApp}
                  className="btn btn-success rounded-pill px-4 py-2 small fw-semibold"
                >
                  <FaWhatsapp className="me-1" /> WhatsApp Consultation
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowQuotationModal(false);
                    handleAddToCart();
                  }}
                  className="btn btn-gold rounded-pill px-4 py-2 small fw-semibold"
                >
                  Proceed to Cart
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
