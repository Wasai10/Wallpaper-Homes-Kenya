import React, { useState, useMemo } from "react";
import { FaSearch, FaBookmark, FaRegBookmark, FaTimes } from "react-icons/fa";

const CATEGORY_TABS = [
  { key: "all", label: "All" },
  { key: "floral", label: "Floral" },
  { key: "textured", label: "Textured" },
  { key: "soft", label: "Plain & Soft" },
  { key: "luxury-marble", label: "Marble" },
  { key: "victorian", label: "Victorian" },
];

export default function WallpaperPicker({
  wallpapers,
  loading,
  selectedWallpaper,
  onSelectWallpaper,
  savedCompareList,
  onToggleCompare,
}) {
  const [activeCategory, setActiveCategory] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");

  const filteredWallpapers = useMemo(() => {
    return wallpapers.filter((wp) => {
      if (activeCategory !== "all") {
        const slug = wp.category?.slug || "";
        const catKey = wp.category_key || "";
        const matchesCat =
          slug === activeCategory ||
          catKey === activeCategory ||
          (activeCategory === "luxury-marble" && catKey === "marble");
        if (!matchesCat) return false;
      }

      if (searchTerm.trim()) {
        const q = searchTerm.trim().toLowerCase();
        const inName = wp.name?.toLowerCase().includes(q);
        const inColor = wp.color?.toLowerCase().includes(q);
        const inPattern = wp.pattern?.toLowerCase().includes(q);
        const inCat = wp.category?.name?.toLowerCase().includes(q);
        if (!inName && !inColor && !inPattern && !inCat) return false;
      }

      return true;
    });
  }, [wallpapers, activeCategory, searchTerm]);

  return (
    <div className="vz-picker">
      {/* Quick-Compare Tray if user pinned designs */}
      {savedCompareList.length > 0 && (
        <div className="vz-compare-tray">
          <div className="vz-compare-tray__head">
            <span>Pinned to Compare ({savedCompareList.length}/4)</span>
            <small>Click to switch instantly</small>
          </div>
          <div className="vz-compare-tray__items">
            {savedCompareList.map((wp) => (
              <div
                key={wp.id}
                className={`vz-compare-chip ${
                  selectedWallpaper?.id === wp.id ? "active" : ""
                }`}
              >
                <button
                  type="button"
                  className="vz-compare-chip__select"
                  onClick={() => onSelectWallpaper(wp)}
                >
                  <img src={wp.panel_image || wp.pattern_image || wp.primary_image} alt={wp.name} />
                  <span>{wp.name.replace(" Wallpaper", "")}</span>
                </button>
                <button
                  type="button"
                  className="vz-compare-chip__remove"
                  onClick={() => onToggleCompare(wp)}
                  title="Remove from comparison"
                  aria-label={`Remove ${wp.name} from comparison`}
                >
                  <FaTimes />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Search Box */}
      <div className="vz-picker__search">
        <FaSearch />
        <input
          type="search"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search colour, pattern, or name..."
          aria-label="Filter wallpapers"
        />
        {searchTerm && (
          <button
            type="button"
            className="vz-picker__search-clear"
            onClick={() => setSearchTerm("")}
            aria-label="Clear search"
          >
            <FaTimes />
          </button>
        )}
      </div>

      {/* Category Pills */}
      <div className="vz-picker__cats">
        {CATEGORY_TABS.map((tab) => (
          <button
            key={tab.key}
            type="button"
            className={`vz-cat-pill ${activeCategory === tab.key ? "active" : ""}`}
            onClick={() => setActiveCategory(tab.key)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Grid of Catalogue Wallpapers */}
      {loading ? (
        <div className="vz-picker__loading">Loading Wallpaper Homes catalogue...</div>
      ) : filteredWallpapers.length === 0 ? (
        <div className="vz-empty-state vz-empty-state--compact">
          <p>No wallpapers match "{searchTerm || activeCategory}".</p>
          <button
            type="button"
            className="vz-btn vz-btn--outline-dark vz-btn--sm"
            onClick={() => {
              setSearchTerm("");
              setActiveCategory("all");
            }}
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="vz-wp-grid">
          {filteredWallpapers.map((wp) => {
            const isSelected = selectedWallpaper?.id === wp.id;
            const isPinned = savedCompareList.some((item) => item.id === wp.id);

            return (
              <div
                key={wp.id}
                className={`vz-wp-card ${isSelected ? "active" : ""}`}
              >
                <button
                  type="button"
                  className="vz-wp-card__btn"
                  onClick={() => onSelectWallpaper(wp)}
                >
                  <div className="vz-wp-card__thumb">
                    <img src={wp.panel_image || wp.pattern_image || wp.primary_image} alt={wp.name} loading="lazy" />
                  </div>
                  <div className="vz-wp-card__info">
                    <span className="vz-wp-card__name">
                      {wp.name.replace(" Wallpaper", "")}
                    </span>
                    <span className="vz-wp-card__price">
                      KSh {Number(wp.price).toLocaleString()}
                    </span>
                  </div>
                </button>

                <button
                  type="button"
                  className={`vz-wp-card__pin ${isPinned ? "pinned" : ""}`}
                  onClick={() => onToggleCompare(wp)}
                  title={isPinned ? "Pinned to compare" : "Pin to compare designs"}
                  aria-label={isPinned ? "Remove from compare list" : "Pin to compare"}
                >
                  {isPinned ? <FaBookmark /> : <FaRegBookmark />}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
