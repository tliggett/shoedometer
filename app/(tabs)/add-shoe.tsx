import { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
} from "react-native";
import { useRouter } from "expo-router";
import { Text, View } from "@/components/Themed";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/lib/auth-context";

export default function AddShoeScreen() {
  const [name, setName] = useState("");
  const [brand, setBrand] = useState("");
  const [model, setModel] = useState("");
  const [maxMiles, setMaxMiles] = useState("500");
  const [startingMiles, setStartingMiles] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { user } = useAuth();

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert("Error", "Shoe name is required");
      return;
    }

    const miles = parseFloat(maxMiles);
    if (isNaN(miles) || miles <= 0) {
      Alert.alert("Error", "Max miles must be a positive number");
      return;
    }

    const starting = startingMiles ? parseFloat(startingMiles) : 0;
    if (isNaN(starting) || starting < 0) {
      Alert.alert("Error", "Starting miles must be a non-negative number");
      return;
    }

    if (!user) return;

    setLoading(true);
    const { error } = await supabase.from("shoes").insert({
      user_id: user.id,
      name: name.trim(),
      brand: brand.trim() || null,
      model: model.trim() || null,
      max_miles: miles,
      starting_miles: starting,
      retired: false,
    });
    setLoading(false);

    if (error) {
      Alert.alert("Error", error.message);
      return;
    }

    setName("");
    setBrand("");
    setModel("");
    setMaxMiles("500");
    setStartingMiles("");
    router.navigate("/(tabs)");
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.field}>
          <Text style={styles.label}>Name *</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. Daily Trainer"
            placeholderTextColor="#999"
            value={name}
            onChangeText={setName}
          />
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Brand</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. Nike"
            placeholderTextColor="#999"
            value={brand}
            onChangeText={setBrand}
          />
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Model</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. Pegasus 41"
            placeholderTextColor="#999"
            value={model}
            onChangeText={setModel}
          />
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Max Miles</Text>
          <TextInput
            style={styles.input}
            placeholder="500"
            placeholderTextColor="#999"
            value={maxMiles}
            onChangeText={setMaxMiles}
            keyboardType="numeric"
          />
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Starting Miles</Text>
          <TextInput
            style={styles.input}
            placeholder="0"
            placeholderTextColor="#999"
            value={startingMiles}
            onChangeText={setStartingMiles}
            keyboardType="decimal-pad"
          />
          <Text style={styles.hint}>
            Miles already on this shoe before tracking
          </Text>
        </View>

        <Pressable
          style={[styles.button, loading && styles.buttonDisabled]}
          onPress={handleSave}
          disabled={loading}
        >
          <Text style={styles.buttonText}>
            {loading ? "Saving..." : "Add Shoe"}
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
  hint: {
    fontSize: 12,
    color: "#999",
    marginTop: 4,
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
