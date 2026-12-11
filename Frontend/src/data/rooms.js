// FILE 1: src/data/rooms.js
import livingRoom from "../assets/Images/rooms/living-room.jpg";

export const rooms = [
  {
    id: "living",
    name: "Living Room",
    image: livingRoom,
    // Each wall is a list of [x, y] corners going around the wall in order, as values from 0 to 1.
    // These are PLACEHOLDERS that I will replace by clicking the real wall corners.
    walls: [[[0.1, 0.05], [0.9, 0.05], [0.9, 0.6], [0.1, 0.6]]],
  },
];
