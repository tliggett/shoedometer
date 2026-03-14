import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
} from "react-native";
import { useFocusEffect, useRouter } from "expo-router";
import { Text, View } from "@/components/Themed";
import ShoeCard from "@/components/ShoeCard";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/lib/auth-context";
import type { ShoeWithMiles } from "@/types/database";

export default function ShoesListScreen() {
  const [shoes, setShoes] = useState<ShoeWithMiles[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const { user } = useAuth();

  const fetchShoes = useCallback(async () => {
    if (!user) return;

    const { data: shoesData, error: shoesError } = await supabase
      .from("shoes")
      .select("*")
      .eq("user_id", user.id)
      .order("retired", { ascending: true })
      .order("created_at", { ascending: false });

    if (shoesError) {
      console.error("Error fetching shoes:", shoesError);
      setLoading(false);
      return;
    }

    const { data: runsData, error: runsError } = await supabase
      .from("runs")
      .select("shoe_id, distance_miles")
      .eq("user_id", user.id);

    if (runsError) {
      console.error("Error fetching runs:", runsError);
    }

    const milesByShoe: Record<string, number> = {};
    if (runsData) {
      for (const run of runsData) {
        milesByShoe[run.shoe_id] =
          (milesByShoe[run.shoe_id] || 0) + Number(run.distance_miles);
      }
    }

    const shoesWithMiles: ShoeWithMiles[] = (shoesData || []).map((shoe) => ({
      ...shoe,
      max_miles: Number(shoe.max_miles),
      starting_miles: Number(shoe.starting_miles) || 0,
      total_miles: (Number(shoe.starting_miles) || 0) + (milesByShoe[shoe.id] || 0),
    }));

    setShoes(shoesWithMiles);
    setLoading(false);
  }, [user]);

  useFocusEffect(
    useCallback(() => {
      fetchShoes();
    }, [fetchShoes]),
  );

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={shoes}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <ShoeCard
            shoe={item}
            onPress={() => router.push(`/shoe/${item.id}`)}
          />
        )}
        contentContainerStyle={shoes.length === 0 ? styles.centered : styles.list}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyTitle}>No shoes yet</Text>
            <Text style={styles.emptyText}>
              Add your first pair to start tracking mileage
            </Text>
            <Pressable
              style={styles.addButton}
              onPress={() => router.push("/(tabs)/add-shoe")}
            >
              <Text style={styles.addButtonText}>Add Shoe</Text>
            </Pressable>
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
  list: {
    paddingVertical: 8,
  },
  empty: {
    alignItems: "center",
    padding: 24,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: "600",
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 15,
    color: "#666",
    textAlign: "center",
    marginBottom: 24,
  },
  addButton: {
    backgroundColor: "#2f95dc",
    borderRadius: 8,
    paddingHorizontal: 24,
    paddingVertical: 12,
  },
  addButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
});
