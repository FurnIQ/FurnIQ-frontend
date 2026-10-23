// screens/design/CostEstimatorScreen.tsx
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Pressable,
  ActivityIndicator,
} from "react-native";
import BackHeader from "../../components/BackHeader";
import RulerDivider from "../../components/RulerDivider";
import ErrorCard from "../../components/ErrorCard";
import AccordionCard from "../../components/AccordionCard";
import GrandTotalStrip from "../../components/GrandTotalStrip";
import MaterialsPricing, {
  MaterialPrices,
} from "../../components/estimator/MaterialsPricing";
import LabourInput from "../../components/estimator/LabourInput";
import DeliveryOptions from "../../components/estimator/DeliveryOptions";
import OverheadMargin from "../../components/estimator/OverheadMargin";
import { useCurrentDesign } from "../../store/currentDesignStore";
import { useAuth } from "../../store/authStore";
import { formatNumber } from "../../utils/format";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RouteProp } from "@react-navigation/native";
import { MainStackParamList } from "../../navigation/MainNavigator";
import { scale } from "../../utils/responsive";
import { COLORS, FONTS } from "../../theme";
import { computeQuote } from "../../utils/computeQuote";
import {
  loadLastEstimate,
  saveLastEstimate,
} from "../../utils/lastEstimateStorage";
import { estimateProject } from "../../services/costService";
import {
  getErrorType,
  getInsufficientCreditsMessage,
} from "../../services/api";
import { useToast } from "../../store/toastStore";
import { useWorkshopSettings } from "../../store/workshopSettingsStore";

type CostEstimatorScreenProps = {
  navigation: NativeStackNavigationProp<MainStackParamList, "CostEstimator">;
  route: RouteProp<MainStackParamList, "CostEstimator">;
};

type CardKey = "materials" | "labour" | "delivery" | "overhead";

