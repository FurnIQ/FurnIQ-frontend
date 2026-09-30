import { View, Pressable, Text, StyleSheet } from "react-native";
import Svg, { Path } from "react-native-svg";
import { scale } from "../utils/responsive";
import { COLORS, FONTS } from "../theme";
import { StyleProp, ViewStyle } from "react-native";

type BackHeaderProps = {
  label: string;
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
};

export default function BackHeader({ label, onPress, style }: BackHeaderProps) {
  return (
    <View style={[styles.fullWidthWrapper, style]}>
      <Pressable style={styles.container} onPress={onPress}>
        <Svg
          width={scale(18)}
          height={scale(18)}
          viewBox="0 0 18 18"
          fill="none"
        >
          <Path
            d="M5.86875 9.7501L9.54376 13.4251C9.69376 13.5751 9.76575 13.7501 9.75975 13.9501C9.75375 14.1501 9.6755 14.3251 9.525 14.4751C9.375 14.6126 9.20001 14.6846 9 14.6911C8.8 14.6976 8.62501 14.6256 8.47501 14.4751L3.525 9.5251C3.45 9.4501 3.39675 9.36885 3.36525 9.28135C3.33375 9.19385 3.3185 9.1001 3.3195 9.0001C3.3205 8.9001 3.33625 8.80635 3.36675 8.71885C3.39725 8.63135 3.45025 8.5501 3.52575 8.4751L8.47575 3.5251C8.61325 3.3876 8.78525 3.31885 8.99176 3.31885C9.19826 3.31885 9.37626 3.3876 9.52576 3.5251C9.67576 3.6751 9.75076 3.85335 9.75076 4.05985C9.75076 4.26635 9.67576 4.44435 9.52576 4.59385L5.86875 8.2501H14.25C14.4625 8.2501 14.6408 8.3221 14.7848 8.4661C14.9288 8.6101 15.0005 8.7881 15 9.0001C14.9995 9.2121 14.9275 9.39035 14.784 9.53485C14.6405 9.67935 14.4625 9.7511 14.25 9.7501H5.86875Z"
            fill={COLORS.text.light.primary}
          />
        </Svg>

        <Text style={styles.label}>{label}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  fullWidthWrapper: {
    flexDirection: "row",
    alignItems: "center",
  },
  container: {
    gap: scale(8),
    flexDirection: "row",
    alignItems: "center",
    width: "auto",
  },
  label: {
    fontFamily: FONTS.inter.regular,
    fontSize: scale(14),
    letterSpacing: 0.3,
    color: COLORS.text.light.secondary,
  },
});
