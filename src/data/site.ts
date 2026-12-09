// Central place for contact details. Change them here and every section updates.
export const site = {
  name: "bienenwerk",
  claim: "Natur wirkt",
  url: "https://bienenwerk.at",
  description:
    "bienenwerk – ein Bienenhaus mit fünf Völkern, mitten in der Natur. Bienenluft, Workshops für Groß und Klein und Produkte aus eigener Imkerei.",
  phone: { display: "+43 650 850 8750", href: "tel:+436508508750" },
  whatsapp: "https://wa.me/436508508750",
  email: "lia@bienenwerk.at",
  instagram: {
    handle: "@bienen_werk",
    href: "https://www.instagram.com/bienen_werk/",
  },
  // TODO: echte Adresse eintragen
  address: ["Österreich"],
  hours: [
    { days: "Mo–Fr", time: "9:00–18:00 Uhr" },
    { days: "Sa–So", time: "nach Vereinbarung" },
  ],
};

export const nav = [
  { href: "#bienenhaus", label: "Bienenhaus" },
  { href: "#bienenluft", label: "Bienenluft" },
  { href: "#workshops", label: "Workshops" },
  { href: "#produkte", label: "Produkte" },
];
