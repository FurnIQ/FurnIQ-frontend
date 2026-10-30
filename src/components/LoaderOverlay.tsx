import { useEffect, useState } from "react";
import { ActivityIndicator, Modal, StyleSheet, View } from "react-native";
import { useLoaderActive } from "../store/loaderStore";
import { COLORS } from "../theme";
import { RiveView, Fit, useRiveFile } from "@rive-app/react-native";
import { scale } from "../utils/responsive";

// Fast calls never flash: the overlay only appears if the wait passes this.
const SHOW_DELAY_MS = 300;

export default function LoaderOverlay() {
  const active = useLoaderActive();
  const [visible, setVisible] = useState(false);

  const { riveFile } = useRiveFile(
    require("../../assets/furniq-min-loader.riv"),
  );

  useEffect(() => {
    if (!active) {
      setVisible(false);
      return;
    }
    const t = setTimeout(() => setVisible(true), SHOW_DELAY_MS);
    return () => clearTimeout(t);
  }, [active]);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={() => {}} // swallow Android back while loading
    >
      <View style={styles.scrim}>
        {riveFile ? (
          <RiveView
            file={riveFile}
            fit={Fit.Contain}
            autoPlay
            style={styles.rive}
          />
        ) : (
          <ActivityIndicator
            size="large"
            color={COLORS.brand.primaryAccent[500]}
          />
        )}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  scrim: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: `${COLORS.brand.surface.light[50]}66`,
  },
  rive: { width: scale(150), height: scale(150) },
});
