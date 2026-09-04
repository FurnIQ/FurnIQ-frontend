// utils/categoryIcons.ts (or wherever makes sense in your structure)
import BedroomIcon from "../components/icons/BedroomIcon";
import LivingRoomIcon from "../components/icons/LivingRoomIcon";
import StorageIcon from "../components/icons/StorageIcon";
import KitchenIcon from "../components/icons/KitchenIcon";
import OfficeIcon from "../components/icons/OfficeIcon";
import DefaultCategoryIcon from "../components/icons/DefaultCategoryIcon";

export const CATEGORY_ICONS: Record<
  string,
  (props: { selected?: boolean }) => React.JSX.Element
> = {
  Bedroom: BedroomIcon,
  "Living Room": LivingRoomIcon,
  Storage: StorageIcon,
  Kitchen: KitchenIcon,
  Office: OfficeIcon,
};

export function getCategoryIcon(category: string) {
  return CATEGORY_ICONS[category] ?? DefaultCategoryIcon;
}
