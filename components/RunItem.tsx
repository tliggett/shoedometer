import { StyleSheet } from "react-native";
import { Text, View } from "@/components/Themed";
import type { Run } from "@/types/database";

interface RunItemProps {
  run: Run;
}

export default function RunItem({ run }: RunItemProps) {
  const date = new Date(run.date + "T00:00:00");
  const formatted = date.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  return (
    <View style={styles.container}>
      <View style={styles.left}>
        <Text style={styles.date}>{formatted}</Text>
        {run.notes ? (
          <Text style={styles.notes} numberOfLines={1}>
            {run.notes}
          </Text>
        ) : null}
      </View>
      <Text style={styles.distance}>{run.distance_miles.toFixed(1)} mi</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#e0e0e0",
  },
  left: {
    flex: 1,
    marginRight: 16,
  },
  date: {
    fontSize: 15,
    fontWeight: "500",
  },
  notes: {
    fontSize: 13,
    color: "#666",
    marginTop: 2,
  },
  distance: {
    fontSize: 16,
    fontWeight: "600",
  },
});
