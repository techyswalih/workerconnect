import { createContext, useContext } from "react";

export const LanguageContext = createContext(null);

export const useLanguage = () => useContext(LanguageContext) || {
  language: "en",
  setLanguage: () => {},
  t: (key) => key,
};
