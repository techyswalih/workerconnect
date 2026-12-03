/**
 * Global Country, Currency, Timezone, Payment Rail & ID Verification Registry
 * Supports all 195+ countries worldwide, with Malaysia (MY / MYR / Asia/Kuala_Lumpur) as default.
 */

const COUNTRY_TUPLES = [
  // [code, name, flag, currency, symbol, timezone, dialCode, rateFromMYR, platformFee, lat, lng, region]
  ["MY", "Malaysia", "🇲🇾", "MYR", "RM", "Asia/Kuala_Lumpur", "+60", 1, 5, 3.1390, 101.6869, "ASEAN"],
  ["SG", "Singapore", "🇸🇬", "SGD", "S$", "Asia/Singapore", "+65", 0.30, 2, 1.3521, 103.8198, "ASEAN"],
  ["IN", "India", "🇮🇳", "INR", "₹", "Asia/Kolkata", "+91", 22.39, 20, 11.2588, 75.7804, "South Asia"],
  ["ID", "Indonesia", "🇮🇩", "IDR", "Rp", "Asia/Jakarta", "+62", 3650, 15000, -6.2088, 106.8456, "ASEAN"],
  ["TH", "Thailand", "🇹🇭", "THB", "฿", "Asia/Bangkok", "+66", 7.80, 40, 13.7563, 100.5018, "ASEAN"],
  ["PH", "Philippines", "🇵🇭", "PHP", "₱", "Asia/Manila", "+63", 13.10, 65, 14.5995, 120.9842, "ASEAN"],
  ["VN", "Vietnam", "🇻🇳", "VND", "₫", "Asia/Ho_Chi_Minh", "+84", 5750, 30000, 10.8231, 106.6297, "ASEAN"],
  ["BN", "Brunei", "🇧🇳", "BND", "B$", "Asia/Brunei", "+673", 0.30, 2, 4.9031, 114.9398, "ASEAN"],
  ["KH", "Cambodia", "🇰🇭", "KHR", "៛", "Asia/Phnom_Penh", "+855", 920, 4500, 11.5564, 104.9282, "ASEAN"],
  ["LA", "Laos", "🇱🇦", "LAK", "₭", "Asia/Vientiane", "+856", 4950, 25000, 17.9757, 102.6331, "ASEAN"],
  ["MM", "Myanmar", "🇲🇲", "MMK", "Ks", "Asia/Yangon", "+95", 475, 2500, 16.8409, 96.1735, "ASEAN"],
  ["TL", "Timor-Leste", "🇹🇱", "USD", "$", "Asia/Dili", "+670", 0.23, 1, -8.5569, 125.5603, "ASEAN"],
  ["AE", "United Arab Emirates", "🇦🇪", "AED", "AED", "Asia/Dubai", "+971", 0.83, 5, 25.2048, 55.2708, "Middle East"],
  ["SA", "Saudi Arabia", "🇸🇦", "SAR", "SAR", "Asia/Riyadh", "+966", 0.85, 5, 24.7136, 46.6753, "Middle East"],
  ["QA", "Qatar", "🇶🇦", "QAR", "QAR", "Asia/Qatar", "+974", 0.82, 5, 25.2854, 51.5310, "Middle East"],
  ["KW", "Kuwait", "🇰🇼", "KWD", "KD", "Asia/Kuwait", "+965", 0.07, 1, 29.3759, 47.9774, "Middle East"],
  ["BH", "Bahrain", "🇧🇭", "BHD", "BD", "Asia/Bahrain", "+973", 0.085, 1, 26.2285, 50.5860, "Middle East"],
  ["OM", "Oman", "🇴🇲", "OMR", "OMR", "Asia/Muscat", "+968", 0.087, 1, 23.5880, 58.3829, "Middle East"],
  ["US", "United States", "🇺🇸", "USD", "$", "America/New_York", "+1", 0.23, 2, 40.7128, -74.0060, "Americas"],
  ["GB", "United Kingdom", "🇬🇧", "GBP", "£", "Europe/London", "+44", 0.18, 2, 51.5074, -0.1278, "Europe"],
  ["AU", "Australia", "🇦🇺", "AUD", "A$", "Australia/Sydney", "+61", 0.35, 3, -33.8688, 151.2093, "Oceania"],
  ["NZ", "New Zealand", "🇳🇿", "NZD", "NZ$", "Pacific/Auckland", "+64", 0.38, 3, -36.8509, 174.7645, "Oceania"],
  ["CA", "Canada", "🇨🇦", "CAD", "C$", "America/Toronto", "+1", 0.31, 3, 43.6532, -79.3832, "Americas"],
  ["JP", "Japan", "🇯🇵", "JPY", "¥", "Asia/Tokyo", "+81", 34.50, 200, 35.6762, 139.6503, "East Asia"],
  ["KR", "South Korea", "🇰🇷", "KRW", "₩", "Asia/Seoul", "+82", 310, 1500, 37.5665, 126.9780, "East Asia"],
  ["CN", "China", "🇨🇳", "CNY", "¥", "Asia/Shanghai", "+86", 1.62, 8, 31.2304, 121.4737, "East Asia"],
  ["HK", "Hong Kong", "🇭🇰", "HKD", "HK$", "Asia/Hong_Kong", "+852", 1.76, 10, 22.3193, 114.1694, "East Asia"],
  ["TW", "Taiwan", "🇹🇼", "TWD", "NT$", "Asia/Taipei", "+886", 7.25, 35, 25.0330, 121.5654, "East Asia"],
  ["AF", "Afghanistan", "🇦🇫", "AFN", "؋", "Asia/Kabul", "+93", 16.0, 80, 34.5553, 69.2075, "Asia"],
  ["AL", "Albania", "🇦🇱", "ALL", "L", "Europe/Tirane", "+355", 21.0, 100, 41.3275, 19.8187, "Europe"],
  ["DZ", "Algeria", "🇩🇿", "DZD", "DA", "Africa/Algiers", "+213", 30.5, 150, 36.7538, 3.0588, "Africa"],
  ["AD", "Andorra", "🇦🇩", "EUR", "€", "Europe/Andorra", "+376", 0.21, 2, 42.5063, 1.5218, "Europe"],
  ["AO", "Angola", "🇦🇴", "AOA", "Kz", "Africa/Luanda", "+244", 205, 1000, -8.8390, 13.2894, "Africa"],
  ["AG", "Antigua and Barbuda", "🇦🇬", "XCD", "EC$", "America/Antigua", "+1-268", 0.61, 3, 17.1274, -61.8468, "Americas"],
  ["AR", "Argentina", "🇦🇷", "ARS", "AR$", "America/Argentina/Buenos_Aires", "+54", 225, 1100, -34.6037, -58.3816, "Americas"],
  ["AM", "Armenia", "🇦🇲", "AMD", "֏", "Asia/Yerevan", "+374", 88, 450, 40.1792, 44.4991, "Asia"],
  ["AT", "Austria", "🇦🇹", "EUR", "€", "Europe/Vienna", "+43", 0.21, 2, 48.2082, 16.3738, "Europe"],
  ["AZ", "Azerbaijan", "🇦🇿", "AZN", "₼", "Asia/Baku", "+994", 0.38, 2, 40.4093, 49.8671, "Asia"],
  ["BS", "Bahamas", "🇧🇸", "BSD", "B$", "America/Nassau", "+1-242", 0.23, 2, 25.0443, -77.3504, "Americas"],
  ["BD", "Bangladesh", "🇧🇩", "BDT", "৳", "Asia/Dhaka", "+880", 27.0, 135, 23.8103, 90.4125, "South Asia"],
  ["BB", "Barbados", "🇧🇧", "BBD", "Bds$", "America/Barbados", "+1-246", 0.45, 2, 13.1939, -59.5432, "Americas"],
  ["BY", "Belarus", "🇧🇾", "BYN", "Br", "Europe/Minsk", "+375", 0.74, 4, 53.9006, 27.5590, "Europe"],
  ["BE", "Belgium", "🇧🇪", "EUR", "€", "Europe/Brussels", "+32", 0.21, 2, 50.8503, 4.3517, "Europe"],
  ["BZ", "Belize", "🇧🇿", "BZD", "BZ$", "America/Belize", "+501", 0.45, 2, 17.5046, -88.1962, "Americas"],
  ["BJ", "Benin", "🇧🇯", "XOF", "CFA", "Africa/Porto-Novo", "+229", 138, 700, 6.3703, 2.3912, "Africa"],
  ["BT", "Bhutan", "🇧🇹", "BTN", "Nu.", "Asia/Thimphu", "+975", 19.0, 95, 27.4728, 89.6390, "South Asia"],
  ["BO", "Bolivia", "🇧🇴", "BOB", "Bs.", "America/La_Paz", "+591", 1.56, 8, -16.4897, -68.1193, "Americas"],
  ["BA", "Bosnia and Herzegovina", "🇧🇦", "BAM", "KM", "Europe/Sarajevo", "+387", 0.41, 2, 43.8563, 18.4131, "Europe"],
  ["BW", "Botswana", "🇧🇼", "BWP", "P", "Africa/Gaborone", "+267", 3.10, 15, -24.6282, 25.9231, "Africa"],
  ["BR", "Brazil", "🇧🇷", "BRL", "R$", "America/Sao_Paulo", "+55", 1.28, 6, -23.5505, -46.6333, "Americas"],
  ["BG", "Bulgaria", "🇧🇬", "BGN", "лв", "Europe/Sofia", "+359", 0.41, 2, 42.6977, 23.3219, "Europe"],
  ["BF", "Burkina Faso", "🇧🇫", "XOF", "CFA", "Africa/Ouagadougou", "+226", 138, 700, 12.3714, -1.5197, "Africa"],
  ["BI", "Burundi", "🇧🇮", "BIF", "FBu", "Africa/Bujumbura", "+257", 650, 3200, -3.3614, 29.3599, "Africa"],
  ["CV", "Cabo Verde", "🇨🇻", "CVE", "Esc", "Atlantic/Cape_Verde", "+238", 23.2, 115, 14.9330, -23.5133, "Africa"],
  ["CM", "Cameroon", "🇨🇲", "XAF", "FCFA", "Africa/Douala", "+237", 138, 700, 4.0511, 9.7679, "Africa"],
  ["CF", "Central African Republic", "🇨🇫", "XAF", "FCFA", "Africa/Bangui", "+236", 138, 700, 4.3947, 18.5582, "Africa"],
  ["TD", "Chad", "🇹🇩", "XAF", "FCFA", "Africa/Ndjamena", "+235", 138, 700, 12.1348, 15.0557, "Africa"],
  ["CL", "Chile", "🇨🇱", "CLP", "CLP$", "America/Santiago", "+56", 215, 1000, -33.4489, -70.6693, "Americas"],
  ["CO", "Colombia", "🇨🇴", "COP", "COL$", "America/Bogota", "+57", 950, 4500, 4.7110, -74.0721, "Americas"],
  ["KM", "Comoros", "🇰🇲", "KMF", "CF", "Indian/Comoro", "+269", 103, 500, -11.7172, 43.2473, "Africa"],
  ["CG", "Congo", "🇨🇬", "XAF", "FCFA", "Africa/Brazzaville", "+242", 138, 700, -4.2634, 15.2429, "Africa"],
  ["CD", "Congo (DRC)", "🇨🇩", "CDF", "FC", "Africa/Kinshasa", "+243", 640, 3200, -4.4419, 15.2663, "Africa"],
  ["CR", "Costa Rica", "🇨🇷", "CRC", "₡", "America/Costa_Rica", "+506", 116, 580, 9.9281, -84.0907, "Americas"],
  ["CI", "Côte d'Ivoire", "🇨🇮", "XOF", "CFA", "Africa/Abidjan", "+225", 138, 700, 5.3600, -4.0083, "Africa"],
  ["HR", "Croatia", "🇭🇷", "EUR", "€", "Europe/Zagreb", "+385", 0.21, 2, 45.8150, 15.9819, "Europe"],
  ["CU", "Cuba", "🇨🇺", "CUP", "$MN", "America/Havana", "+53", 5.4, 25, 23.1136, -82.3666, "Americas"],
  ["CY", "Cyprus", "🇨🇾", "EUR", "€", "Asia/Nicosia", "+357", 0.21, 2, 35.1856, 33.3823, "Europe"],
  ["CZ", "Czechia", "🇨🇿", "CZK", "Kč", "Europe/Prague", "+420", 5.3, 25, 50.0755, 14.4378, "Europe"],
  ["DK", "Denmark", "🇩🇰", "DKK", "kr", "Europe/Copenhagen", "+45", 1.56, 8, 55.6761, 12.5683, "Europe"],
  ["DJ", "Djibouti", "🇩🇯", "DJF", "Fdj", "Africa/Djibouti", "+253", 40.2, 200, 11.8251, 42.5903, "Africa"],
  ["DM", "Dominica", "🇩🇲", "XCD", "EC$", "America/Dominica", "+1-767", 0.61, 3, 15.3092, -61.3794, "Americas"],
  ["DO", "Dominican Republic", "🇩🇴", "DOP", "RD$", "America/Santo_Domingo", "+1-809", 13.6, 70, 18.4861, -69.9312, "Americas"],
  ["EC", "Ecuador", "🇪🇨", "USD", "$", "America/Guayaquil", "+593", 0.23, 2, -0.1807, -78.4678, "Americas"],
  ["EG", "Egypt", "🇪🇬", "EGP", "E£", "Africa/Cairo", "+20", 11.1, 55, 30.0444, 31.2357, "Africa"],
  ["SV", "El Salvador", "🇸🇻", "USD", "$", "America/El_Salvador", "+503", 0.23, 2, 13.6929, -89.2182, "Americas"],
  ["GQ", "Equatorial Guinea", "🇬🇶", "XAF", "FCFA", "Africa/Malabo", "+240", 138, 700, 3.7504, 8.7371, "Africa"],
  ["ER", "Eritrea", "🇪🇷", "ERN", "Nfk", "Africa/Asmara", "+291", 3.4, 17, 15.3229, 38.9251, "Africa"],
  ["EE", "Estonia", "🇪🇪", "EUR", "€", "Europe/Tallinn", "+372", 0.21, 2, 59.4370, 24.7536, "Europe"],
  ["SZ", "Eswatini", "🇸🇿", "SZL", "E", "Africa/Mbabane", "+268", 4.1, 20, -26.3054, 31.1367, "Africa"],
  ["ET", "Ethiopia", "🇪🇹", "ETB", "Br", "Africa/Addis_Ababa", "+251", 27.5, 140, 9.0320, 38.7469, "Africa"],
  ["FJ", "Fiji", "🇫🇯", "FJD", "FJ$", "Pacific/Fiji", "+679", 0.51, 3, -18.1416, 178.4419, "Oceania"],
  ["FI", "Finland", "🇫🇮", "EUR", "€", "Europe/Helsinki", "+358", 0.21, 2, 60.1699, 24.9384, "Europe"],
  ["FR", "France", "🇫🇷", "EUR", "€", "Europe/Paris", "+33", 0.21, 2, 48.8566, 2.3522, "Europe"],
  ["GA", "Gabon", "🇬🇦", "XAF", "FCFA", "Africa/Libreville", "+241", 138, 700, 0.4162, 9.4673, "Africa"],
  ["GM", "Gambia", "🇬🇲", "GMD", "D", "Africa/Banjul", "+220", 15.8, 80, 13.4549, -16.5790, "Africa"],
  ["GE", "Georgia", "🇬🇪", "GEL", "₾", "Asia/Tbilisi", "+995", 0.62, 3, 41.7151, 44.8271, "Asia"],
  ["DE", "Germany", "🇩🇪", "EUR", "€", "Europe/Berlin", "+49", 0.21, 2, 52.5200, 13.4050, "Europe"],
  ["GH", "Ghana", "🇬🇭", "GHS", "GH₵", "Africa/Accra", "+233", 3.55, 18, 5.6037, -0.1870, "Africa"],
  ["GR", "Greece", "🇬🇷", "EUR", "€", "Europe/Athens", "+30", 0.21, 2, 37.9838, 23.7275, "Europe"],
  ["GD", "Grenada", "🇬🇩", "XCD", "EC$", "America/Grenada", "+1-473", 0.61, 3, 12.0561, -61.7488, "Americas"],
  ["GT", "Guatemala", "🇬🇹", "GTQ", "Q", "America/Guatemala", "+502", 1.75, 9, 14.6349, -90.5069, "Americas"],
  ["GN", "Guinea", "🇬🇳", "GNF", "FG", "Africa/Conakry", "+224", 1950, 9500, 9.6412, -13.5784, "Africa"],
  ["GW", "Guinea-Bissau", "🇬🇼", "XOF", "CFA", "Africa/Bissau", "+245", 138, 700, 11.8817, -15.6178, "Africa"],
  ["GY", "Guyana", "🇬🇾", "GYD", "G$", "America/Guyana", "+592", 47.3, 235, 6.8013, -58.1551, "Americas"],
  ["HT", "Haiti", "🇭🇹", "HTG", "G", "America/Port-au-Prince", "+509", 29.8, 150, 18.5944, -72.3074, "Americas"],
  ["HN", "Honduras", "🇭🇳", "HNL", "L", "America/Tegucigalpa", "+504", 5.65, 28, 14.0723, -87.1921, "Americas"],
  ["HU", "Hungary", "🇭🇺", "HUF", "Ft", "Europe/Budapest", "+36", 84.5, 420, 47.4979, 19.0402, "Europe"],
  ["IS", "Iceland", "🇮🇸", "ISK", "kr", "Atlantic/Reykjavik", "+354", 31.2, 155, 64.1466, -21.9426, "Europe"],
  ["IR", "Iran", "🇮🇷", "IRR", "﷼", "Asia/Tehran", "+98", 9500, 45000, 35.6892, 51.3890, "Middle East"],
  ["IQ", "Iraq", "🇮🇶", "IQD", "ع.د", "Asia/Baghdad", "+964", 296, 1500, 33.3152, 44.3661, "Middle East"],
  ["IE", "Ireland", "🇮🇪", "EUR", "€", "Europe/Dublin", "+353", 0.21, 2, 53.3498, -6.2603, "Europe"],
  ["IL", "Israel", "🇮🇱", "ILS", "₪", "Asia/Jerusalem", "+972", 0.84, 4, 31.7683, 35.2137, "Middle East"],
  ["IT", "Italy", "🇮🇹", "EUR", "€", "Europe/Rome", "+39", 0.21, 2, 41.9028, 12.4964, "Europe"],
  ["JM", "Jamaica", "🇯🇲", "JMD", "J$", "America/Jamaica", "+1-876", 35.6, 180, 18.0179, -76.8099, "Americas"],
  ["JO", "Jordan", "🇯🇴", "JOD", "JD", "Asia/Amman", "+962", 0.16, 1, 31.9454, 35.9284, "Middle East"],
  ["KZ", "Kazakhstan", "🇰🇿", "KZT", "₸", "Asia/Almaty", "+7", 110, 550, 43.2220, 76.8512, "Asia"],
  ["KE", "Kenya", "🇰🇪", "KES", "KSh", "Africa/Nairobi", "+254", 29.2, 145, -1.2921, 36.8219, "Africa"],
  ["KI", "Kiribati", "🇰🇮", "AUD", "A$", "Pacific/Tarawa", "+686", 0.35, 3, 1.3382, 173.0176, "Oceania"],
  ["KP", "North Korea", "🇰🇵", "KPW", "₩", "Asia/Pyongyang", "+850", 203, 1000, 39.0392, 125.7625, "East Asia"],
  ["KG", "Kyrgyzstan", "🇰🇬", "KGS", "с", "Asia/Bishkek", "+996", 19.6, 100, 42.8746, 74.5698, "Asia"],
  ["LV", "Latvia", "🇱🇻", "EUR", "€", "Europe/Riga", "+371", 0.21, 2, 56.9496, 24.1052, "Europe"],
  ["LB", "Lebanon", "🇱🇧", "LBP", "L£", "Asia/Beirut", "+961", 20200, 100000, 33.8938, 35.5018, "Middle East"],
  ["LS", "Lesotho", "🇱🇸", "LSL", "L", "Africa/Maseru", "+266", 4.1, 20, -29.3167, 27.4833, "Africa"],
  ["LR", "Liberia", "🇱🇷", "LRD", "L$", "Africa/Monrovia", "+231", 43.5, 215, 6.3156, -10.8074, "Africa"],
  ["LY", "Libya", "🇱🇾", "LYD", "LD", "Africa/Tripoli", "+218", 1.10, 5, 32.8872, 13.1913, "Africa"],
  ["LI", "Liechtenstein", "🇱🇮", "CHF", "CHF", "Europe/Vaduz", "+423", 0.20, 2, 47.1410, 9.5209, "Europe"],
  ["LT", "Lithuania", "🇱🇹", "EUR", "€", "Europe/Vilnius", "+370", 0.21, 2, 54.6872, 25.2797, "Europe"],
  ["LU", "Luxembourg", "🇱🇺", "EUR", "€", "Europe/Luxembourg", "+352", 0.21, 2, 49.6116, 6.1319, "Europe"],
  ["MG", "Madagascar", "🇲🇬", "MGA", "Ar", "Indian/Antananarivo", "+261", 1030, 5000, -18.8792, 47.5079, "Africa"],
  ["MW", "Malawi", "🇲🇼", "MWK", "MK", "Africa/Blantyre", "+265", 392, 1950, -13.9626, 33.7741, "Africa"],
  ["MV", "Maldives", "🇲🇻", "MVR", "Rf", "Indian/Maldives", "+960", 3.48, 18, 4.1755, 73.5093, "South Asia"],
  ["ML", "Mali", "🇲🇱", "XOF", "CFA", "Africa/Bamako", "+223", 138, 700, 12.6392, -8.0029, "Africa"],
  ["MT", "Malta", "🇲🇹", "EUR", "€", "Europe/Malta", "+356", 0.21, 2, 35.8989, 14.5146, "Europe"],
  ["MH", "Marshall Islands", "🇲🇭", "USD", "$", "Pacific/Majuro", "+692", 0.23, 2, 7.1164, 171.1858, "Oceania"],
  ["MR", "Mauritania", "🇲🇷", "MRU", "UM", "Africa/Nouakchott", "+222", 8.95, 45, 18.0735, -15.9582, "Africa"],
  ["MU", "Mauritius", "🇲🇺", "MUR", "₨", "Indian/Mauritius", "+230", 10.4, 50, -20.1609, 57.5012, "Africa"],
  ["MX", "Mexico", "🇲🇽", "MXN", "Mex$", "America/Mexico_City", "+52", 4.55, 22, 19.4326, -99.1332, "Americas"],
  ["FM", "Micronesia", "🇫🇲", "USD", "$", "Pacific/Pohnpei", "+691", 0.23, 2, 6.9248, 158.1610, "Oceania"],
  ["MD", "Moldova", "🇲🇩", "MDL", "L", "Europe/Chisinau", "+373", 4.05, 20, 47.0105, 28.8638, "Europe"],
  ["MC", "Monaco", "🇲🇨", "EUR", "€", "Europe/Monaco", "+377", 0.21, 2, 43.7384, 7.4246, "Europe"],
  ["MN", "Mongolia", "🇲🇳", "MNT", "₮", "Asia/Ulaanbaatar", "+976", 770, 3800, 47.8864, 106.9057, "East Asia"],
  ["ME", "Montenegro", "🇲🇪", "EUR", "€", "Europe/Podgorica", "+382", 0.21, 2, 42.4304, 19.2594, "Europe"],
  ["MA", "Morocco", "🇲🇦", "MAD", "DH", "Africa/Casablanca", "+212", 2.25, 11, 33.5731, -7.5898, "Africa"],
  ["MZ", "Mozambique", "🇲🇿", "MZN", "MT", "Africa/Maputo", "+258", 14.4, 72, -25.9692, 32.5732, "Africa"],
  ["NA", "Namibia", "🇳🇦", "NAD", "N$", "Africa/Windhoek", "+264", 4.1, 20, -22.5609, 17.0658, "Africa"],
  ["NR", "Nauru", "🇳🇷", "AUD", "A$", "Pacific/Nauru", "+674", 0.35, 3, -0.5228, 166.9315, "Oceania"],
  ["NP", "Nepal", "🇳🇵", "NPR", "रू", "Asia/Kathmandu", "+977", 30.4, 150, 27.7172, 85.3240, "South Asia"],
  ["NL", "Netherlands", "🇳🇱", "EUR", "€", "Europe/Amsterdam", "+31", 0.21, 2, 52.3676, 4.9041, "Europe"],
  ["NI", "Nicaragua", "🇳🇮", "NIO", "C$", "America/Managua", "+505", 8.3, 42, 12.1149, -86.2362, "Americas"],
  ["NE", "Niger", "🇳🇪", "XOF", "CFA", "Africa/Niamey", "+227", 138, 700, 13.5116, 2.1254, "Africa"],
  ["NG", "Nigeria", "🇳🇬", "NGN", "₦", "Africa/Lagos", "+234", 365, 1800, 6.5244, 3.3792, "Africa"],
  ["MK", "North Macedonia", "🇲🇰", "MKD", "ден", "Europe/Skopje", "+389", 12.9, 65, 41.9981, 21.4254, "Europe"],
  ["NO", "Norway", "🇳🇴", "NOK", "kr", "Europe/Oslo", "+47", 2.48, 12, 59.9139, 10.7522, "Europe"],
  ["PK", "Pakistan", "🇵🇰", "PKR", "Rs", "Asia/Karachi", "+92", 63.0, 315, 24.8607, 67.0011, "South Asia"],
  ["PW", "Palau", "🇵🇼", "USD", "$", "Pacific/Palau", "+680", 0.23, 2, 7.5150, 134.5825, "Oceania"],
  ["PS", "Palestine", "🇵🇸", "ILS", "₪", "Asia/Hebron", "+970", 0.84, 4, 31.9522, 35.2332, "Middle East"],
  ["PA", "Panama", "🇵🇦", "PAB", "B/.", "America/Panama", "+507", 0.23, 2, 8.9824, -79.5199, "Americas"],
  ["PG", "Papua New Guinea", "🇵🇬", "PGK", "K", "Pacific/Port_Moresby", "+675", 0.89, 4, -9.4438, 147.1803, "Oceania"],
  ["PY", "Paraguay", "🇵🇾", "PYG", "₲", "America/Asuncion", "+595", 1760, 8800, -25.2637, -57.5759, "Americas"],
  ["PE", "Peru", "🇵🇪", "PEN", "S/", "America/Lima", "+51", 0.85, 4, -12.0464, -77.0428, "Americas"],
  ["PL", "Poland", "🇵🇱", "PLN", "zł", "Europe/Warsaw", "+48", 0.91, 5, 52.2297, 21.0122, "Europe"],
  ["PT", "Portugal", "🇵🇹", "EUR", "€", "Europe/Lisbon", "+351", 0.21, 2, 38.7223, -9.1393, "Europe"],
  ["RO", "Romania", "🇷🇴", "RON", "lei", "Europe/Bucharest", "+40", 1.04, 5, 44.4268, 26.1025, "Europe"],
  ["RU", "Russia", "🇷🇺", "RUB", "₽", "Europe/Moscow", "+7", 21.8, 110, 55.7558, 37.6173, "Europe"],
  ["RW", "Rwanda", "🇷🇼", "RWF", "FRw", "Africa/Kigali", "+250", 308, 1500, -1.9403, 29.8739, "Africa"],
  ["KN", "Saint Kitts and Nevis", "🇰🇳", "XCD", "EC$", "America/St_Kitts", "+1-869", 0.61, 3, 17.3026, -62.7177, "Americas"],
  ["LC", "Saint Lucia", "🇱🇨", "XCD", "EC$", "America/St_Lucia", "+1-758", 0.61, 3, 13.9094, -60.9789, "Americas"],
  ["VC", "Saint Vincent and the Grenadines", "🇻🇨", "XCD", "EC$", "America/St_Vincent", "+1-784", 0.61, 3, 13.2528, -61.1971, "Americas"],
  ["WS", "Samoa", "🇼🇸", "WST", "WS$", "Pacific/Apia", "+685", 0.63, 3, -13.8507, -171.7514, "Oceania"],
  ["SM", "San Marino", "🇸🇲", "EUR", "€", "Europe/San_Marino", "+378", 0.21, 2, 43.9424, 12.4578, "Europe"],
  ["ST", "Sao Tome and Principe", "🇸🇹", "STN", "Db", "Africa/Sao_Tome", "+239", 5.15, 25, 0.1864, 6.6131, "Africa"],
  ["SN", "Senegal", "🇸🇳", "XOF", "CFA", "Africa/Dakar", "+221", 138, 700, 14.7167, -17.4677, "Africa"],
  ["RS", "Serbia", "🇷🇸", "RSD", "din.", "Europe/Belgrade", "+381", 24.6, 120, 44.7866, 20.4489, "Europe"],
  ["SC", "Seychelles", "🇸🇨", "SCR", "₨", "Indian/Mahe", "+248", 3.15, 15, -4.6796, 55.4920, "Africa"],
  ["SL", "Sierra Leone", "🇸🇱", "SLE", "Le", "Africa/Freetown", "+232", 5.1, 25, 8.4657, -13.2317, "Africa"],
  ["SK", "Slovakia", "🇸🇰", "EUR", "€", "Europe/Bratislava", "+421", 0.21, 2, 48.1486, 17.1077, "Europe"],
  ["SI", "Slovenia", "🇸🇮", "EUR", "€", "Europe/Ljubljana", "+386", 0.21, 2, 46.0569, 14.5058, "Europe"],
  ["SB", "Solomon Islands", "🇸🇧", "SBD", "SI$", "Pacific/Guadalcanal", "+677", 1.9, 10, -9.4456, 159.9729, "Oceania"],
  ["SO", "Somalia", "🇸🇴", "SOS", "Sh.So.", "Africa/Mogadishu", "+252", 129, 650, 2.0469, 45.3182, "Africa"],
  ["ZA", "South Africa", "🇿🇦", "ZAR", "R", "Africa/Johannesburg", "+27", 4.10, 20, -26.2041, 28.0473, "Africa"],
  ["SS", "South Sudan", "🇸🇸", "SSP", "SS£", "Africa/Juba", "+211", 690, 3400, 4.8594, 31.5713, "Africa"],
  ["ES", "Spain", "🇪🇸", "EUR", "€", "Europe/Madrid", "+34", 0.21, 2, 40.4168, -3.7038, "Europe"],
  ["LK", "Sri Lanka", "🇱🇰", "LKR", "Rs", "Asia/Colombo", "+94", 66.5, 330, 6.9271, 79.8612, "South Asia"],
  ["SD", "Sudan", "🇸🇩", "SDG", "ج.س.", "Africa/Khartoum", "+249", 136, 680, 15.5007, 32.5599, "Africa"],
  ["SR", "Suriname", "🇸🇷", "SRD", "$", "America/Paramaribo", "+597", 7.9, 40, 5.8520, -55.2038, "Americas"],
  ["SE", "Sweden", "🇸🇪", "SEK", "kr", "Europe/Stockholm", "+46", 2.40, 12, 59.3293, 18.0686, "Europe"],
  ["CH", "Switzerland", "🇨🇭", "CHF", "CHF", "Europe/Zurich", "+41", 0.20, 2, 47.3769, 8.5417, "Europe"],
  ["SY", "Syria", "🇸🇾", "SYP", "£S", "Asia/Damascus", "+963", 2940, 14500, 33.5138, 36.2765, "Middle East"],
  ["TJ", "Tajikistan", "🇹🇯", "TJS", "SM", "Asia/Dushanbe", "+992", 2.40, 12, 38.5598, 68.7870, "Asia"],
  ["TZ", "Tanzania", "🇹🇿", "TZS", "TSh", "Africa/Dar_es_Salaam", "+255", 615, 3000, -6.7924, 39.2083, "Africa"],
  ["TG", "Togo", "🇹🇬", "XOF", "CFA", "Africa/Lome", "+228", 138, 700, 6.1256, 1.2254, "Africa"],
  ["TO", "Tonga", "🇹🇴", "TOP", "T$", "Pacific/Tongatapu", "+676", 0.53, 3, -21.1393, -175.2049, "Oceania"],
  ["TT", "Trinidad and Tobago", "🇹🇹", "TTD", "TT$", "America/Port_of_Spain", "+1-868", 1.53, 8, 10.6918, -61.2225, "Americas"],
  ["TN", "Tunisia", "🇹🇳", "TND", "DT", "Africa/Tunis", "+216", 0.71, 4, 36.8065, 10.1815, "Africa"],
  ["TR", "Turkey", "🇹🇷", "TRY", "₺", "Europe/Istanbul", "+90", 7.75, 40, 41.0082, 28.9784, "Europe"],
  ["TM", "Turkmenistan", "🇹🇲", "TMT", "T", "Asia/Ashgabat", "+993", 0.79, 4, 37.9601, 58.3261, "Asia"],
  ["TV", "Tuvalu", "🇹🇻", "AUD", "A$", "Pacific/Funafuti", "+688", 0.35, 3, -8.5211, 179.1962, "Oceania"],
  ["UG", "Uganda", "🇺🇬", "UGX", "USh", "Africa/Kampala", "+256", 830, 4100, 0.3476, 32.5825, "Africa"],
  ["UA", "Ukraine", "🇺🇦", "UAH", "₴", "Europe/Kyiv", "+380", 9.35, 45, 50.4501, 30.5234, "Europe"],
  ["UY", "Uruguay", "🇺🇾", "UYU", "$U", "America/Montevideo", "+598", 9.45, 47, -34.9011, -56.1645, "Americas"],
  ["UZ", "Uzbekistan", "🇺🇿", "UZS", "so'm", "Asia/Tashkent", "+998", 2890, 14500, 41.2995, 69.2401, "Asia"],
  ["VU", "Vanuatu", "🇻🇺", "VUV", "VT", "Pacific/Efate", "+678", 26.8, 135, -17.7333, 168.3273, "Oceania"],
  ["VA", "Vatican City", "🇻🇦", "EUR", "€", "Europe/Vatican", "+379", 0.21, 2, 41.9029, 12.4534, "Europe"],
  ["VE", "Venezuela", "🇻🇪", "VES", "Bs.S", "America/Caracas", "+58", 10.2, 50, 10.4806, -66.9036, "Americas"],
  ["YE", "Yemen", "🇾🇪", "YER", "﷼", "Asia/Aden", "+967", 56.5, 280, 15.3694, 44.1910, "Middle East"],
  ["ZM", "Zambia", "🇿🇲", "ZMW", "ZK", "Africa/Lusaka", "+260", 6.10, 30, -15.3875, 28.3228, "Africa"],
  ["ZW", "Zimbabwe", "🇿🇼", "ZWG", "ZiG", "Africa/Harare", "+263", 5.80, 30, -17.8252, 31.0335, "Africa"],
];

