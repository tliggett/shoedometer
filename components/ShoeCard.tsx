import { Pressable, StyleSheet } from "react-native";
import { Text, View } from "@/components/Themed";
import ProgressBar from "./ProgressBar";
import type { ShoeWithMiles } from "@/types/database";

interface ShoeCardProps {
  shoe: ShoeWithMiles;
  onPress: () => void;
}

export default function ShoeCard({ shoe, onPress }: ShoeCardProps) {
  const ratio = shoe.total_miles / shoe.max_miles;

  return (
    <Pressable
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
      onPress={onPress}
    >
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <Text style={styles.name}>{shoe.name}</Text>
          {shoe.retired && <Text style={styles.retiredBadge}>Retired</Text>}
        </View>
        {shoe.brand && (
          <Text style={styles.brand}>
            {shoe.brand}
            {shoe.model ? ` ${shoe.model}` : ""}
          </Text>
        )}
      </View>

      <View style={styles.milesRow}>
        <Text style={styles.miles}>
          {shoe.total_miles.toFixed(1)} mi
        </Text>
        <Text style={styles.maxMiles}>/ {shoe.max_miles} mi</Text>
      </View>

      <ProgressBar current={shoe.total_miles} max={shoe.max_miles} />

      {ratio >= 0.8 && !shoe.retired && (
        <Text style={styles.warning}>
          {ratio >= 1 ? "Over mileage limit!" : "Approaching mileage limit"}
        </Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 16,
    marginVertical: 6,
    borderWidth: 1,
    borderColor: "#e0e0e0",
  },
  pressed: {
    opacity: 0.7,
  },
  header: {
    marginBottom: 12,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  name: {
    fontSize: 18,
    fontWeight: "600",
  },
  retiredBadge: {
    fontSize: 12,
    color: "#999",
    backgroundColor: "#f0f0f0",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    overflow: "hidden",
  },
  brand: {
    fontSize: 14,
    color: "#666",
    marginTop: 2,
  },
  milesRow: {
    flexDirection: "row",
    alignItems: "baseline",
    marginBottom: 8,
  },
  miles: {
    fontSize: 20,
    fontWeight: "700",
  },
  maxMiles: {
    fontSize: 14,
    color: "#999",
    marginLeft: 4,
  },
  warning: {
    color: "#F44336",
    fontSize: 13,
    fontWeight: "500",
    marginTop: 6,
  },
});
