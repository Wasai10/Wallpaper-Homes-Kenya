/**
 * Curated Sample Room Library – Wallpaper Homes Kenya
 *
 * Local optimized photographs stored in src/assets/Images/rooms/.
 * Designed with an async getSampleRooms() adapter so an admin dashboard
 * and remote storage API can replace or extend this list without redesigning
 * the visualizer components.
 */

import livingRoomModern from "../assets/Images/rooms/living-room-modern.jpg";
import masterBedroomLuxury from "../assets/Images/rooms/master-bedroom-luxury.jpg";
import livingDiningLounge from "../assets/Images/rooms/living-dining-lounge.jpg";
import livingRoomBright from "../assets/Images/rooms/living-room-bright.jpg";
import simpleBedroomCozy from "../assets/Images/rooms/simple-bedroom-cozy.jpg";
import diningRoomContemporary from "../assets/Images/rooms/dining-room-contemporary.jpg";
import homeOfficeStudio from "../assets/Images/rooms/home-office-studio.jpg";
import hallwayEntryway from "../assets/Images/rooms/hallway-entryway.jpg";

export const rooms = [
  {
    id: "living-room-modern",
    name: "Modern Sunlit Living Room",
    category: "Living Rooms",
    image: livingRoomModern,
    wallType: "perspective",
    description:
      "Angled contemporary lounge with natural daylight and a spacious left feature wall behind the sectional sofa.",
    // 4-corner perspective quad [Top-Left, Top-Right, Bottom-Right, Bottom-Left] (0..1)
    walls: [
      [
        [0.0, 0.025],
        [0.498, 0.155],
        [0.498, 0.65],
        [0.0, 0.77],
      ],
    ],
    // Foreground-aware wall mask keeping the sectional cushions crisp in front of the wallpaper
    clipMasks: [
      [
        [0.0, 0.025],
        [0.498, 0.155],
        [0.498, 0.635],
        [0.46, 0.632],
        [0.425, 0.628],
        [0.35, 0.632],
        [0.3, 0.65],
        [0.27, 0.635],
        [0.2, 0.632],
        [0.13, 0.632],
        [0.105, 0.66],
        [0.095, 0.71],
        [0.06, 0.715],
        [0.055, 0.775],
        [0.0, 0.775],
      ],
    ],
  },
  {
    id: "master-bedroom-luxury",
    name: "Luxury Master Bedroom",
    category: "Master Bedrooms",
    image: masterBedroomLuxury,
    wallType: "flat",
    description:
      "Warm master suite featuring a wide headboard accent wall, bedside pendant lighting, and tailored drapery.",
    walls: [
      [
        [0.058, 0.132],
        [0.946, 0.132],
        [0.946, 0.768],
        [0.058, 0.768],
      ],
    ],
    clipMasks: [
      [
        [0.058, 0.132],
        [0.946, 0.132],
        [0.946, 0.665],
        [0.785, 0.665],
        [0.785, 0.698],
        [0.75, 0.695],
        [0.748, 0.492],
        [0.252, 0.492],
        [0.25, 0.695],
        [0.21, 0.665],
        [0.058, 0.665],
      ],
    ],
  },
  {
    id: "living-dining-lounge",
    name: "Minimalist Living & Dining Lounge",
    category: "Living Rooms",
    image: livingDiningLounge,
    wallType: "flat",
    description:
      "Bright open-plan living and dining wall above a sleek white sideboard — ideal for florals, marble, and statement textures.",
    walls: [
      [
        [0.0, 0.0],
        [1.0, 0.0],
        [1.0, 0.578],
        [0.0, 0.578],
      ],
    ],
    clipMasks: [
      [
        [0.0, 0.0],
        [1.0, 0.0],
        [1.0, 0.578],
        [0.898, 0.578],
        [0.895, 0.435],
        [0.855, 0.435],
        [0.85, 0.495],
        [0.822, 0.495],
        [0.815, 0.578],
        [0.205, 0.578],
        [0.2, 0.485],
        [0.188, 0.44],
        [0.172, 0.44],
        [0.162, 0.495],
        [0.162, 0.545],
        [0.14, 0.545],
        [0.14, 0.578],
        [0.0, 0.578],
      ],
    ],
  },
  {
    id: "living-room-bright",
    name: "Sunlit Family Living Room",
    category: "Living Rooms",
    image: livingRoomBright,
    wallType: "flat",
    description:
      "Inviting living space with soft afternoon window light, beige sofa, and an expansive central feature wall.",
    walls: [
      [
        [0.072, 0.09],
        [0.928, 0.09],
        [0.928, 0.768],
        [0.072, 0.768],
      ],
    ],
    clipMasks: [
      [
        [0.072, 0.09],
        [0.928, 0.09],
        [0.928, 0.768],
        [0.8, 0.768],
        [0.798, 0.66],
        [0.765, 0.655],
        [0.75, 0.6],
        [0.252, 0.6],
        [0.235, 0.655],
        [0.2, 0.665],
        [0.2, 0.768],
        [0.072, 0.768],
      ],
    ],
  },
  {
    id: "simple-bedroom-cozy",
    name: "Calm Minimalist Bedroom",
    category: "Simple Bedrooms",
    image: simpleBedroomCozy,
    wallType: "flat",
    description:
      "Serene everyday bedroom with soft daylight and a generous smooth wall behind a warm oak platform bed.",
    walls: [
      [
        [0.064, 0.082],
        [0.927, 0.082],
        [0.927, 0.752],
        [0.064, 0.752],
      ],
    ],
    clipMasks: [
      [
        [0.064, 0.082],
        [0.927, 0.082],
        [0.927, 0.752],
        [0.812, 0.752],
        [0.812, 0.71],
        [0.686, 0.71],
        [0.686, 0.596],
        [0.66, 0.58],
        [0.51, 0.578],
        [0.495, 0.595],
        [0.49, 0.576],
        [0.34, 0.578],
        [0.314, 0.596],
        [0.314, 0.71],
        [0.186, 0.71],
        [0.186, 0.752],
        [0.064, 0.752],
      ],
    ],
  },
  {
    id: "dining-room-contemporary",
    name: "Contemporary Dining Room",
    category: "Dining Rooms",
    image: diningRoomContemporary,
    wallType: "flat",
    description:
      "Refined dining area with walnut table, brass pendant light, and a crisp ivory wall framed by crown moulding.",
    walls: [
      [
        [0.086, 0.145],
        [0.912, 0.145],
        [0.912, 0.755],
        [0.086, 0.755],
      ],
    ],
    clipMasks: [
      [
        [0.086, 0.145],
        [0.912, 0.145],
        [0.912, 0.755],
        [0.815, 0.755],
        [0.815, 0.64],
        [0.775, 0.638],
        [0.745, 0.685],
        [0.62, 0.65],
        [0.605, 0.622],
        [0.535, 0.622],
        [0.525, 0.645],
        [0.475, 0.625],
        [0.465, 0.645],
        [0.455, 0.622],
        [0.39, 0.622],
        [0.38, 0.652],
        [0.25, 0.655],
        [0.22, 0.64],
        [0.182, 0.642],
        [0.182, 0.755],
        [0.086, 0.755],
      ],
    ],
  },
  {
    id: "home-office-studio",
    name: "Modern Home Office Studio",
    category: "Home Offices",
    image: homeOfficeStudio,
    wallType: "flat",
    description:
      "Clean, distraction-free study backdrop behind an oak desk — test textured and soft tones for a calm workspace.",
    walls: [
      [
        [0.044, 0.046],
        [1.0, 0.046],
        [1.0, 0.855],
        [0.044, 0.855],
      ],
    ],
    clipMasks: [
      [
        [0.044, 0.046],
        [1.0, 0.046],
        [1.0, 0.855],
        [0.79, 0.855],
        [0.79, 0.72],
        [0.7, 0.72],
        [0.7, 0.665],
        [0.58, 0.665],
        [0.575, 0.648],
        [0.488, 0.648],
        [0.46, 0.665],
        [0.435, 0.646],
        [0.398, 0.648],
        [0.395, 0.665],
        [0.3, 0.665],
        [0.3, 0.855],
        [0.044, 0.855],
      ],
    ],
  },
  {
    id: "hallway-entryway",
    name: "Architectural Entryway Hallway",
    category: "Hallways",
    image: hallwayEntryway,
    wallType: "perspective",
    description:
      "Angled corridor wall with natural daylight falloff and a slim console table — showcases perspective wallpaper flow.",
    walls: [
      [
        [0.0, 0.0],
        [0.66, 0.282],
        [0.66, 0.655],
        [0.0, 1.0],
      ],
    ],
    clipMasks: [
      [
        [0.0, 0.0],
        [0.438, 0.0],
        [0.66, 0.282],
        [0.66, 0.655],
        [0.652, 0.66],
        [0.652, 0.614],
        [0.59, 0.612],
        [0.495, 0.658],
        [0.495, 0.875],
        [0.368, 1.0],
        [0.0, 1.0],
      ],
    ],
  },
];

/**
 * Future-ready data loader: currently returns the curated local rooms immediately,
 * and can seamlessly fetch admin-managed remote sample rooms in a future release.
 */
export async function getSampleRooms() {
  return rooms;
}