const COUNTRY_OVERRIDES = {
  MY: {
    tzShort: "MYT (UTC+8)",
    emergencyNumber: "999",
    paymentMethods: [
      { id: "duitnow", label: "DuitNow QR / Instant Transfer", handle: "WC-MY-8849201", accountName: "WorkerConnect Malaysia Sdn Bhd" },
      { id: "tng", label: "Touch 'n Go eWallet", handle: "+60 12-884 9201", accountName: "WorkerConnect MY" },
      { id: "grabpay", label: "GrabPay / Maybank Transfer", handle: "5140 1299 4821", accountName: "WorkerConnect Services" },
    ],
    idTypes: [
      { id: "mykad", label: "MyKad (Malaysian NRIC)" },
      { id: "passport", label: "International Passport (photo page)" },
      { id: "driving_licence", label: "Malaysian Driving Licence (Lesen Memandu)" },
      { id: "ikad", label: "i-Kad / Employment Pass" },
    ],
  },
  SG: {
    tzShort: "SGT (UTC+8)",
    emergencyNumber: "999",
    paymentMethods: [
      { id: "paynow", label: "PayNow UEN / QR", handle: "UEN 202604821W", accountName: "WorkerConnect SG Pte Ltd" },
      { id: "grabpay", label: "GrabPay / DBS Bank", handle: "003-948291-0", accountName: "WorkerConnect SG" },
    ],
    idTypes: [
      { id: "nric", label: "Singapore NRIC / FIN" },
      { id: "passport", label: "Passport (photo page)" },
      { id: "driving_licence", label: "Singapore Driving Licence" },
    ],
  },
  IN: {
    tzShort: "IST (UTC+5:30)",
    emergencyNumber: "112",
    paymentMethods: [
      { id: "upi", label: "UPI Instant Pay", handle: "8590980917@fam", accountName: "WorkerConnect" },
    ],
    idTypes: [
      { id: "driving_licence", label: "Driving licence" },
      { id: "voter_id", label: "Voter ID card (EPIC)" },
      { id: "pan", label: "PAN card" },
      { id: "passport", label: "Passport (photo page)" },
      { id: "aadhaar_masked", label: "Masked Aadhaar (first 8 digits hidden)" },
    ],
  },
  ID: {
    tzShort: "WIB (UTC+7)",
    emergencyNumber: "112",
    paymentMethods: [
      { id: "qris", label: "QRIS / GoPay / OVO / BCA", handle: "8840192841", accountName: "PT WorkerConnect Indonesia" },
    ],
    idTypes: [
      { id: "ktp", label: "KTP (Kartu Tanda Penduduk)" },
      { id: "sim", label: "SIM (Surat Izin Mengemudi)" },
      { id: "passport", label: "Passport (photo page)" },
    ],
  },
  TH: {
    tzShort: "ICT (UTC+7)",
    emergencyNumber: "191",
    paymentMethods: [
      { id: "promptpay", label: "PromptPay QR", handle: "0105568049201", accountName: "WorkerConnect Thailand" },
    ],
    idTypes: [
      { id: "thai_id", label: "Thai National ID Card" },
      { id: "passport", label: "Passport (photo page)" },
      { id: "driving_licence", label: "Thai Driving Licence" },
    ],
  },
  AE: {
    tzShort: "GST (UTC+4)",
    emergencyNumber: "999",
    paymentMethods: [
      { id: "aani", label: "Aani Instant Transfer / IBAN", handle: "AE4202600010158849201", accountName: "WorkerConnect MENA" },
    ],
    idTypes: [
      { id: "emirates_id", label: "Emirates ID" },
      { id: "passport", label: "Passport (photo page)" },
      { id: "driving_licence", label: "UAE Driving Licence" },
    ],
  },
  US: {
    tzShort: "EST/EDT",
    emergencyNumber: "911",
    paymentMethods: [
      { id: "stripe", label: "Card / Apple Pay / ACH", handle: "pay@workerconnect.app", accountName: "WorkerConnect Inc." },
    ],
    idTypes: [
      { id: "driving_licence", label: "State Driver's License" },
      { id: "passport", label: "US Passport" },
      { id: "state_id", label: "Government State ID" },
    ],
  },
  GB: {
    tzShort: "GMT/BST",
    emergencyNumber: "999",
    paymentMethods: [
      { id: "faster_payments", label: "UK Faster Payments / Sort Code", handle: "20-45-88 · 49201842", accountName: "WorkerConnect UK Ltd" },
    ],
    idTypes: [
      { id: "driving_licence", label: "UK Driving Licence" },
      { id: "passport", label: "UK Passport" },
      { id: "brp", label: "Biometric Residence Permit / eVisa" },
    ],
  },
};

