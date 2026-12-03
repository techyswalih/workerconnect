import { useEffect, useMemo, useState } from "react";
import { LanguageContext } from "./LanguageContextBase";
const translations = {
  en: {
    findWorkers: "Find workers", dashboard: "Dashboard", login: "Log in", signup: "Sign up", joinWorker: "Join as a worker", logout: "Log out", language: "Language", book: "Book a worker", search: "Search workers",
    workDescription: "Work description", estimatedHours: "Estimated working hours", appointmentDate: "Preferred appointment date", preferredTime: "Preferred time", priceOffer: "Your price offer (₹)", urgent: "Request urgent service", sendOffer: "Send offer", checkSlot: "Choose a date and time to check availability", checkingSlot: "Checking this time slot…", availableSlot: "Time slot available", unavailableSlot: "This time slot is already booked", notificationTitle: "Notifications", markAllRead: "Mark all read", noNotifications: "You're all caught up.", bookingAccepted: "Booking accepted", bookingRequest: "New booking request", bookingSubmitted: "Booking request submitted", rescheduled: "Appointment rescheduled", counteroffer: "Worker sent a counteroffer", bookingCancelled: "Booking cancelled", bookingDeclined: "Booking declined", newMessage: "New message", jobCompleted: "Job completed",
  },
  ml: {
    findWorkers: "തൊഴിലാളികളെ കണ്ടെത്തുക", dashboard: "ഡാഷ്ബോർഡ്", login: "ലോഗിൻ", signup: "സൈൻ അപ്പ്", joinWorker: "തൊഴിലാളിയായി ചേരുക", logout: "ലോഗ് ഔട്ട്", language: "ഭാഷ", book: "തൊഴിലാളിയെ ബുക്ക് ചെയ്യുക", search: "തൊഴിലാളികളെ തിരയുക",
    workDescription: "ജോലിയുടെ വിവരണം", estimatedHours: "ഏകദേശ ജോലി സമയം", appointmentDate: "ആവശ്യമായ തീയതി", preferredTime: "ആവശ്യമായ സമയം", priceOffer: "നിങ്ങളുടെ വില നിർദ്ദേശം (₹)", urgent: "അടിയന്തര സേവനം ആവശ്യപ്പെടുക", sendOffer: "നിർദ്ദേശം അയയ്ക്കുക", checkSlot: "ലഭ്യത പരിശോധിക്കാൻ തീയതിയും സമയവും തിരഞ്ഞെടുക്കുക", checkingSlot: "സമയം പരിശോധിക്കുന്നു…", availableSlot: "സമയം ലഭ്യമാണ്", unavailableSlot: "ഈ സമയം ഇതിനകം ബുക്ക് ചെയ്തിട്ടുണ്ട്", notificationTitle: "അറിയിപ്പുകൾ", markAllRead: "എല്ലാം വായിച്ചതായി അടയാളപ്പെടുത്തുക", noNotifications: "പുതിയ അറിയിപ്പുകളില്ല.", bookingAccepted: "ബുക്കിംഗ് അംഗീകരിച്ചു", bookingRequest: "പുതിയ ബുക്കിംഗ് അഭ്യർത്ഥന", bookingSubmitted: "ബുക്കിംഗ് അഭ്യർത്ഥന അയച്ചു", rescheduled: "അപ്പോയിന്റ്മെന്റ് മാറ്റി", counteroffer: "തൊഴിലാളി പുതിയ വില നിർദ്ദേശിച്ചു", bookingCancelled: "ബുക്കിംഗ് റദ്ദാക്കി", bookingDeclined: "ബുക്കിംഗ് നിരസിച്ചു", newMessage: "പുതിയ സന്ദേശം", jobCompleted: "ജോലി പൂർത്തിയായി",
  },
  hi: {
    findWorkers: "कामगार खोजें", dashboard: "डैशबोर्ड", login: "लॉग इन", signup: "साइन अप", joinWorker: "कामगार के रूप में जुड़ें", logout: "लॉग आउट", language: "भाषा", book: "कामगार बुक करें", search: "कामगार खोजें",
    workDescription: "काम का विवरण", estimatedHours: "अनुमानित कार्य घंटे", appointmentDate: "पसंदीदा तारीख", preferredTime: "पसंदीदा समय", priceOffer: "आपका मूल्य प्रस्ताव (₹)", urgent: "तत्काल सेवा का अनुरोध करें", sendOffer: "प्रस्ताव भेजें", checkSlot: "उपलब्धता जाँचने के लिए तारीख और समय चुनें", checkingSlot: "समय जाँचा जा रहा है…", availableSlot: "समय उपलब्ध है", unavailableSlot: "यह समय पहले से बुक है", notificationTitle: "सूचनाएँ", markAllRead: "सभी को पढ़ा हुआ चिह्नित करें", noNotifications: "कोई नई सूचना नहीं।", bookingAccepted: "बुकिंग स्वीकार की गई", bookingRequest: "नई बुकिंग का अनुरोध", bookingSubmitted: "बुकिंग अनुरोध भेजा गया", rescheduled: "अपॉइंटमेंट का समय बदला गया", counteroffer: "कामगार ने नया मूल्य प्रस्ताव भेजा", bookingCancelled: "बुकिंग रद्द की गई", bookingDeclined: "बुकिंग अस्वीकार की गई", newMessage: "नया संदेश", jobCompleted: "काम पूरा हुआ",
  },
};
export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState(() => { try { return localStorage.getItem("workerconnect-language") || "en"; } catch { return "en"; } });
  useEffect(() => { document.documentElement.lang = language; }, [language]);
  const changeLanguage = (next) => { setLanguage(next); try { localStorage.setItem("workerconnect-language", next); } catch { /* Keep the selection for this session. */ } };
  const value = useMemo(() => ({ language, setLanguage: changeLanguage, t: (key) => translations[language]?.[key] || translations.en[key] || key }), [language]);
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}