export default function CostEstimatorScreen({
  navigation,
  route,
}: CostEstimatorScreenProps) {
  const { projectId, breakdown } = route.params;
  const { design, clientName } = useCurrentDesign();
  const { show } = useToast();
  const { user } = useAuth();
  const { settings, loaded: settingsLoaded } = useWorkshopSettings();

  // one card open at a time; null = all collapsed
  const [openCard, setOpenCard] = useState<CardKey | null>("materials");

  const [prices, setPrices] = useState<MaterialPrices>(() =>
    Object.fromEntries(Object.keys(breakdown).map((m) => [m, null])),
  );
  const [labour, setLabour] = useState<number | null>(null);
  const [delivery, setDelivery] = useState<number | null>(null);
  const [overhead, setOverhead] = useState<number | null>(null);
  const [profitMargin, setProfitMargin] = useState<number | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [errorVisible, setErrorVisible] = useState(false);
  const [errorType, setErrorType] = useState<"network" | "server" | "ai">(
    "server",
  );

  // Prefill order: settings -> last job -> empty. Every line only fills a field that is still
  // empty, so it never overwrites something the user already typed while the read was in
  // flight, and running it twice is harmless.
  //  - labour: settings only (it is job-specific, so never carried over from the last job)
  //  - overhead %, profit %, delivery: settings first, then the last job
  //  - material prices: last job only (there is no setting for them)
  useEffect(() => {
    if (!user?.id || !settingsLoaded) return;
    let cancelled = false;

    (async () => {
      const last = await loadLastEstimate(user.id);
      if (cancelled) return;

      const zonePrice = settings.deliveryPrices[settings.defaultZone];

      setLabour((cur) => cur ?? settings.labourRate);
      setOverhead(
        (cur) =>
          cur ?? settings.overheadPercent ?? last?.overheadPercent ?? null,
      );
      setProfitMargin(
        (cur) =>
          cur ??
          settings.profitMarginPercent ??
          last?.profitMarginPercent ??
          null,
      );
      setDelivery((cur) => cur ?? zonePrice ?? last?.deliveryCost ?? null);

      if (last) {
        setPrices((cur) => {
          const next = { ...cur };
          for (const material of Object.keys(breakdown)) {
            const saved = last.materialPrices[material];
            if (next[material] === null && saved !== undefined) {
              next[material] = saved;
            }
          }
          return next;
        });
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [user?.id, settingsLoaded]);

  if (!design) {
    return (
      <View style={styles.container}>
        <Text>No design found.</Text>
      </View>
    );
  }

  const toggle = (key: CardKey) =>
    setOpenCard((current) => (current === key ? null : key));

  const handlePriceChange = (material: string, price: number | null) =>
    setPrices((prev) => ({ ...prev, [material]: price }));

  // ---- live preview (server's grandTotal is the one shown after Generate) ----
  const quote = computeQuote({
    breakdown,
    prices,
    labour,
    delivery,
    overhead,
    profitMargin,
  });

  // ---- collapsed header values ----
  const money = (n: number | null) =>
    n === null ? "—" : `₦ ${formatNumber(n)}`;

  const anyPriceEntered = Object.values(prices).some((p) => p !== null);
  const materialsValue = anyPriceEntered ? money(quote.materialCost) : "—";

  const overheadValue =
    overhead === null && profitMargin === null
      ? "—"
      : `${overhead ?? 0}% · ${profitMargin ?? 0}%`;

  const anythingEntered =
    anyPriceEntered ||
    [labour, delivery, overhead, profitMargin].some((v) => v !== null);
  const total: number | null = anythingEntered ? quote.grandTotal : null;

  // ---- generate quote ----
  // every material in the breakdown needs a price, or POST /estimate returns 400.
  // 0 counts as filled (delivery can legitimately be 0), only null is empty.
  const canGenerate =
    Object.keys(breakdown).every((m) => prices[m] !== null) &&
    labour !== null &&
    delivery !== null &&
    overhead !== null &&
    profitMargin !== null;

  const handleGenerateQuote = async () => {
    if (!canGenerate || submitting) return;

    setErrorVisible(false);
    setSubmitting(true);

    const materialPrices = Object.fromEntries(
      Object.entries(prices).map(([m, p]) => [m, p as number]),
    );

    try {
      // 5 credits on every call. Response is { message, estimateId, estimate };
      // the server's estimate.grandTotal is the number to show from here on.
      const { estimate } = await estimateProject(projectId, {
        materialPrices,
        labourCost: labour as number,
        deliveryCost: delivery as number,
        overheadPercent: overhead as number,
        profitMarginPercent: profitMargin as number,
      });

      if (user?.id) {
        void saveLastEstimate(user.id, {
          deliveryCost: delivery,
          overheadPercent: overhead,
          profitMarginPercent: profitMargin,
          materialPrices,
        });
      }

      // reset (not navigate) so back never lands here and re-runs the paid call
      show("quoteGenerated");
      navigation.reset({
        index: 1,
        routes: [
          { name: "Home" },
          {
            name: "Deliverables",
            params: { projectId, grandTotal: estimate.grandTotal },
          },
        ],
      });
    } catch (err) {
      const creditsMsg = getInsufficientCreditsMessage(err);
      if (creditsMsg) {
        show("insufficientCredits");
      } else {
        setErrorType(getErrorType(err));
        setErrorVisible(true);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View style={styles.container}>
      <BackHeader
        label="Material breakdown"
        onPress={() => navigation.goBack()}
      />
      <RulerDivider />

      <View style={styles.headerBlock}>
        <Text style={styles.eyebrow}>QUOTATION</Text>
        <Text style={styles.headline}>Build the client’s price.</Text>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.cards}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        automaticallyAdjustKeyboardInsets
        showsVerticalScrollIndicator={false}
      >
        <AccordionCard
          index="01"
          title="Materials"
          value={materialsValue}
          expanded={openCard === "materials"}
          onToggle={() => toggle("materials")}
          bodyStyle={{ padding: 0 }}
        >
          <MaterialsPricing
            breakdown={breakdown}
            prices={prices}
            onPriceChange={handlePriceChange}
          />
        </AccordionCard>

        <AccordionCard
          index="02"
          title="Labour"
          value={money(labour)}
          expanded={openCard === "labour"}
          onToggle={() => toggle("labour")}
        >
          <LabourInput value={labour} onChange={setLabour} />
        </AccordionCard>

        <AccordionCard
          index="03"
          title="Delivery"
          value={money(delivery)}
          expanded={openCard === "delivery"}
          onToggle={() => toggle("delivery")}
        >
          <DeliveryOptions
            value={delivery}
            onChange={setDelivery}
            stateName={settings.state}
            prices={settings.deliveryPrices}
            defaultZone={settings.defaultZone}
            onSetPrices={() => navigation.navigate("Settings")}
          />
        </AccordionCard>

        <AccordionCard
          index="04"
          title="Overhead & Margin"
          value={overheadValue}
          expanded={openCard === "overhead"}
          onToggle={() => toggle("overhead")}
        >
          <OverheadMargin
            overhead={overhead}
            profitMargin={profitMargin}
            onOverheadChange={setOverhead}
            onProfitMarginChange={setProfitMargin}
          />
        </AccordionCard>
      </ScrollView>

      <View style={styles.bottom}>
        <GrandTotalStrip
          total={total}
          clientName={clientName ?? ""}
          furnitureType={design.furnitureType}
        />
        <Pressable
          onPress={handleGenerateQuote}
          disabled={!canGenerate || submitting}
          accessibilityRole="button"
          accessibilityState={{
            disabled: !canGenerate || submitting,
            busy: submitting,
          }}
          style={({ pressed }) => [
            styles.generateBtn,
            (!canGenerate || submitting) && styles.generateBtnDisabled,
            pressed && styles.generateBtnPressed,
          ]}
        >
          {submitting ? (
            <ActivityIndicator color={COLORS.text.dark.primary} />
          ) : (
            <Text style={styles.generateBtnText}>Generate quote</Text>
          )}
        </Pressable>
      </View>

      <ErrorCard
        visible={errorVisible}
        type={errorType}
        onRetry={handleGenerateQuote}
        onDismiss={() => setErrorVisible(false)}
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
  headerBlock: { gap: scale(4) },
  eyebrow: {
    fontFamily: FONTS.inter.medium,
    color: COLORS.brand.primaryAccent[400],
    fontSize: scale(14),
  },
  headline: { fontFamily: FONTS.fraunces.semiBoldItalic, fontSize: scale(27) },
  scroll: { flex: 1 },
  cards: { gap: scale(12) },
  bottom: { width: "100%", gap: scale(16) },
  generateBtn: {
    width: "100%",
    paddingVertical: scale(20),
    backgroundColor: COLORS.brand.primaryAccent[400],
    alignItems: "center",
    justifyContent: "center",
    borderRadius: scale(8),
  },
  generateBtnDisabled: {
    opacity: 0.6,
    backgroundColor: COLORS.brand.primaryAccent[600],
  },
  generateBtnPressed: {
    opacity: 0.8,
    backgroundColor: COLORS.brand.primaryAccent[500],
  },
  generateBtnText: {
    fontFamily: FONTS.inter.semiBold,
    fontSize: scale(16),
    letterSpacing: 0.4,
    color: COLORS.text.dark.primary,
  },
});