function computeTzShort(timezone) {
  try {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: timezone,
      timeZoneName: "shortOffset",
    }).formatToParts(new Date());
    const offset = parts.find((p) => p.type === "timeZoneName")?.value || "UTC";
    const city = timezone.split("/").pop().replace(/_/g, " ");
    return `${city} (${offset})`;
  } catch {
    return timezone;
  }
}

export const COUNTRIES = COUNTRY_TUPLES.map(
  ([code, name, flag, currency, symbol, timezone, dialCode, rateFromMYR, platformFee, lat, lng, region]) => {
    const ov = COUNTRY_OVERRIDES[code] || {};
    return {
      code,
      name,
      flag,
      currency,
      symbol,
      timezone,
      tzShort: ov.tzShort || computeTzShort(timezone),
      dialCode,
      rateFromMYR,
      platformFee,
      emergencyNumber: ov.emergencyNumber || (region === "Americas" ? "911" : "112"),
      mapCenter: { lat, lng },
      region,
      paymentMethods: ov.paymentMethods || [
        {
          id: "instant_transfer",
          label: `Instant Bank / Wallet Transfer (${currency})`,
          handle: `WC-${code}-884920`,
          accountName: `WorkerConnect ${name}`,
        },
        {
          id: "card_global",
          label: "International Card / Apple Pay / Google Pay",
          handle: "pay@workerconnect.global",
          accountName: "WorkerConnect Global",
        },
      ],
      idTypes: ov.idTypes || [
        { id: "national_id", label: `${name} National ID Card` },
        { id: "passport", label: "International Passport (photo page)" },
        { id: "driving_licence", label: "Government Driving Licence" },
        { id: "residence_permit", label: "Work / Residence Permit" },
      ],
    };
  }
);

