import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Pressable,
  StyleSheet,
} from "react-native";
import { useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import { Text, View } from "@/components/Themed";
import ProgressBar from "@/components/ProgressBar";
import RunItem from "@/components/RunItem";
import { supabase } from "@/lib/supabase";
import type { Run, Shoe } from "@/types/database";

export default function ShoeDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [shoe, setShoe] = useState<Shoe | null>(null);
  const [runs, setRuns] = useState<Run[]>([]);
  const [totalMiles, setTotalMiles] = useState(0);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    const [shoeResult, runsResult] = await Promise.all([
      supabase.from("shoes").select("*").eq("id", id).single(),
      supabase
        .from("runs")
        .select("*")
        .eq("shoe_id", id)
        .order("date", { ascending: false }),
    ]);

    if (shoeResult.error) {
      console.error("Error fetching shoe:", shoeResult.error);
      setLoading(false);
      return;
    }

    const shoeData = {
      ...shoeResult.data,
      max_miles: Number(shoeResult.data.max_miles),
      starting_miles: Number(shoeResult.data.starting_miles) || 0,
    };
    setShoe(shoeData);

    const runsData = runsResult.data || [];
    setRuns(
      runsData.map((r) => ({
        ...r,
        distance_miles: Number(r.distance_miles),
      })),
    );

    const runMiles = runsData.reduce(
      (sum, r) => sum + Number(r.distance_miles),
      0,
    );
    setTotalMiles(shoeData.starting_miles + runMiles);
    setLoading(false);
  }, [id]);

  useFocusEffect(
    useCallback(() => {
      fetchData();
    }, [fetchData]),
  );

  const handleRetire = async () => {
    if (!shoe) return;

    Alert.alert(
      shoe.retired ? "Unretire Shoe" : "Retire Shoe",
      shoe.retired
        ? "Put this shoe back in rotation?"
        : "This shoe will be marked as retired.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: shoe.retired ? "Unretire" : "Retire",
          style: shoe.retired ? "default" : "destructive",
          onPress: async () => {
            await supabase
              .from("shoes")
              .update({ retired: !shoe.retired })
              .eq("id", shoe.id);
            fetchData();
          },
        },
      ],
    );
  };

  const handleDelete = async () => {
    if (!shoe) return;

    Alert.alert(
      "Delete Shoe",
      "This will permanently delete this shoe and all its runs. This cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            await supabase.from("shoes").delete().eq("id", shoe.id);
            router.back();
          },
        },
      ],
    );
  };

  if (loading || !shoe) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={runs}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <RunItem run={item} />}
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.name}>{shoe.name}</Text>
            {shoe.brand && (
              <Text style={styles.brand}>
                {shoe.brand}
                {shoe.model ? ` ${shoe.model}` : ""}
              </Text>
            )}
            {shoe.retired && <Text style={styles.retiredBadge}>Retired</Text>}

            <View style={styles.statsRow}>
              <View style={styles.stat}>
                <Text style={styles.statValue}>{totalMiles.toFixed(1)}</Text>
                <Text style={styles.statLabel}>miles</Text>
              </View>
              <View style={styles.stat}>
                <Text style={styles.statValue}>{runs.length}</Text>
                <Text style={styles.statLabel}>runs</Text>
              </View>
              <View style={styles.stat}>
                <Text style={styles.statValue}>{shoe.max_miles}</Text>
                <Text style={styles.statLabel}>max miles</Text>
              </View>
            </View>

            <ProgressBar current={totalMiles} max={shoe.max_miles} height={10} />

            <View style={styles.actions}>
              <Pressable
                style={styles.actionButton}
                onPress={() =>
                  router.push({
                    pathname: "/log-run",
                    params: { shoeId: shoe.id, shoeName: shoe.name },
                  })
                }
              >
                <Text style={styles.actionButtonText}>Log Run</Text>
              </Pressable>

              <Pressable
                style={[styles.actionButton, styles.secondaryButton]}
                onPress={handleRetire}
              >
                <Text style={styles.secondaryButtonText}>
                  {shoe.retired ? "Unretire" : "Retire"}
                </Text>
              </Pressable>

              <Pressable
                style={[styles.actionButton, styles.dangerButton]}
                onPress={handleDelete}
              >
                <Text style={styles.dangerButtonText}>Delete</Text>
              </Pressable>
            </View>

            {runs.length > 0 && (
              <Text style={styles.runsHeader}>Run History</Text>
            )}
          </View>
        }
        ListEmptyComponent={
          <View style={styles.emptyRuns}>
            <Text style={styles.emptyText}>No runs logged yet</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  header: {
    padding: 20,
  },
  name: {
    fontSize: 28,
    fontWeight: "bold",
    marginBottom: 4,
  },
  brand: {
    fontSize: 16,
    color: "#666",
    marginBottom: 8,
  },
  retiredBadge: {
    fontSize: 13,
    color: "#999",
    backgroundColor: "#f0f0f0",
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 4,
    overflow: "hidden",
    marginBottom: 8,
  },
  statsRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginVertical: 20,
  },
  stat: {
    alignItems: "center",
  },
  statValue: {
    fontSize: 24,
    fontWeight: "700",
  },
  statLabel: {
    fontSize: 13,
    color: "#666",
    marginTop: 2,
  },
  actions: {
    flexDirection: "row",
    gap: 10,
    marginTop: 20,
  },
  actionButton: {
    flex: 1,
    backgroundColor: "#2f95dc",
    borderRadius: 8,
    padding: 12,
    alignItems: "center",
  },
  actionButtonText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 14,
  },
  secondaryButton: {
    backgroundColor: "transparent",
    borderWidth: 1,
    borderColor: "#2f95dc",
  },
  secondaryButtonText: {
    color: "#2f95dc",
    fontWeight: "600",
    fontSize: 14,
  },
  dangerButton: {
    backgroundColor: "transparent",
    borderWidth: 1,
    borderColor: "#F44336",
  },
  dangerButtonText: {
    color: "#F44336",
    fontWeight: "600",
    fontSize: 14,
  },
  runsHeader: {
    fontSize: 18,
    fontWeight: "600",
    marginTop: 28,
    marginBottom: 4,
  },
  emptyRuns: {
    padding: 24,
    alignItems: "center",
  },
  emptyText: {
    color: "#666",
    fontSize: 15,
  },
});
