export type FrameSlot = {
  x: number;
  y: number;
  width: number;
  height: number;
};

export type FrameTemplate = {
  id: string;
  name: string;
  note: string;
  mark: string;
  tone: string;
  accent: string;
  file: string;
  width: number;
  height: number;
  slots: FrameSlot[];
};

const slot = (x: number, y: number, width: number, height: number): FrameSlot => ({
  x,
  y,
  width,
  height,
});

export const frameTemplates: FrameTemplate[] = [
  {
    id: "plaid",
    name: "Pastel Scrapbook",
    note: "A little lace and gingham",
    mark: "✿",
    tone: "#426d42",
    accent: "#f5a5b8",
    file: "Pastel Vintage Scrapbook Photo Frame.png",
    width: 935,
    height: 1683,
    slots: [slot(40.3, 5.7, 49.5, 24.3), slot(40.3, 34, 49.5, 23), slot(40.3, 61.4, 49.5, 21.7)],
  },
  {
    id: "dump",
    name: "Pastel Photo Dump",
    note: "Two dreamy photo windows",
    mark: "📸",
    tone: "#df5798",
    accent: "#9dbbd8",
    file: "Pastel Photo Dump Booth Frame2.png",
    width: 935,
    height: 1681,
    slots: [slot(47, 14, 34, 27), slot(47, 50.8, 34, 27.2)],
  },
  {
    id: "music",
    name: "Music Player",
    note: "Your moments on repeat",
    mark: "♫",
    tone: "#15aa57",
    accent: "#151515",
    file: "Spotify Photo Booth Music Frame.png",
    width: 934,
    height: 1684,
    slots: [slot(22.2, 9.2, 55.6, 30.5), slot(22.2, 42.1, 55.6, 31.7)],
  },
  {
    id: "store",
    name: "Merry Christmas",
    note: "A festive three-photo keepsake",
    mark: "🎄",
    tone: "#145c3a",
    accent: "#e7c276",
    file: "Christmas Photo Frames.png",
    width: 476,
    height: 1024,
    slots: [slot(17.2, 25.2, 63.7, 16.8), slot(17.2, 47.1, 63.7, 16.8), slot(17.2, 69, 63.7, 18.2)],
  },
  {
    id: "candy",
    name: "Sweet Photo Booth",
    note: "Playful pink scrapbook charm",
    mark: "🍬",
    tone: "#d94f91",
    accent: "#fff0f6",
    file: "Pastel Photo Booth.png",
    width: 443,
    height: 1024,
    slots: [slot(20.5, 9.4, 62, 21.4), slot(20.5, 36.8, 62, 20.4), slot(20.5, 63.5, 62, 20.5)],
  },
  {
    id: "lace",
    name: "Pastel Lace Strip",
    note: "Soft florals and lace",
    mark: "❀",
    tone: "#548454",
    accent: "#f5b5c6",
    file: "Pastel Lace Photo Strip Frame.png",
    width: 936,
    height: 1006,
    slots: [slot(38.5, 13.2, 42, 28.2), slot(38.5, 48.2, 42, 30.5)],
  },
  {
    id: "newyear-photo",
    name: "New Year Postcard",
    note: "A festive little countdown",
    mark: "✨",
    tone: "#8e1337",
    accent: "#f4d4e0",
    file: "new year photo frame.png",
    width: 501,
    height: 1536,
    slots: [slot(17.2, 19.8, 66.6, 18.8), slot(17.2, 40.5, 66.6, 27.6), slot(17.2, 71.8, 66.6, 19.3)],
  },
  {
    id: "newyear",
    name: "New Year Party",
    note: "Balloons, sparkle, and memories",
    mark: "🎉",
    tone: "#a31527",
    accent: "#fae6b2",
    file: "new year frame.png",
    width: 457,
    height: 1024,
    slots: [slot(18.6, 25, 63.5, 17.2), slot(18.6, 46.9, 63.5, 17.2), slot(18.6, 69.2, 63.5, 18.3)],
  },
  {
    id: "festive",
    name: "Santa’s Photo Box",
    note: "A full Christmas postcard",
    mark: "🎅",
    tone: "#a51e24",
    accent: "#fff2dc",
    file: "Festive Christmas Photobooth Frame.png",
    width: 1024,
    height: 1536,
    slots: [slot(18.6, 6.2, 62, 23.3), slot(18.6, 34.4, 62, 23.8), slot(18.6, 62.5, 62, 26.8)],
  },
  {
    id: "christmas",
    name: "Classic Christmas",
    note: "Green, holly, and candy stripes",
    mark: "🎁",
    tone: "#145b3b",
    accent: "#f8ead0",
    file: "Christmas Frame.png",
    width: 523,
    height: 1536,
    slots: [slot(17.2, 21, 65.2, 21), slot(17.2, 45.8, 65.2, 22), slot(17.2, 71.6, 65.2, 19)],
  },
  {
    id: "heart",
    name: "Heart Frame · Pink",
    note: "Four little love notes",
    mark: "♡",
    tone: "#d65091",
    accent: "#fff0f7",
    file: "heart-frame.png",
    width: 1200,
    height: 3000,
    slots: [slot(10.3, 2.9, 79.3, 18.5), slot(10.3, 22.9, 79.3, 18.5), slot(10.3, 42.9, 79.3, 18.5), slot(10.3, 63.1, 79.3, 18.5)],
  },
  {
    id: "heart2",
    name: "Heart Frame · Cherry",
    note: "Four sweet snapshots",
    mark: "♥",
    tone: "#c83f69",
    accent: "#fae2df",
    file: "heart-frame-2.png",
    width: 1200,
    height: 3000,
    slots: [slot(10.3, 2.9, 79.3, 18.5), slot(10.3, 22.9, 79.3, 18.5), slot(10.3, 42.9, 79.3, 18.5), slot(10.3, 63.1, 79.3, 18.5)],
  },
  {
    id: "heart3",
    name: "Heart Frame · Blush",
    note: "A soft four-photo strip",
    mark: "💗",
    tone: "#cb648b",
    accent: "#f8e5e8",
    file: "heart-frame-3.png",
    width: 1200,
    height: 3000,
    slots: [slot(10.3, 2.9, 79.3, 18.5), slot(13.25, 22.9, 68.2, 18.5), slot(10.3, 43.7, 79.3, 18.5), slot(10.3, 63.9, 79.3, 18.5)],
  },
  {
    id: "heart4",
    name: "Heart Frame · Rose",
    note: "Four-frame keepsake",
    mark: "🌸",
    tone: "#bd4779",
    accent: "#f8e9ef",
    file: "heart-frame-4.png",
    width: 1200,
    height: 3000,
    slots: [slot(12.75, 2.5, 74.5, 18.5), slot(12.75, 22.1, 74.5, 18.5), slot(12.75, 42.1, 74.5, 18.5), slot(12.75, 62.1, 74.5, 18.5)],
  },
];

export const getFrameSrc = (template: FrameTemplate) =>
  `/assets/frames/${encodeURIComponent(template.file)}`;
