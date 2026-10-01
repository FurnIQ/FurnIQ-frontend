// components/CategoryCard.tsx
import { Pressable, Text, StyleSheet } from "react-native";
import { COLORS, FONTS } from "../theme";
import { scale } from "../utils/responsive";

type CategoryCardProps = {
  label: string;
  icon: (props: { selected?: boolean }) => React.JSX.Element;
  selected: boolean;
  onPress: () => void;
};

export default function CategoryCard({
  label,
  icon: Icon,
  selected,
  onPress,
}: CategoryCardProps) {
  return (
    <Pressable
      style={[styles.card, selected && styles.cardSelected]}
      onPress={onPress}
    >
      <Icon selected={selected} />

      <Text style={[styles.label, selected && styles.labelSelected]}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    width: "30%",
    // height: scale(104.52),
    backgroundColor: COLORS.neutrals[100],
    borderColor: COLORS.neutrals[300],
    borderWidth: 0.8,
    paddingTop: scale(28),
    paddingBottom: scale(16),
    paddingHorizontal: scale(8),
    borderRadius: scale(12),
    alignItems: "center",
    justifyContent: "space-between",
    aspectRatio: 1.0333,
  },
  cardSelected: {
    backgroundColor: COLORS.brand.primaryAccent[900],
  },
  label: {
    fontFamily: FONTS.inter.semiBold,
    fontSize: scale(10),
    color: COLORS.text.light.secondary,
  },
  labelSelected: {
    color: COLORS.text.dark.primary,
  },
});
