import { View, Text, Pressable } from "react-native";
import { useAuth } from "../../store/authStore";

export default function HomeScreen() {
  const auth = useAuth();
  const { user } = auth;

  const displayName = user?.businessName || user?.fullName;

  return (
    <View>
      <Text>Hi {displayName}</Text>
      <Pressable onPress={auth.logout}>
        <Text>logout</Text>
      </Pressable>
    </View>
  );
}
