// Identity documents a worker can use. The owner reviews them by hand before anyone is marked "verified".
// "national_id" is the national ID card of the worker's country (MyKad, NRIC, KTP, Emirates ID...).
export const ID_TYPES = [
  { id: "national_id", label: "National ID card" },
  { id: "driving_licence", label: "Driving licence" },
  { id: "passport", label: "Passport (photo page)" },
  { id: "voter_id", label: "Voter ID card (EPIC)", only: ["IN"] },
  { id: "pan", label: "PAN card", only: ["IN"] },
  { id: "aadhaar_masked", label: "Masked Aadhaar (first 8 digits hidden)", only: ["IN"] },
];

const NATIONAL_ID_NAME = {
  IN: "National ID card",
  MY: "MyKad (national ID)",
  SG: "NRIC / FIN card",
  ID: "KTP (national ID)",
  TH: "Thai national ID card",
  AE: "Emirates ID",
  GB: "Photo ID card / BRP",
  US: "State ID card",
  AU: "Photo ID card",
};

/** The documents that make sense in the worker's country, with country-specific names. */
export const idTypesFor = (countryCode) =>
  ID_TYPES.filter((t) => !t.only || t.only.includes(countryCode)).map((t) =>
    t.id === "national_id" ? { ...t, label: NATIONAL_ID_NAME[countryCode] || t.label } : t
  );

export const idLabel = (id) => ID_TYPES.find((t) => t.id === id)?.label || id || "ID";
