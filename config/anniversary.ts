const galleryFolder = "/WhatsApp Unknown 2026-12-19 at 2.17.07 PM";
const galleryNames = [
  "2.15.22 PM",
  "2.15.23 PM",
  ...Array.from({ length: 10 }, (_, index) => `2.15.23 PM (${index + 1})`),
  "2.15.24 PM",
  ...Array.from({ length: 22 }, (_, index) => `2.15.24 PM (${index + 1})`),
];
const galleryDimensions: Record<string, { width: number; height: number }> = {
  "WhatsApp Image 2026-12-19 at 2.15.24 PM (4).jpeg": { width: 1280, height: 720 },
  "WhatsApp Image 2026-12-19 at 2.15.24 PM (5).jpeg": { width: 1280, height: 720 },
  "WhatsApp Image 2026-12-19 at 2.15.24 PM (22).jpeg": { width: 591, height: 1280 },
};
const gallery = galleryNames.map((name) => {
  const filename = `WhatsApp Image 2026-12-19 at ${name}.jpeg`;
  return {
    image: `${galleryFolder}/${filename}`,
    ...(galleryDimensions[filename] ?? { width: 720, height: 1280 }),
  };
});

const reelSources = [
  `${galleryFolder}/WhatsApp Video 2026-12-19 at 2.15.24 PM.mp4`,
  "/WhatsApp Video 2026-12-19 at 2.53.32 PM.mp4",
  "/WhatsApp Video 2026-12-19 at 2.53.33 PM.mp4",
  "/WhatsApp Video 2026-12-19 at 2.53.35 PM.mp4",
  "/WhatsApp Video 2026-12-19 at 2.53.36 PM.mp4",
  "/WhatsApp Video 2026-12-19 at 2.53.38 PM.mp4",
  "/WhatsApp Video 2026-12-19 at 2.53.39 PM.mp4",
  "/WhatsApp Video 2026-12-19 at 2.53.40 PM.mp4",
  "/WhatsApp Video 2026-12-19 at 3.05.35 PM.mp4",
  "/WhatsApp Video 2026-12-19 at 3.05.45 PM.mp4",
  "/WhatsApp Video 2026-12-19 at 3.06.30 PM.mp4",
  "/WhatsApp Video 2026-12-19 at 3.10.23 PM.mp4",
  "/WhatsApp Video 2026-12-19 at 3.10.30 PM.mp4",
  "/WhatsApp Video 2026-12-19 at 3.10.30 PM (1).mp4",
  "/WhatsApp Video 2026-12-19 at 3.10.36 PM.mp4",
  "/WhatsApp Video 2026-12-19 at 3.10.40 PM.mp4",
  "/WhatsApp Video 2026-12-19 at 3.10.47 PM.mp4",
  "/WhatsApp Video 2026-12-19 at 3.12.30 PM.mp4",
];
const reels = reelSources.map((src, index) => ({
  src,
  poster: `/reel-posters/memory-${String(index + 1).padStart(2, "0")}.jpg`,
}));

export const anniversary = {
  coupleNames: ["Dudu", "Bubu"],
  relationshipStart: "2025-12-19T00:00:00",
  anniversaryDate: "2026-12-19",
  heroIllustration: "/illustrations/hero-couple.png",
  backgroundMusic: "/Navjot Ahuja - Khat (Official Audio).mp3",
  musicTitle: "Khat",
  musicArtist: "Navjot Ahuja",
  loveLetter: `To my favorite human, Bubu,

One whole year of loving you, annoying you, laughing with you, and making memories together. Every little moment with you has become one of my favorite parts of life.

If I could do it all over again, I’d still choose you. Here’s to every ordinary day that feels extraordinary with you, and to all the adventures still waiting for us.

Forever yours,
Dudu.`,
  surpriseMessage: "Psst… Bubu, you’re still my favorite notification. Love, Dudu. ♡",
  milestones: [
    { date: "A day to remember", title: "The day we met", note: "The beginning of our favorite story.", image: "/image01.jpeg", width: 720, height: 1280 },
    { date: "Our first hello", title: "Our first conversation", note: "Somehow, the hours just slipped away.", image: "/image02.jpeg", width: 739, height: 1600 },
    { date: "A little magic", title: "Our first date", note: "The first of so many lovely adventures.", image: "/image1.jpeg", width: 1280, height: 720 },
    { date: "A favorite moment", title: "Our favorite memories", note: "The small things became the big things.", image: "/image2.jpeg", width: 720, height: 1280 },
    { date: "Every day since", title: "Our happiest moments", note: "My favorite place is right beside you.", image: "/image3-upright.jpeg", width: 1280, height: 720 },
    { date: "One whole year", title: "Our first anniversary", note: "One year down, a lifetime of stories to go.", image: "/image4-upright.jpeg", width: 1280, height: 720 },
  ],
  gallery,
  reels,
} as const;
