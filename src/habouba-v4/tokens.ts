export const COFFEE = {
  espresso: "#1A0D07",
  darkRoast: "#2B150A",
  caramel: "#B86D2E",
  copper: "#CE8148",
  cream: "#EDD8BA",
  latte: "#F5E9D6",
};

export const V4_DURATION = 720; // 24.0s @ 30fps

export const textGradient: React.CSSProperties = {
  background: "linear-gradient(180deg, #F5E9D6 0%, #DFAA72 58%, #B86D2E 100%)",
  WebkitBackgroundClip: "text",
  WebkitTextFillColor: "transparent",
  color: COFFEE.cream,
};
