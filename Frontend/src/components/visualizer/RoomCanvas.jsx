import { useEffect, useRef } from "react";

const DEBUG = true; // logs where I click, so I can mark wall corners. I will set it to false later.

export default function RoomCanvas({ room, wallpaper, tileScale }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    let cancelled = false;
    const roomImg = new Image();
    roomImg.src = room.image;
    roomImg.onload = () => {
      if (cancelled) return;
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      canvas.width = roomImg.naturalWidth;
      canvas.height = roomImg.naturalHeight;
      ctx.drawImage(roomImg, 0, 0);
      if (!wallpaper) return;

      const wpImg = new Image();
      wpImg.src = wallpaper.image;
      wpImg.onload = () => {
        if (cancelled) return;
        const tileW = canvas.width * tileScale;
        const tileH = tileW * (wpImg.naturalHeight / wpImg.naturalWidth);
        const tile = document.createElement("canvas");
        tile.width = tileW;
        tile.height = tileH;
        tile.getContext("2d").drawImage(wpImg, 0, 0, tileW, tileH);
        const pattern = ctx.createPattern(tile, "repeat");

        room.walls.forEach((wall) => {
          ctx.save();
          ctx.beginPath();
          wall.forEach(([x, y], i) => {
            const px = x * canvas.width;
            const py = y * canvas.height;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          });
          ctx.closePath();
          ctx.clip();
          ctx.fillStyle = pattern;
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          ctx.globalCompositeOperation = "multiply";
          ctx.drawImage(roomImg, 0, 0);
          ctx.restore();
        });
      };
    };
    return () => { cancelled = true; };
  }, [room, wallpaper, tileScale]);

  const handleClick = (e) => {
    if (!DEBUG) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width).toFixed(2);
    const y = ((e.clientY - rect.top) / rect.height).toFixed(2);
    console.log(`[${x}, ${y}],`);
  };

  return <canvas ref={canvasRef} className="room-canvas" onClick={handleClick} />;
}
