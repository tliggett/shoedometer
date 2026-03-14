import { useEffect, useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Text, View } from "@/components/Themed";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/lib/auth-context";
import type { Shoe } from "@/types/database";

export default function LogRunScreen() {
  const { shoeId, shoeName } = useLocalSearchParams<{
    shoeId?: string;
    shoeName?: string;
  }>();
  const router = useRouter();
  const { user } = useAuth();

  const [shoes, setShoes] = useState<Shoe[]>([]);
  const [selectedShoeId, setSelectedShoeId] = useState(shoeId || "");
  const [distance, setDistance] = useState("");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user) return;
    supabase
      .from("shoes")
      .select("*")
      .eq("user_id", user.id)
      .eq("retired", false)
      .order("name")
      .then(({ data }) => {
        if (data) {
          setShoes(
            data.map((s) => ({ ...s, max_miles: Number(s.max_miles) })),
          );
        }
      });
  }, [user]);

  const handleSave = async () => {
    if (!selectedShoeId) {
      Alert.alert("Error", "Please select a shoe");
      return;
    }

    const dist = parseFloat(distance);
    if (isNaN(dist) || dist <= 0) {
      Alert.alert("Error", "Please enter a valid distance");
      return;
    }

    if (!date.match(/^\d{4}-\d{2}-\d{2}$/)) {
      Alert.alert("Error", "Please enter a valid date (YYYY-MM-DD)");
      return;
    }

    if (!user) return;

    setLoading(true);
    const { error } = await supabase.from("runs").insert({
      user_id: user.id,
      shoe_id: selectedShoeId,
      distance_miles: dist,
      date,
      notes: notes.trim() || null,
    });
    setLoading(false);

    if (error) {
      Alert.alert("Error", error.message);
      return;
    }

    router.back();
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.field}>
          <Text style={styles.label}>Shoe *</Text>
          {shoeId && shoeName ? (
            <View style={styles.selectedShoe}>
              <Text style={styles.selectedShoeText}>{shoeName}</Text>
            </View>
          ) : (
            <View style={styles.shoeList}>
              {shoes.map((shoe) => (
                <Pressable
                  key={shoe.id}
                  style={[
                    styles.shoeOption,
                    selectedShoeId === shoe.id && styles.shoeOptionSelected,
                  ]}
                  onPress={() => setSelectedShoeId(shoe.id)}
                >
                  <Text
                    style={[
                      styles.shoeOptionText,
                      selectedShoeId === shoe.id &&
                        styles.shoeOptionTextSelected,
                    ]}
                  >
                    {shoe.name}
                  </Text>
                </Pressable>
              ))}
              {shoes.length === 0 && (
                <Text style={styles.noShoes}>
                  No active shoes. Add a shoe first.
                </Text>
              )}
            </View>
          )}
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Distance (miles) *</Text>
          <TextInput
            style={styles.input}
            placeholder="0.0"
            placeholderTextColor="#999"
            value={distance}
            onChangeText={setDistance}
            keyboardType="decimal-pad"
          />
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Date *</Text>
          <TextInput
            style={styles.input}
            placeholder="YYYY-MM-DD"
            placeholderTextColor="#999"
            value={date}
            onChangeText={setDate}
          />
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Notes</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Optional notes about this run"
            placeholderTextColor="#999"
            value={notes}
            onChangeText={setNotes}
            multiline
            numberOfLines={3}
          />
        </View>

        <Pressable
          style={[styles.button, loading && styles.buttonDisabled]}
          onPress={handleSave}
          disabled={loading}
        >
          <Text style={styles.buttonText}>
            {loading ? "Saving..." : "Save Run"}
          </Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scroll: {
    padding: 24,
  },
  field: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 14,
    fontSize: 16,
    backgroundColor: "#fff",
    color: "#000",
  },
  textArea: {
    minHeight: 80,
    textAlignVertical: "top",
  },
  selectedShoe: {
    backgroundColor: "#e8f4fd",
    borderRadius: 8,
    padding: 14,
  },
  selectedShoeText: {
    fontSize: 16,
    fontWeight: "500",
    color: "#2f95dc",
  },
  shoeList: {
    gap: 8,
  },
  shoeOption: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 14,
  },
  shoeOptionSelected: {
    borderColor: "#2f95dc",
    backgroundColor: "#e8f4fd",
  },
  shoeOptionText: {
    fontSize: 16,
  },
  shoeOptionTextSelected: {
    color: "#2f95dc",
    fontWeight: "500",
  },
  noShoes: {
    color: "#666",
    fontSize: 15,
    textAlign: "center",
    padding: 16,
  },
  button: {
    backgroundColor: "#2f95dc",
    borderRadius: 8,
    padding: 16,
    alignItems: "center",
    marginTop: 12,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
});
