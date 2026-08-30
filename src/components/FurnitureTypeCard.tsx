import { Pressable, Text, View, StyleSheet } from "react-native";
import CheckIcon from "./icons/CheckIcon";
import { COLORS, FONTS } from "../theme";
import { scale } from "../utils/responsive";

type FurnitureTypeCardProps = {
  label: string;
  icon: (props: { selected?: boolean }) => React.JSX.Element;
  selected: boolean;
  onPress: () => void;
};

export default function FurnitureTypeCard({
  label,
  icon: Icon,
  selected,
  onPress,
}: FurnitureTypeCardProps) {
  return (
    <Pressable
      style={[styles.card, selected && styles.cardSelected]}
      onPress={onPress}
    >
      {selected && (
        <View style={styles.checkBadge}>
          <CheckIcon />
        </View>
      )}

      <Icon selected={selected} />

      <Text style={[styles.label, selected && styles.labelSelected]}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    width: scale(108),
    height: scale(104.52),
    backgroundColor: COLORS.neutrals[100],
    borderColor: COLORS.neutrals[300],
    borderWidth: 0.8,
    paddingTop: scale(28),
    paddingBottom: scale(16),
    paddingHorizontal: scale(8),
    borderRadius: scale(12),
  },
  cardSelected: {
    backgroundColor: COLORS.brand.primaryAccent[900],
  },
  checkBadge: {
    position: "absolute",
    top: scale(8),
    right: scale(82),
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
