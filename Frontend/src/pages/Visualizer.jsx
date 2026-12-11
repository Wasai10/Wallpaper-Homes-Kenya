import React, { useState } from "react";
import Navbar from "../components/layout/Navbar";
import RoomCanvas from "../components/visualizer/RoomCanvas";
import { rooms } from "../data/rooms";
import { wallpapers } from "../data/wallpapers";
import "../assets/css/visualizer.scss";

export default function Visualizer() {
  const [selectedRoom, setSelectedRoom] = useState(rooms[0]);
  const [selectedWallpaper, setSelectedWallpaper] = useState(null);
  const [tileScale, setTileScale] = useState(0.2);

  const handleAddToCart = () => {
    if (!selectedWallpaper) return;
    console.log("Adding to cart:", selectedWallpaper);
    // TODO: Connect this to the real CartContext / cart API
    alert(`${selectedWallpaper.name} added (cart coming soon)`);
  };

  return (
    <div className="visualizer-page">
      <Navbar />

      <div className="visualizer">
        <header className="visualizer__header">
          <h1>Wallpaper Visualizer</h1>
          <p>Pick a room, then try a wallpaper on the wall.</p>
        </header>

        <div className="visualizer__layout">
          {/* Left Side: Room Canvas Preview */}
          <div className="visualizer__preview">
            <RoomCanvas
              room={selectedRoom}
              wallpaper={selectedWallpaper}
              tileScale={tileScale}
            />
          </div>

          {/* Right Side: Controls Panel */}
          <div className="visualizer__controls">
            {/* 1. Choose a room */}
            <div className="control-section">
              <h3>1. Choose a room</h3>
              <div className="thumbs">
                {rooms.map((room) => (
                  <button
                    key={room.id}
                    type="button"
                    className={`thumb ${selectedRoom.id === room.id ? "active" : ""}`}
                    onClick={() => setSelectedRoom(room)}
                  >
                    <img src={room.image} alt={room.name} />
                    <span>{room.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* 2. Choose a wallpaper */}
            <div className="control-section">
              <h3>2. Choose a wallpaper</h3>
              <div className="thumbs">
                {wallpapers.map((wp) => (
                  <button
                    key={wp.id}
                    type="button"
                    className={`thumb ${selectedWallpaper?.id === wp.id ? "active" : ""}`}
                    onClick={() => setSelectedWallpaper(wp)}
                  >
                    <img src={wp.image} alt={wp.name} />
                    <span>{wp.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* 3. Adjust pattern size */}
            <div className="control-section">
              <h3>3. Adjust pattern size</h3>
              <div className="scale-slider">
                <input
                  type="range"
                  min="0.05"
                  max="0.5"
                  step="0.01"
                  value={tileScale}
                  onChange={(e) => setTileScale(parseFloat(e.target.value))}
                />
                <span className="scale-value">Scale: {Math.round(tileScale * 100)}%</span>
              </div>
            </div>

            {/* Selected wallpaper details & Add to Cart */}
            {selectedWallpaper && (
              <div className="selected">
                <div className="selected__info">
                  <h4>{selectedWallpaper.name}</h4>
                  <p className="selected__category">{selectedWallpaper.category} Wallpaper</p>
                  <p className="selected__price">
                    KSh {selectedWallpaper.price.toLocaleString()}
                  </p>
                </div>

                <button
                  type="button"
                  className="btn-gold"
                  onClick={handleAddToCart}
                >
                  Add to Cart
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
