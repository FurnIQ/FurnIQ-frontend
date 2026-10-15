// screens/design/DeliverablesScreen.tsx
import React, { useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ActivityIndicator,
} from "react-native";
import * as Haptics from "expo-haptics";
import type { File } from "expo-file-system";
import BackHeader from "../../components/BackHeader";
import RulerDivider from "../../components/RulerDivider";
import ErrorCard from "../../components/ErrorCard";
import DeliverableRow, {
  DeliverableKind,
} from "../../components/deliverables/DeliverableRow";
import DownloadFlight, {
  FlightOrigin,
} from "../../components/deliverables/DownloadFlight";
import DownloadDoneOverlay from "../../components/deliverables/DownloadDoneOverlay";
import { useDeliverableDownload } from "../../hooks/useDeliverableDownload";
import { useCurrentDesign } from "../../store/currentDesignStore";
import {
  downloadDesignImage,
  downloadMaterialsPdf,
  downloadQuotePdf,
  shareFile,
  FileTarget,
} from "../../services/fileService";
import { formatNumber } from "../../utils/format";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RouteProp } from "@react-navigation/native";
import { MainStackParamList } from "../../navigation/MainNavigator";
import { scale } from "../../utils/responsive";
import { COLORS, FONTS } from "../../theme";
import { DownloadIcon } from "../../components/deliverables/icons";
import { downloadAllZip } from "../../services/fileService";

type DeliverablesScreenProps = {
  navigation: NativeStackNavigationProp<MainStackParamList, "Deliverables">;
  route: RouteProp<MainStackParamList, "Deliverables">;
};

type RowConfig = {
  key: DeliverableKind;
  title: string;
  subtitle: string;
  toastLabel: string; // "<toastLabel> download started"
  unavailable?: boolean;
  fetch: (target: FileTarget) => Promise<File>;
};

