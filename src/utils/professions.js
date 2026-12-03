import {
  FaBolt,
  FaBoxOpen,
  FaBroom,
  FaBug,
  FaCarSide,
  FaFire,
  FaHammer,
  FaHardHat,
  FaKey,
  FaLeaf,
  FaMotorcycle,
  FaPaintRoller,
  FaPlug,
  FaSnowflake,
  FaSun,
  FaTools,
  FaTruck,
  FaTshirt,
  FaTv,
  FaUtensils,
  FaVideo,
  FaWrench,
} from "react-icons/fa";

export const TRADES = [
  // Skilled workers
  { id: "Electrician", sector: "skilled", icon: FaBolt, color: "#e8ab00", onColor: "#14110f", blurb: "Wiring, fans, switchboards, inverters" },
  { id: "Plumber", sector: "skilled", icon: FaWrench, color: "#a8833f", onColor: "#fff", blurb: "Leaks, taps, pumps, bathroom fittings" },
  { id: "Carpenter", sector: "skilled", icon: FaHammer, color: "#9a6b3f", onColor: "#fff", blurb: "Doors, wardrobes, repairs, furniture" },
  { id: "Painter", sector: "skilled", icon: FaPaintRoller, color: "#c4452f", onColor: "#fff", blurb: "Interior and exterior painting" },
  { id: "Mason", sector: "skilled", icon: FaHardHat, color: "#8a6d3b", onColor: "#fff", blurb: "Brickwork, plastering, tiling" },
  { id: "Welder", sector: "skilled", icon: FaFire, color: "#d9622b", onColor: "#fff", blurb: "Gates, grills, fabrication" },
  { id: "AC Technician", sector: "skilled", icon: FaSnowflake, color: "#3b7dd8", onColor: "#fff", blurb: "Servicing, gas refill, installation" },
  { id: "Appliance Repair", sector: "skilled", icon: FaPlug, color: "#6a7fd1", onColor: "#fff", blurb: "Fridge, washing machine, microwave" },
  { id: "TV Technician", sector: "skilled", icon: FaTv, color: "#4f6d7a", onColor: "#fff", blurb: "TV, set-top box, home theatre" },
  { id: "CCTV Technician", sector: "skilled", icon: FaVideo, color: "#566b70", onColor: "#fff", blurb: "Cameras, alarms, security systems" },
  { id: "Solar Technician", sector: "skilled", icon: FaSun, color: "#e0a800", onColor: "#14110f", blurb: "Solar panels and water heaters" },
  { id: "Locksmith", sector: "skilled", icon: FaKey, color: "#8c8c8c", onColor: "#14110f", blurb: "Locks, keys, door security" },
  // Home & local services
  { id: "Cleaner", sector: "home", icon: FaBroom, color: "#5f8a2f", onColor: "#fff", blurb: "Home, kitchen and deep cleaning" },
  { id: "Laundry & Ironing", sector: "home", icon: FaTshirt, color: "#7a5fb0", onColor: "#fff", blurb: "Washing, ironing, dry cleaning" },
  { id: "Pest Control", sector: "home", icon: FaBug, color: "#a04a4a", onColor: "#fff", blurb: "Termites, cockroaches, rodents" },
  { id: "Car Wash", sector: "home", icon: FaCarSide, color: "#3b7dd8", onColor: "#fff", blurb: "Car and bike washing at home" },
  { id: "Cook", sector: "home", icon: FaUtensils, color: "#c4752f", onColor: "#fff", blurb: "Home cooks and event cooks" },
  { id: "Gardener", sector: "home", icon: FaLeaf, color: "#3f8a4f", onColor: "#fff", blurb: "Lawns, plants, garden care" },
  { id: "Driver", sector: "home", icon: FaCarSide, color: "#566b70", onColor: "#fff", blurb: "Personal and outstation drivers" },
  // Delivery & moving
  { id: "Bike Delivery", sector: "delivery", icon: FaMotorcycle, color: "#e8ab00", onColor: "#14110f", blurb: "Parcels and documents across town" },
  { id: "Mini Truck", sector: "delivery", icon: FaTruck, color: "#8a6d3b", onColor: "#fff", blurb: "Bulk goods and furniture" },
  { id: "Home Shifting", sector: "delivery", icon: FaBoxOpen, color: "#a8833f", onColor: "#fff", blurb: "Packing, loading and moving" },
];

/** The divisions of the marketplace, like Skilled Workers / Home Services / Delivery. */
const FaToolbox = FaTools;
const FaBuilding = FaBroom;
export const SECTORS = [
  { id: "skilled", label: "Skilled Workers", icon: FaToolbox, blurb: "Electricians, plumbers, technicians and builders for repairs and installations." },
  { id: "home", label: "Home & Local Services", icon: FaBuilding, blurb: "Cleaning, laundry, cooking, car wash, gardening and everyday help." },
  { id: "delivery", label: "Delivery & Moving", icon: FaTruck, blurb: "Bike parcels, mini trucks and home shifting from nearby partners." },
];

export const tradesIn = (sectorId) => TRADES.filter((t) => t.sector === sectorId);

const OTHER = { id: "Other", icon: FaTools, color: "#566b70", onColor: "#fff", blurb: "" };

/** Match free-text professions ("plumber", "Electrician ") to a trade style. */
export function getTrade(profession = "") {
  const p = String(profession).trim().toLowerCase();
  if (!p) return OTHER;
  const hit = TRADES.find((t) => {
    const id = t.id.toLowerCase();
    return id === p || p.includes(id) || id.includes(p);
  });
  return hit || { ...OTHER, id: profession };
}