export const DEFAULT_COUNTRY_CODE = "MY";

export function getCountryByCode(code) {
  return COUNTRIES.find((c) => c.code === String(code || "").toUpperCase()) || COUNTRIES[0];
}

export function getAllAllowedIdTypes() {
  const seen = new Set();
  const list = [];
  for (const c of COUNTRIES) {
    for (const id of c.idTypes) {
      if (!seen.has(id.id)) {
        seen.add(id.id);
        list.push(id);
      }
    }
  }
  return list;
}

const ZERO_DECIMAL_CURRENCIES = new Set(["JPY", "KRW", "VND", "IDR", "KHR", "LAK", "PYG", "GNF", "BIF", "RWF", "UGX", "CLP", "IRR", "LBP"]);

export function formatCountryMoney(amount, countryOrCode, options = {}) {
  const c = typeof countryOrCode === "string" ? getCountryByCode(countryOrCode) : countryOrCode || COUNTRIES[0];
  const isZeroDec = ZERO_DECIMAL_CURRENCIES.has(c.currency);
  const {
    sourceCurrency = c.currency,
    maximumFractionDigits = isZeroDec ? 0 : 2,
    minimumFractionDigits = 0,
  } = options;

  let val = Number(amount || 0);
  if (!Number.isFinite(val)) val = 0;

  if (sourceCurrency && sourceCurrency !== c.currency) {
    const src = COUNTRIES.find((x) => x.currency === sourceCurrency) || COUNTRIES[0];
    const inMYR = val / (src.rateFromMYR || 1);
    val = inMYR * (c.rateFromMYR || 1);
  }

  const formatted = val.toLocaleString("en-US", {
    minimumFractionDigits,
    maximumFractionDigits,
  });

  const needsSpace = c.symbol.length > 1;
  return `${c.symbol}${needsSpace ? " " : ""}${formatted}`;
}