export default function DeliverablesScreen({
  navigation,
  route,
}: DeliverablesScreenProps) {
  const { projectId, grandTotal } = route.params;
  const { design, clientName } = useCurrentDesign();
  const dl = useDeliverableDownload();

  const [sharingKey, setSharingKey] = useState<string | null>(null);
  const [shareFailed, setShareFailed] = useState(false);
  const retryRef = useRef<(() => void) | null>(null);

  if (!design) {
    return (
      <View style={styles.container}>
        <Text>No design found.</Text>
      </View>
    );
  }

  const baseName = `${clientName ?? "project"} ${design.furnitureType}`;

  const rows: RowConfig[] = [
    {
      key: "image",
      title: "Design image",
      subtitle: "Image · Grain render",
      toastLabel: "Design image",
      unavailable: !design.imageUrl,
      fetch: (target) =>
        downloadDesignImage(design.imageUrl as string, baseName, target),
    },
    {
      key: "cutlist",
      title: "Cut list",
      subtitle: "PDF · Shopping list",
      toastLabel: "Cut list",
      fetch: (target) => downloadMaterialsPdf(projectId, baseName, target),
    },
    {
      key: "quote",
      title: "Client quote",
      // grandTotal only arrives from the estimator; a card tap has no total yet
      subtitle:
        grandTotal != null
          ? `PDF · ₦ ${formatNumber(grandTotal)} total`
          : "PDF · Ready to send",
      toastLabel: "Client quote",
      fetch: (target) => downloadQuotePdf(projectId, baseName, target),
    },
  ];

  const anyBusy = dl.busyKey !== null || sharingKey !== null;
  const allFilesRef = useRef<View>(null);

  const handleDownloadAll = () => {
    if (anyBusy) return;
    allFilesRef.current?.measureInWindow((x, y, width, height) => {
      retryRef.current = handleDownloadAll;
      dl.start(
        "all",
        { x: x + width / 2, y: y + height / 2 },
        "All files",
        () =>
          downloadAllZip(
            projectId,
            design.imageUrl ?? null,
            baseName,
            "documents",
          ),
      );
    });
  };

  // Download: flight + toast + done overlay. Saves into the app's Documents folder.
  const handleDownload = (row: RowConfig, origin: FlightOrigin) => {
    retryRef.current = () => handleDownload(row, origin);
    dl.start(row.key, origin, row.toastLabel, () => row.fetch("documents"));
  };

  // Share: no flight, just the iOS share sheet.
  const handleShare = async (row: RowConfig) => {
    if (anyBusy) return;
    retryRef.current = () => handleShare(row);
    setSharingKey(row.key);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    try {
      const file = await row.fetch("cache");
      await shareFile(file);
    } catch {
      setShareFailed(true);
    } finally {
      setSharingKey(null);
    }
  };

  const errorVisible = dl.failed || shareFailed;

  return (
    <View style={styles.container}>
      <BackHeader
        label="Projects"
        onPress={() =>
          navigation.reset({ index: 0, routes: [{ name: "Home" }] })
        }
      />
      <RulerDivider />

      <View style={styles.headerRow}>
        <View style={styles.headerBlock}>
          <Text style={styles.eyebrow}>DELIVERABLES</Text>
          <Text style={styles.headline}>{"Everything’s\nready."}</Text>
        </View>
        <Pressable
          ref={allFilesRef}
          onPress={handleDownloadAll}
          disabled={anyBusy}
          accessibilityRole="button"
          accessibilityLabel="Download all files"
          style={[
            styles.allFilesBtn,
            anyBusy && dl.busyKey !== "all" && styles.allFilesBtnDisabled,
          ]}
        >
          {dl.busyKey === "all" ? (
            <ActivityIndicator size="small" color={COLORS.neutrals[500]} />
          ) : (
            <>
              <DownloadIcon
                size={scale(18)}
                color={COLORS.text.light.primary}
              />
              <Text style={styles.allFilesText}>All files</Text>
            </>
          )}
        </Pressable>
      </View>

      <View style={styles.chip}>
        <View style={styles.chipDot} />
        <Text style={styles.chipText} numberOfLines={1}>
          {clientName ?? "Project"} · {design.furnitureType}
        </Text>
      </View>

      <View style={styles.rows}>
        {rows.map((row) => (
          <DeliverableRow
            key={row.key}
            kind={row.key}
            title={row.title}
            subtitle={row.subtitle}
            downloading={dl.busyKey === row.key}
            disabled={
              row.unavailable === true || (anyBusy && dl.busyKey !== row.key)
            }
            onDownload={(origin) => handleDownload(row, origin)}
            onShare={() => handleShare(row)}
          />
        ))}
      </View>

      <DownloadFlight origin={dl.flightOrigin} onArrived={dl.onFlightArrived} />
      {dl.showDone && <DownloadDoneOverlay onFinished={dl.onDoneFinished} />}

      <ErrorCard
        visible={errorVisible}
        type="server"
        onRetry={() => {
          dl.clearFailed();
          setShareFailed(false);
          retryRef.current?.();
        }}
        onDismiss={() => {
          dl.clearFailed();
          setShareFailed(false);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    flex: 1,
    paddingHorizontal: scale(28),
    paddingVertical: scale(56),
    gap: scale(24),
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    gap: scale(12),
  },
  headerBlock: { gap: scale(4), flexShrink: 1 },
  eyebrow: {
    fontFamily: FONTS.inter.medium,
    color: COLORS.brand.primaryAccent[400],
    fontSize: scale(14),
  },
  headline: { fontFamily: FONTS.fraunces.semiBoldItalic, fontSize: scale(27) },
  chip: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: scale(8),
    paddingVertical: scale(10),
    paddingHorizontal: scale(14),
    borderRadius: scale(30),
    borderWidth: 1,
    borderColor: COLORS.neutrals[300],
    backgroundColor: COLORS.brand.surface.light[100],
  },
  chipDot: {
    width: scale(10),
    height: scale(10),
    borderRadius: scale(5),
    borderWidth: scale(1.5),
    borderColor: COLORS.brand.primaryAccent[400],
  },
  chipText: {
    fontFamily: FONTS.inter.medium,
    fontSize: scale(14),
    letterSpacing: 0.3,
    color: COLORS.text.light.secondary,
  },
  rows: { gap: scale(12) },
  allFilesBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: scale(8),
    paddingVertical: scale(12),
    paddingHorizontal: scale(16),
    borderRadius: scale(8),
    borderWidth: 1,
    borderColor: COLORS.neutrals[300],
    backgroundColor: COLORS.brand.surface.light[100],
  },
  allFilesBtnDisabled: { opacity: 0.55 },
  allFilesText: {
    fontFamily: FONTS.inter.medium,
    fontSize: scale(15),
    color: COLORS.text.light.primary,
  },
});
