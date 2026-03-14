import React from "react";
import { Pressable, Text as RNText } from "react-native";
import { Tabs } from "expo-router";

import Colors from "@/constants/Colors";
import { useColorScheme } from "@/components/useColorScheme";
import { useAuth } from "@/lib/auth-context";

function TabIcon({ label, color }: { label: string; color: string }) {
  return (
    <RNText style={{ fontSize: 22, color }}>{label}</RNText>
  );
}

export default function TabLayout() {
  const colorScheme = useColorScheme();
  const { signOut } = useAuth();

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: Colors[colorScheme].tint,
        headerShown: true,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "My Shoes",
          tabBarIcon: ({ color }) => <TabIcon label="👟" color={color} />,
          headerRight: () => (
            <Pressable onPress={signOut} style={{ marginRight: 15 }}>
              <RNText style={{ fontSize: 16, color: Colors[colorScheme].text }}>
                Sign Out
              </RNText>
            </Pressable>
          ),
        }}
      />
      <Tabs.Screen
        name="add-shoe"
        options={{
          title: "Add Shoe",
          tabBarIcon: ({ color }) => <TabIcon label="+" color={color} />,
        }}
      />
    </Tabs>
  );
}
