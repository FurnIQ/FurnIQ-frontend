import { View, Text, StyleSheet } from "react-native";
import Svg, { Path } from "react-native-svg";
import { COLORS, FONTS } from "../theme";
import { scale } from "../utils/responsive";

type Props = {
  background: "dark" | "light";
};

export default function WordMark({ background }: Props) {
  const isDark = background === "dark";

  const mainColor = isDark
    ? COLORS.brand.primaryAccent[50]
    : COLORS.brand.primaryAccent[900];
  const accentColor = COLORS.brand.primaryAccent[400];

  return (
    <View style={styles.wordmark}>
      <Svg width={scale(16)} height={scale(24)} viewBox="0 0 16 24">
        <Path
          d="M4.45361 14.7465V12.4372V10.1279L8.91547 10.1362C13.0761 10.1434 13.154 10.1448 6.76289 10.1609L6.76454 12.3547L6.65634 12.3798C6.59695 12.3937 6.18095 12.4049 4.91547 12.4042V14.7465H4.45361Z"
          fill={accentColor}
        />
        <Path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M0 0H16V4.78351H4.45361V23.1918H0V0ZM13.4021 10.1361C13.4156 10.1315 13.4268 11.167 13.4268 14.7464H4.91546V12.4041L5.73196 12.4045C6.18095 12.4048 6.59695 12.3936 6.76454 12.3546L6.76289 10.1608L10.0701 10.1526C11.8892 10.1476 13.3885 10.1404 13.4021 10.1361Z"
          fill={mainColor}
        />
      </Svg>

      <Text
        style={[
          styles.logoText,
          { color: mainColor, fontFamily: FONTS.poppins.bold },
        ]}
      >
        Furn<Text style={{ color: accentColor }}>IQ</Text>
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wordmark: {
    flexDirection: "row",
    alignItems: "center",
    gap: scale(4),
  },
  logoText: {
    fontSize: scale(14),
    letterSpacing: 1,
    textTransform: "uppercase",
  },
});
