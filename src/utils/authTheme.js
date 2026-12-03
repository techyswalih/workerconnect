/** Customers get the teal look, workers get the plum + saffron look. */
export const AUTH_THEMES = {
  customer: {
    aside: "bg-lagoon-700",
    shapes: [
      "-right-20 -top-20 h-72 w-72 bg-gold-400",
      "-left-14 top-[46%] h-44 w-44 bg-coral-400",
      "right-12 bottom-[22%] h-24 w-24 bg-aqua-300",
    ],
    check: "text-gold-400",
    soft: "text-lagoon-100",
    btn: "btn-primary",
    tab: "bg-lagoon-700 text-white",
    title: "text-lagoon-900",
    link: "text-lagoon-700",
  },
  worker: {
    aside: "bg-plum-700",
    shapes: [
      "-right-20 -top-20 h-72 w-72 bg-saffron-400",
      "-left-14 top-[46%] h-44 w-44 bg-aqua-400",
      "right-12 bottom-[22%] h-24 w-24 bg-coral-400",
    ],
    check: "text-saffron-300",
    soft: "text-[#f0d070]",
    btn: "btn-plum",
    tab: "bg-plum-700 text-white",
    title: "text-plum-900",
    link: "text-plum-700",
  },
};