export function formatCountryDateTime(ts, countryOrCode, opts = { dateStyle: "medium", timeStyle: "short" }) {
  if (!ts) return "—";
  const ms = typeof ts?.toMillis === "function" ? ts.toMillis() : ts instanceof Date ? ts.getTime() : Number(ts);
  if (!ms || Number.isNaN(ms)) return "—";
  const c = typeof countryOrCode === "string" ? getCountryByCode(countryOrCode) : countryOrCode || COUNTRIES[0];
  try {
    return new Intl.DateTimeFormat("en-GB", {
      timeZone: c.timezone,
      ...opts,
    }).format(new Date(ms));
  } catch {
    return new Date(ms).toLocaleString("en-GB", opts);
  }
}

export function formatCountryDate(ts, countryOrCode, opts = { day: "numeric", month: "short", year: "numeric" }) {
  return formatCountryDateTime(ts, countryOrCode, opts);
}

export function formatCountryTime(ts, countryOrCode) {
  return formatCountryDateTime(ts, countryOrCode, { hour: "2-digit", minute: "2-digit", hour12: true });
}

export function todayInCountry(countryOrCode) {
  const c = typeof countryOrCode === "string" ? getCountryByCode(countryOrCode) : countryOrCode || COUNTRIES[0];
  try {
    return new Intl.DateTimeFormat("en-CA", {
      timeZone: c.timezone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date());
  } catch {
    return new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  }
}
