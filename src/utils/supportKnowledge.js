export const MENTOR_EMAIL = "techyswalih@gmail.com";

/* ------------------------------------------------------------------
   Everything the assistant knows about WorkerConnect.
   `answer` may use {name}. `actions` are buttons under the answer:
     { label, to: "/path" }    go to a page
     { label, mentor: true }   open the "Contact the mentor" form
     { label, id: "topic" }    ask a follow-up topic
------------------------------------------------------------------- */

const MENTOR = { label: "Contact the mentor", mentor: true };

export const TOPICS = [
  {
    id: "calls",
    audience: "any",
    kw: ["call", "phone", "number", "calling", "record", "recording", "voice", "mic", "microphone"],
    answer:
      "Once the worker has accepted, tap Call worker (or Call customer) on the booking. It opens your phone app to place the call. The number is not printed on the website. Calls are made by your phone and are not recorded by WorkerConnect. You can also use chat.",
  },
  {
    id: "country",
    audience: "any",
    kw: ["country", "currency", "change currency", "change country", "time zone", "timezone", "ringgit", "malaysia", "rupee", "dollar", "exchange rate", "miles", "emergency number", "sos"],
    answer:
      "You can change your country any time from the flag button in the top bar (or at the bottom of any page). It changes the currency, the time zone, distance units, the phone code and the emergency number. The text stays in English.\n\nPrices are saved in one base currency and converted to yours with live exchange rates, so a worker in India and a customer in Malaysia each see their own currency.\n\nDuring a booking, the Safety box shows your country's emergency number and lets you share the booking details with someone you trust.",
  },
  {
    id: "greeting",
    audience: "any",
    weak: true,
    kw: ["hi", "hello", "hey", "hai", "hii", "good morning", "good evening", "help", "support", "assist"],
    answer:
      "Hi{name}! I'm the WorkerConnect assistant. I can help with booking, live tracking, reviews, job photos, your account and more. What do you need?",
  },
  {
    id: "thanks",
    audience: "any",
    weak: true,
    kw: ["thanks", "thank you", "thx", "thankyou", "great", "helpful", "perfect", "awesome"],
    answer: "You're welcome! If anything else comes up, just ask.",
  },
  {
    id: "about",
    audience: "any",
    kw: ["what is workerconnect", "about", "what is this", "how does it work", "how it works", "what do you do", "what is this app"],
    answer:
      "WorkerConnect connects customers with nearby electricians, plumbers, carpenters, painters, AC technicians and cleaners.\n\nCustomers pick a worker on the map and send a request. When the worker accepts, the customer follows them live with an arrival time. After the job, the customer rates the worker out of 5 stars, and the average is shown to everyone.",
    actions: [{ label: "How do I book?", id: "book" }, { label: "Sign up", id: "signup" }],
  },
  {
    id: "signup",
    audience: "any",
    kw: ["sign up", "signup", "create account", "register", "new account", "join", "make account", "registration"],
    answer:
      "Customers: tap Sign up, enter your name, phone, email and a password, then confirm your email using the link we send. Or tap Sign up with Google.\n\nWorkers: choose \"I'm a worker\" (Join as a worker). Create your account, confirm your email, then add your trade, experience, daily rate and location.",
    actions: [
      { label: "Customer sign up", to: "/signup" },
      { label: "Join as a worker", to: "/worker-register" },
    ],
  },
  {
    id: "login",
    audience: "any",
    kw: ["cant login", "cannot login", "cant log in", "login problem", "unable to login", "wrong password", "sign in", "log in", "login", "login not working", "incorrect password", "password not working"],
    answer:
      "Try this:\n1. Check your email for typos.\n2. Re-type your password (use the eye icon to see it).\n3. If you signed up with Google, tap Continue with Google instead.\n4. Forgot it? Type your email on the Log in page and click Forgot password.\n\nWorkers: use the \"I'm a worker\" tab on the Log in page.",
    actions: [
      { label: "Go to Log in", to: "/login" },
      { label: "Forgot password", id: "forgot" },
    ],
  },
  {
    id: "verify",
    audience: "any",
    kw: ["verification email", "verify email", "verify my email", "confirm email", "confirm my email", "didnt get email", "not receiving email", "email not coming", "no verification", "resend email", "verification link", "confirmation email", "check your email", "spam"],
    answer:
      "To keep WorkerConnect safe, every account must confirm its email before it can book or take jobs.\n\nDidn't get the email?\n1. Look in your spam or promotions folder.\n2. Check the address is spelled right. If not, tap Use a different email.\n3. Wait a minute, then tap Send the email again.\n4. After opening the link, come back. The page continues by itself, or tap I've confirmed my email.\n\nGoogle sign-in accounts are already confirmed.",
    actions: [{ label: "Go to confirm page", to: "/verify-email" }, MENTOR],
  },
  {
    id: "forgot",
    audience: "any",
    kw: ["forgot password", "forget password", "reset password", "change password", "lost password", "forgotten password"],
    answer:
      "On the Log in page, type your email, then click Forgot password?. We email you a reset link (check your spam folder too).\n\nIf you signed up with Google, you have no WorkerConnect password. Just tap Continue with Google.",
    actions: [{ label: "Go to Log in", to: "/login" }],
  },
  {
    id: "google",
    audience: "any",
    kw: ["google", "gmail sign in", "continue with google", "popup blocked", "pop up blocked", "google login"],
    answer:
      "Google sign-in opens a small window. If nothing appears, allow pop-ups for this site and try again.\n\nOn the worker log-in tab, only Google accounts that already registered as workers can get in. A Google account that is already a customer can't become a worker, so use a different Google account to register as a worker.",
  },
  {
    id: "emailinuse",
    audience: "any",
    kw: ["email already in use", "already registered", "already exists", "already have account", "email exists"],
    answer:
      "That email already has an account. Log in instead. If you forgot the password, use Forgot password. If you signed up with Google, tap Continue with Google.",
    actions: [{ label: "Go to Log in", to: "/login" }],
  },
  {
    id: "book",
    audience: "customer",
    kw: ["book", "hire", "request a worker", "find a worker", "how to book", "order", "need a plumber", "need an electrician", "get a worker", "booking", "book a worker"],
    answer:
      "To book a worker:\n1. Log in as a customer and allow location when asked.\n2. Open your dashboard. Filter by trade or search by name.\n3. Tap a worker to see their rate and star rating.\n4. Tap Book.\n5. Wait for them to accept. You can cancel any time.\n\nYou can have one active request at a time.",
    actions: [{ label: "Find workers", to: "/customer-dashboard" }],
  },
  {
    id: "track",
    audience: "customer",
    kw: ["where is my worker", "track", "tracking", "live location", "live tracking", "eta", "arrival", "how long", "on the way", "follow worker", "see worker location", "worker location", "arrive", "when will worker come", "estimated time"],
    answer:
      "After a worker accepts, your status card shows a 3D Live view with their car moving toward you, the arrival time and the distance. The map also shows the road route.\n\nIf it says \"Waiting for their live location\", the worker's phone hasn't shared it yet. They need to allow location and keep the app open. Tap Call on the card to reach them.\n\nIf it says \"No update for…\", they may have lost signal.",
  },
  {
    id: "cancel",
    audience: "any",
    kw: ["cancel", "cancel booking", "cancel request", "undo request", "change my mind", "cancel job"],
    answer:
      "Customers can cancel while a request is waiting or after it's accepted: tap Cancel on your status card. Then you can book someone else.\n\nWorkers can decline new requests from their dashboard (Decline).",
  },
  {
    id: "noresponse",
    audience: "customer",
    kw: ["declined", "rejected", "not accepting", "not responding", "no response", "waiting long", "pending", "worker didnt accept", "no reply", "worker not answering", "still waiting"],
    answer:
      "If a worker declines, pick another one from the list. If a request stays waiting for a long time, cancel it and try the next nearest worker. Workers must have their dashboard open to see requests quickly.",
  },
  {
    id: "review_customer",
    audience: "customer",
    kw: ["review", "rate", "rating", "stars", "star", "feedback", "leave review", "rate worker", "give rating", "how to review", "read reviews", "read the reviews", "reviews of a worker", "reviews before booking", "see reviews", "other reviews", "worker reviews"],
    answer:
      "When a worker marks your job complete, a pop-up asks you to rate them from 1 to 5 stars, with an optional comment.\n\nSkipped it? Tap Rate on your status card, or the pop-up returns next time you open your dashboard.\n\nEvery worker's average rating and review count is shown to all customers. Before booking, tap Read reviews on a worker to see every comment and the 5-to-1 star breakdown, and sort by newest, highest or lowest. A review can't be edited after you submit it.",
  },
  {
    id: "review_worker",
    audience: "worker",
    kw: ["my rating", "how rating works", "my reviews", "average rating", "improve rating", "low rating", "bad review", "review", "rating", "stars", "unfair review"],
    answer:
      "After you complete a job, the customer is asked to rate you from 1 to 5 stars. Your average and review count appear on your dashboard and to every customer choosing a worker.\n\nTo earn better ratings: arrive on time, keep the customer updated, finish the work neatly, and upload clear photos.\n\nReviews can't be deleted. If one is abusive or false, contact the mentor.",
    actions: [MENTOR],
  },
  {
    id: "location_blocked",
    audience: "any",
    kw: ["location blocked", "location permission", "allow location", "location not working", "gps", "location denied", "enable location", "cant find my location", "location error", "turn on location", "location off"],
    answer:
      "To allow location in Chrome:\n1. Tap the lock icon next to the web address.\n2. Open Permissions (or Site settings) and set Location to Allow.\n3. Reload the page.\n\nAlso turn on GPS in your phone settings. Location only works on the secure https link.",
  },
  {
    id: "map",
    audience: "any",
    kw: ["map", "map not loading", "map blank", "map not showing", "map error", "grey map", "gray map", "map problem", "oops something went wrong", "google maps", "map missing", "map not working"],
    answer:
      "The map comes from Google Maps. Try:\n1. Reload with Ctrl+Shift+R (or pull down to refresh).\n2. Turn off ad blockers or Brave Shields for this site.\n3. Check your internet.\n\nIf the map says \"Google refused the map\", that's a setup issue on our side. Please send the code shown on screen to the mentor. Booking and the Live view card still work without the map.",
    actions: [MENTOR],
  },
  {
    id: "worker_register",
    audience: "worker",
    kw: ["want to join", "wanna join", "worker register", "join as worker", "become a worker", "register as worker", "work with you", "earn", "i am a worker", "im a worker", "tradesperson", "get jobs", "start working", "join as a worker"],
    answer:
      "To join as a worker:\n1. Choose Join as a worker and create your account.\n2. Confirm your email using the link we send.\n3. Enter your trade, years of experience, daily rate and a short about, then tap Use my current location. Customers find you on the map from this.\n4. Add your phone number.\n5. Upload an Indian ID and a selfie. The owner checks them by hand.\n\nYou land on your worker dashboard, ready for requests. Once your ID is approved, customers see an ID verified badge on your profile.",
    actions: [{ label: "Join as a worker", to: "/worker-register" }],
  },
  {
    id: "worker_requests",
    audience: "worker",
    kw: ["accept", "decline", "new request", "incoming", "job request", "requests", "accept job", "accept booking", "how to accept", "dont get requests", "no requests", "not receiving", "not getting jobs", "no jobs"],
    answer:
      "New requests appear on your dashboard under New requests, with a pop-up while the page is open. Tap Accept job or Decline.\n\nNot getting requests?\n• Switch on Online at the top of your dashboard. Customers only see workers who are online.\n• Keep your dashboard open. If you close it, you disappear from the map after about 4 minutes.\n• Customers choose by distance and rating, so a good rating helps.",
    actions: [{ label: "Open my dashboard", to: "/worker-dashboard" }],
  },
  {
    id: "presence",
    audience: "worker",
    kw: ["go online", "go offline", "online", "offline", "online switch", "available", "availability", "turn off", "stop jobs", "take a break", "not visible", "customers cant see me", "i dont show on the map", "why am i not showing"],
    answer:
      "Use the switch at the top of your dashboard.\n• Online: customers can see you on the map and send requests. Keep the dashboard open, because it checks in every minute.\n• Offline: you're hidden and get no new requests.\n\nIf you close the app while online, you disappear from the map after about 4 minutes. Open the dashboard again to come back.",
    actions: [{ label: "Open my dashboard", to: "/worker-dashboard" }],
  },
  {
    id: "codes",
    audience: "any",
    kw: ["otp", "start code", "end code", "start otp", "end otp", "six digit code", "6 digit code", "where is my code", "where are the codes", "what is the code", "worker asking for code", "customer code", "give the code", "code to start", "code to finish", "wrong code", "code not working", "code isnt right"],
    answer:
      "Every booking has two secret 6-digit codes, shown in the customer's app once the worker accepts.\n\n• START code: the customer tells the worker when they arrive. The worker enters it to begin the work.\n• END code: unlocks when the work starts. The customer tells the worker when the job is finished, and the worker enters it to complete the job.\n\nOnly give a code in person, and only at the right moment. If a code is refused, check the digits with the customer. Workers can't see the codes in their app.",
    actions: [MENTOR],
  },
  {
    id: "idverify",
    audience: "worker",
    kw: ["id proof", "id verified", "id verification", "upload id", "documents", "document", "aadhaar", "aadhar", "pan card", "driving licence", "driving license", "voter id", "passport", "kyc", "verified badge", "get verified", "verification status", "documents rejected", "id rejected", "legal documents"],
    answer:
      "Workers upload a government photo ID so customers can trust them.\n\nAccepted: national ID card, driving licence or passport. In India also a voter ID, PAN card or a masked Aadhaar (hide the first 8 digits before taking the photo, and never upload a full Aadhaar number). Add the front of the ID and a clear selfie.\n\nThe owner checks it by hand. When approved, customers see an ID verified badge on your profile. If it's rejected, your dashboard shows the reason and lets you send it again.\n\nOnly the owner can see your ID photos. Customers never do.",
    actions: [{ label: "Open my dashboard", to: "/worker-dashboard" }, MENTOR],
  },
  {
    id: "worker_sharing",
    audience: "worker",
    kw: ["share location", "customer cant see", "customer cannot see", "my location not showing", "live location", "location sharing", "not tracking", "tracking not working", "gps not working", "stopped tracking", "customer cant track", "location not updating"],
    answer:
      "Your location is shared automatically after you accept a job, and stops when you complete it.\n\nIf the customer can't see you:\n• Allow location when the browser asks.\n• Keep the worker page open with the screen on (we keep it awake for you).\n• Use the secure https link.\n• Turn off battery saver, which can pause GPS.\n\nThe banner on your dashboard shows the status and accuracy. If it's red, follow the message in it.",
  },
  {
    id: "worker_complete",
    audience: "worker",
    kw: ["complete job", "finish job", "mark complete", "upload photo", "photos", "photo", "job done", "completed", "proof", "finish the job", "end job"],
    answer:
      "When you arrive, ask the customer for the 6-digit START code shown in their app. Type it under Start code and tap Start work.\n\nWhen the work is done, tap Finish work, ask the customer for the END code, enter it, add 1 to 4 photos, and submit. The photos are visible to you and the WorkerConnect team, and the customer is asked to rate you.\n\nYou can't start or finish without the right code. That protects you and the customer.",
  },
  {
    id: "directions",
    audience: "worker",
    kw: ["directions", "navigate", "go to customer", "get to customer", "reach customer", "route to customer", "how to reach customer", "customer address", "customer location", "find customer"],
    answer:
      "On an active job, tap Open directions to launch Google Maps to the customer's location. You can also tap Call customer if their number is on file.",
  },
  {
    id: "phone",
    audience: "any",
    kw: ["phone number", "add phone", "mobile number", "contact number", "phone missing", "add my number"],
    answer:
      "If you signed up with Google, we don't get your phone number. A yellow box on your dashboard asks for it once, and workers you book use it to reach you. Workers enter their number when they register.\n\nTo change a number later, contact the mentor.",
    actions: [MENTOR],
  },
  {
    id: "editprofile",
    audience: "any",
    kw: ["edit profile", "change rate", "update rate", "change location", "update details", "change phone", "change name", "edit details", "daily rate change", "delete account", "delete my account", "close account", "change email", "remove account"],
    answer:
      "Editing a profile and deleting an account aren't in the app yet. Email the mentor with what you'd like changed, and the email you signed up with, and we'll help.",
    actions: [MENTOR],
  },
  {
    id: "fees",
    audience: "worker",
    kw: ["why cant i accept jobs", "why cant i accept", "jobs are paused", "paused", "platform fee", "platform fees", "20 rupees", "5 percent", "5% commission", "fee per job", "commission", "pay fee", "pay the fee", "unpaid fee", "unpaid fees", "jobs paused", "cant accept jobs", "fee due", "utr", "transaction id", "upi", "how much does workerconnect charge", "pay workerconnect"],
    answer:
      "WorkerConnect charges workers a 5% commission on the agreed service price for every completed job. The amount is calculated automatically and added to the worker's platform-fee balance. Nothing is charged to join, and customers pay nothing extra.\n\nTo pay:\n1. On your dashboard, open Platform fees and tap Pay with UPI (or your country's local payment method when it is set up). Your UPI app opens with the amount filled in.\n2. Copy the transaction ID from your UPI app and enter it, then tap I've paid.\n3. We check our account and confirm it. A payment only counts once confirmed.\n\nIf you have 3 unpaid fees, new jobs are paused until you pay.",
    actions: [{ label: "Open my dashboard", to: "/worker-dashboard" }, MENTOR],
  },
  {
    id: "payments",
    audience: "any",
    kw: ["do i pay anything", "do i have to pay", "do i pay", "pay anything", "payment", "pay", "money", "charge", "price", "cost", "fee", "fees", "how much", "refund", "rupees", "paid"],
    answer:
      "Customers pay the worker directly, outside WorkerConnect. Each worker shows a daily rate, so agree the final amount with the worker before the job starts. After the job is completed, pay the worker by the method selected for that booking (for example cash or UPI). Then tap 'I paid the worker directly' in your completed booking. The worker can confirm receipt; the booking shows payment confirmed only after both sides acknowledge it. This confirmation records what both parties report and does not move or verify money through WorkerConnect.\n\nWorkerConnect takes no service payment from customers. Workers pay WorkerConnect a separate 5% commission on the agreed service price for every completed job.\n\nFor a payment disagreement, contact support. Keep your own payment receipt where available.",
    actions: [MENTOR],
  },
  {
    id: "safety",
    audience: "any",
    kw: ["safe", "safety", "privacy", "data", "secure", "trust", "verified", "who can see", "private", "is it safe", "security"],
    answer:
      "• Your location is saved with a request and seen by the worker you book and the WorkerConnect team.\n• A worker's live location is shared only after they accept, and stops when the job ends.\n• Job photos are seen by the worker and the team.\n• Phone numbers aren't shown publicly.\n• Workers aren't ID-checked by the app, so check ratings and reviews before you book.\n\nIf you ever feel unsafe, contact local authorities and tell the mentor.",
    actions: [MENTOR],
  },
  {
    id: "noworkers",
    audience: "customer",
    kw: ["no workers", "no worker found", "nobody", "workers not showing", "empty list", "not showing workers", "no one nearby", "worker list", "no results"],
    answer:
      "Only workers who are online right now are shown, so the list changes through the day. Try the All filter and clear the search box, and try again in a few minutes. Workers far away are listed too, with the nearest first.",
  },
  {
    id: "notifications",
    audience: "any",
    kw: ["notification", "notify", "alert", "sms", "email notification", "reminder", "notified"],
    answer:
      "Updates appear instantly on screen while the page is open: a pop-up when a worker accepts, and a pop-up when a customer books. Push, SMS and email alerts aren't available yet, so keep the page open.",
  },
  {
    id: "install",
    audience: "any",
    kw: ["install", "app", "download app", "play store", "mobile app", "home screen", "add to home screen", "android", "iphone", "ios", "apk", "app store"],
    answer:
      "There's no store app yet, but it works on any phone. Open the link in Chrome (Android) or Safari (iPhone), open the browser menu, and choose Add to Home screen. It then opens like an app.",
  },
  {
    id: "technical",
    audience: "any",
    weak: true,
    kw: ["not loading", "blank page", "white screen", "page not found", "404", "slow", "error", "something went wrong", "bug", "crash", "not working", "broken", "problem", "issue"],
    answer:
      "Try these quick fixes:\n1. Reload with Ctrl+Shift+R.\n2. Use the latest Chrome.\n3. Check your internet.\n4. Turn off ad blockers for this site.\n\nIf an error message appears on screen, copy it and send it to the mentor so we can fix it fast.",
    actions: [MENTOR],
  },
  {
    id: "mentor",
    audience: "any",
    kw: ["mentor", "contact", "human", "talk to someone", "email", "complaint", "report", "speak to person", "agent", "support team", "help desk", "problem not solved", "customer care", "talk to a person", "contact us"],
    answer:
      `You can email the mentor at ${MENTOR_EMAIL}. Tap the button below to write your message. I'll fill in your name and details for you.`,
    actions: [MENTOR],
  },
];

