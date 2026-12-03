const rules = [
  { category: "Plumber", keywords: ["tap", "faucet", "leak", "pipe", "bathroom", "toilet", "drain", "water"], label: "Plumbing service" },
  { category: "Electrician", keywords: ["switch", "socket", "wiring", "power", "light", "fan", "electric", "short circuit"], label: "Electrical service" },
  { category: "AC Technician", keywords: ["ac", "air conditioner", "cooling", "refrigerator", "fridge"], label: "Appliance & AC repair" },
  { category: "Cleaner", keywords: ["clean", "deep clean", "dust", "wash", "housekeeping"], label: "Cleaning service" },
  { category: "Mechanic", keywords: ["bike", "car", "engine", "vehicle", "puncture", "brake"], label: "Vehicle repair" },
  { category: "Carpenter", keywords: ["door", "wood", "furniture", "cabinet", "drawer", "bed"], label: "Carpentry service" },
];
export function recommendService(input = "") {
  const q = String(input).toLowerCase();
  const found = rules.find((rule) => rule.keywords.some((word) => q.includes(word)));
  return found || null;
}
