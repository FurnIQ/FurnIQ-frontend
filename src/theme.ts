export const COLORS = {
  brand: {
    primaryAccent: {
      50: "#FDF2EB",
      100: "#F5D9BA",
      200: "#E8B87C",
      300: "#D49042",
      400: "#C07030",
      500: "#B46028", // Main primary accent
      600: "#924E20",
      700: "#703C16",
      900: "#2C1808",
    },
    secondaryAccent: {
      50: "#EDF5EB",
      100: "#CCDEC6",
      200: "#A6C69C",
      300: "#88B07C",
      400: "#7A9E70",
      500: "#608058", // Main secondary accent
      600: "#496040",
      700: "#35482C",
      900: "#121A0E",
    },
    surface: {
      dark: {
        600: "#2A2218",
        700: "#201915",
        800: "#181210",
        900: "#110E0B",
      },
      light: {
        50: "#FAF7F4",
        100: "#F2ECE6",
        200: "#FFFFFF",
      },
    },
  },
  text: {
    dark: {
      primary: "#FFFFFF",
      secondary: "#FFFFFFA6",
      muted: "#FFFFFF61",
      disabled: "#FFFFFF33",
    },
    light: {
      primary: "#1E1814",
      secondary: "#6E6358",
      muted: "#A89B8C",
      disabled: "#C4B5A8",
    },
  },
  neutrals: {
    50: "#FAF7F4",
    100: "#F0EAE2",
    200: "#DCCFC4",
    300: "#C4B5A8",
    400: "#A89B8C",
    500: "#8A7E72",
    600: "#6E6358",
    700: "#524940",
    900: "#1E1814",
  },
  status: {
    error: "#C44038",
    warning: "#C98A18",
    success: "#7A9E70",
  },
  variants: {
    FFF06: "#ffffff0f",
  },
} as const;

// theme.ts — add alongside COLORS
export const FONTS = {
  inter: {
    thin: "Inter_100Thin",
    thinItalic: "Inter_100Thin_Italic",
    extraLight: "Inter_200ExtraLight",
    extraLightItalic: "Inter_200ExtraLight_Italic",
    light: "Inter_300Light",
    lightItalic: "Inter_300Light_Italic",
    regular: "Inter_400Regular",
    regularItalic: "Inter_400Regular_Italic",
    medium: "Inter_500Medium",
    mediumItalic: "Inter_500Medium_Italic",
    semiBold: "Inter_600SemiBold",
    semiBoldItalic: "Inter_600SemiBold_Italic",
    bold: "Inter_700Bold",
    boldItalic: "Inter_700Bold_Italic",
    extraBold: "Inter_800ExtraBold",
    extraBoldItalic: "Inter_800ExtraBold_Italic",
    black: "Inter_900Black",
    blackItalic: "Inter_900Black_Italic",
  },
  fraunces: {
    thin: "Fraunces_100Thin",
    thinItalic: "Fraunces_100Thin_Italic",
    extraLight: "Fraunces_200ExtraLight",
    extraLightItalic: "Fraunces_200ExtraLight_Italic",
    light: "Fraunces_300Light",
    lightItalic: "Fraunces_300Light_Italic",
    regular: "Fraunces_400Regular",
    regularItalic: "Fraunces_400Regular_Italic",
    medium: "Fraunces_500Medium",
    mediumItalic: "Fraunces_500Medium_Italic",
    semiBold: "Fraunces_600SemiBold",
    semiBoldItalic: "Fraunces_600SemiBold_Italic",
    bold: "Fraunces_700Bold",
    boldItalic: "Fraunces_700Bold_Italic",
    extraBold: "Fraunces_800ExtraBold",
    extraBoldItalic: "Fraunces_800ExtraBold_Italic",
    black: "Fraunces_900Black",
    blackItalic: "Fraunces_900Black_Italic",
  },
  poppins: {
    light: "Poppins_300Light",
    regular: "Poppins_400Regular",
    medium: "Poppins_500Medium",
    semiBold: "Poppins_600SemiBold",
    bold: "Poppins_700Bold",
  },
} as const;

export type ColorType = typeof COLORS;
export type FontType = typeof FONTS;