/* ------------------------------------------------------------------
   Matching: tolerant of typos, plurals and word order
------------------------------------------------------------------- */

const norm = (s) =>
  String(s)
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9 ]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const stem = (w) => (w.length > 4 ? w.replace(/(ing|ed|es|s)$/, "") : w);

function lev(a, b) {
  const m = a.length;
  const n = b.length;
  const d = Array.from({ length: m + 1 }, (_, i) => [i]);
  for (let j = 1; j <= n; j++) d[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
  }
  return d[m][n];
}

const near = (token, keyword) =>
  token === keyword ||
  stem(token) === stem(keyword) ||
  (keyword.length >= 7 && token.length >= 6 && token[0] === keyword[0] && lev(token, keyword) <= 1);

const PREPARED = TOPICS.map((t) => ({ ...t, kw: t.kw.map(norm) }));

export const topicById = (id) => TOPICS.find((t) => t.id === id);

/** Picks the best topic for a message, or null when nothing fits. */
export function findTopic(message, role) {
  const text = norm(message);
  if (!text) return null;
  const tokens = text.split(" ");

  let best = null;
  let bestScore = 0;

  for (const topic of PREPARED) {
    let raw = 0;

    for (const k of topic.kw) {
      if (k.includes(" ")) {
        const words = k.split(" ");
        if (text.includes(k)) {
          raw += words.length * 2; // the exact phrase
        } else if (words.every((w) => tokens.some((t) => near(t, w)))) {
          raw += words.length * 1.5; // same words, different order ("forgot my password")
        }
      } else if (tokens.some((t) => near(t, k))) {
        raw += 2;
      }
    }

    if (raw < 2) continue; // not convincing enough

    let score = raw;
    if (topic.audience !== "any" && role) score += topic.audience === role ? 1.5 : -1;
    if (topic.weak) score *= 0.5; // greetings / generic fixes lose to specific topics

    if (score > bestScore) {
      best = topic;
      bestScore = score;
    }
  }

  return best ? topicById(best.id) : null;
}

export const FALLBACK = {
  answer:
    "I'm not sure I understood that. I can help with booking, live tracking, reviews, job photos, location and account problems. Pick a topic below, or contact the mentor and a person will help.",
};

export function starterActions(role) {
  if (role === "worker") {
    return [
      { label: "How do I accept a job?", id: "worker_requests" },
      { label: "Customer can't see my location", id: "worker_sharing" },
      { label: "How do I complete a job?", id: "worker_complete" },
      { label: "How do ratings work?", id: "review_worker" },
      MENTOR,
    ];
  }
  if (role === "customer") {
    return [
      { label: "How do I book a worker?", id: "book" },
      { label: "Where is my worker?", id: "track" },
      { label: "How do reviews work?", id: "review_customer" },
      { label: "Cancel a request", id: "cancel" },
      MENTOR,
    ];
  }
  return [
    { label: "What is WorkerConnect?", id: "about" },
    { label: "How do I sign up?", id: "signup" },
    { label: "I'm a worker", id: "worker_register" },
    { label: "Is it safe?", id: "safety" },
    MENTOR,
  ];
}
