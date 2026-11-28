import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import { useBackdrop } from "../../contexts/BackdropContext";
import { TabBarColors } from "../../styles/globalStyles";
import { FontFamilies } from "../../utils/fonts";

export default function TabLayout() {
  const { gradient } = useBackdrop();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: gradient.start },
        tabBarStyle: {
          backgroundColor: gradient.end,
          borderTopColor: TabBarColors.border,
        },
        tabBarActiveTintColor: TabBarColors.active,
        tabBarInactiveTintColor: TabBarColors.inactive,
        tabBarLabelStyle: {
          fontFamily: FontFamilies.regular,
          fontSize: 15,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Kirjaukset",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="book-outline" color={color} size={size + 2} />
          ),
        }}
      />
      <Tabs.Screen
        name="review"
        options={{
          title: "Katsaus",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="bar-chart-outline" color={color} size={size + 2} />
          ),
        }}
      />
    </Tabs>
  );
}
