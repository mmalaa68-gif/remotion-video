export const COFFEE = {
  espresso: "#1A0D07",
  darkRoast: "#2D160B",
  mocha: "#4E2714",
  caramel: "#B86D2E",
  copper: "#CE8148",
  cream: "#EDD8BA",
  latte: "#F5E9D6",
};

export const V3_DURATION = 720; // 24.0s @ 30fps

export const coffeeTextGradient: React.CSSProperties = {
  background: "linear-gradient(180deg, #F5E9D6 0%, #DFAA72 55%, #B86D2E 100%)",
  WebkitBackgroundClip: "text",
  WebkitTextFillColor: "transparent",
  color: COFFEE.cream,
};
