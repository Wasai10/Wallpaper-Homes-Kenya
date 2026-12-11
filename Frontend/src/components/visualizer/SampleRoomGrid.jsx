import React, { useState, useMemo } from "react";
import { FaCheck, FaArrowRight } from "react-icons/fa";

export default function SampleRoomGrid({ rooms, selectedRoomId, onSelectRoom }) {
  const [activeCategory, setActiveCategory] = useState("All");

  const categories = useMemo(() => {
    const unique = Array.from(new Set(rooms.map((r) => r.category)));
    return ["All", ...unique];
  }, [rooms]);

  const filteredRooms = useMemo(() => {
    if (activeCategory === "All") return rooms;
    return rooms.filter((r) => r.category === activeCategory);
  }, [rooms, activeCategory]);

  return (
    <div className="vz-sample-library">
      <div className="vz-sample-library__top">
        <div>
          <h3>Curated Sample Rooms</h3>
          <p>
            Select a professionally styled space below — wall geometry is pre-mapped so you
            can preview wallpapers immediately.
          </p>
        </div>

        <div className="vz-filter-tabs" role="tablist" aria-label="Room categories">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={activeCategory === cat}
              className={`vz-filter-tab ${activeCategory === cat ? "active" : ""}`}
              onClick={() => setActiveCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {filteredRooms.length === 0 ? (
        <div className="vz-empty-state">
          <p>No sample rooms found in this category.</p>
          <button
            type="button"
            className="vz-btn vz-btn--outline-dark vz-btn--sm"
            onClick={() => setActiveCategory("All")}
          >
            Show All Rooms
          </button>
        </div>
      ) : (
        <div className="vz-room-grid">
          {filteredRooms.map((room) => {
            const isSelected = room.id === selectedRoomId;
            return (
              <button
                key={room.id}
                type="button"
                className={`vz-room-card ${isSelected ? "is-selected" : ""}`}
                onClick={() => onSelectRoom(room)}
              >
                <div className="vz-room-card__image">
                  <img src={room.image} alt={room.name} loading="lazy" />
                  <span className="vz-room-card__cat">{room.category}</span>
                  {isSelected && (
                    <span className="vz-room-card__selected-pill">
                      <FaCheck /> Selected
                    </span>
                  )}
                  <div className="vz-room-card__hover-cta">
                    <span>
                      Preview Wallpapers <FaArrowRight />
                    </span>
                  </div>
                </div>

                <div className="vz-room-card__body">
                  <h4>{room.name}</h4>
                  {room.description && <p>{room.description}</p>}
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
