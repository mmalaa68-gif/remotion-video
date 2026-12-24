export const HABOUBA = {
  fps: 30,
  width: 1080,
  height: 1920,
  durationInFrames: 780, // 26.0 seconds
  colors: {
    maroonDeep: "#3D0A0E",
    maroon: "#5E1216",
    maroonLight: "#821D23",
    espresso: "#1E0C07",
    gold: "#D9A43A",
    goldBright: "#F2C96B",
    cream: "#F5E6C8",
    creamSoft: "#E6D2AE",
    terracotta: "#A63D2F",
  },
  safe: {
    top: 155,
    bottom: 225,
    side: 64,
  },
  acts: {
    hero: { from: 0, dur: 135 },      // 0.0s - 4.5s
    motion: { from: 120, dur: 135 },  // 4.0s - 8.5s (15f crossfade)
    pack: { from: 240, dur: 150 },    // 8.0s - 13.0s
    cup: { from: 375, dur: 150 },     // 12.5s - 17.5s
    shop: { from: 510, dur: 120 },    // 17.0s - 21.0s
    finale: { from: 615, dur: 165 },  // 20.5s - 26.0s
  },
  copy: {
    brandAr: "محمصة بن حبوبة",
    brandEn: "HABOUBA ROASTERY",
    heroTag: "عبق الأصالة في كل رشفة",
    motionTag: "تحميص يومي بعناية سودانية",
    packTitle: "تغليف يحفظ النكهة والعبق",
    packSub: "مذاق غني وهوية سودانية أصيلة",
    cupTitle: "رغوة ذهبية.. ومزاج لا يُنسى",
    shopTitle: "أصالة المكان ودفء الضيافة",
    addressLabel: "الموقع",
    address: "شرق محطة وقود ماثيو – شمبات",
  },
};
