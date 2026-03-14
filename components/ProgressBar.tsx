import { StyleSheet, View } from "react-native";

interface ProgressBarProps {
  current: number;
  max: number;
  height?: number;
}

function getColor(ratio: number): string {
  if (ratio < 0.6) return "#4CAF50";
  if (ratio < 0.8) return "#FFC107";
  return "#F44336";
}

export default function ProgressBar({
  current,
  max,
  height = 8,
}: ProgressBarProps) {
  const ratio = Math.min(current / max, 1);
  const color = getColor(ratio);

  return (
    <View style={[styles.track, { height }]}>
      <View
        style={[
          styles.fill,
          { width: `${ratio * 100}%`, backgroundColor: color },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    backgroundColor: "#e0e0e0",
    borderRadius: 4,
    overflow: "hidden",
    width: "100%",
  },
  fill: {
    height: "100%",
    borderRadius: 4,
  },
});
