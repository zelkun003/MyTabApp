import React, { createContext, useContext, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
} from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";

/* ---------- Context: global state ---------- */
const ProfileContext = createContext();

function ProfileProvider({ children }) {
  const [profile, setProfile] = useState({ name: "Guest", color: "#4f46e5" });
  const [saving, setSaving] = useState(false);
  const [saveCount, setSaveCount] = useState(0);
  const [lastSaved, setLastSaved] = useState(null);

  // Shows "Saving..." for 1 second, then applies the new data
  const updateProfile = (newProfile) =>
    new Promise((resolve) => {
      setSaving(true);
      setTimeout(() => {
        setProfile(newProfile);
        setSaveCount((n) => n + 1);
        setLastSaved(new Date());
        setSaving(false);
        resolve();
      }, 1000);
    });

  return (
    <ProfileContext.Provider
      value={{ profile, saving, updateProfile, saveCount, lastSaved }}
    >
      {children}
    </ProfileContext.Provider>
  );
}

/* ---------- Small shared piece: round avatar with initial ---------- */
function Avatar({ name, bg, fg, size = 88 }) {
  const initial = (name.trim()[0] || "?").toUpperCase();
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: bg,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Text style={{ fontSize: size * 0.42, fontWeight: "700", color: fg }}>
        {initial}
      </Text>
    </View>
  );
}

/* ---------- Tab 1: Home (reads shared data) ---------- */
function HomeScreen() {
  const { profile, saving, saveCount, lastSaved } = useContext(ProfileContext);

  return (
    <View style={styles.flex}>
      <View style={[styles.hero, { backgroundColor: profile.color }]}>
        <Avatar name={profile.name} bg="#ffffff" fg={profile.color} />
        <Text style={styles.heroSub}>Welcome back</Text>
        <Text style={styles.heroName} numberOfLines={1}>
          {profile.name}
        </Text>
      </View>

      <View style={styles.body}>
        {saving ? (
          <View style={[styles.card, styles.savingCard]}>
            <ActivityIndicator color={profile.color} />
            <Text style={styles.savingText}>Saving...</Text>
          </View>
        ) : (
          <>
            <View style={styles.statRow}>
              <View style={[styles.card, styles.statCard]}>
                <Text style={styles.cardLabel}>Profile saves</Text>
                <Text style={[styles.statValue, { color: profile.color }]}>
                  {saveCount}
                </Text>
              </View>
              <View style={[styles.card, styles.statCard]}>
                <Text style={styles.cardLabel}>Last updated</Text>
                <Text style={[styles.statValue, { color: profile.color }]}>
                  {lastSaved
                    ? lastSaved.toLocaleTimeString([], {
                        hour: "numeric",
                        minute: "2-digit",
                      })
                    : "Not yet"}
                </Text>
              </View>
            </View>

            <View style={styles.card}>
              <Text style={styles.cardLabel}>Tip</Text>
              <Text style={styles.cardText}>
                Open the Profile tab to change your name or color. Your changes
                show up here right away.
              </Text>
            </View>
          </>
        )}
      </View>
    </View>
  );
}

/* ---------- Tab 2: Profile (reads and updates shared data) ---------- */
const COLORS = ["#4f46e5", "#059669", "#dc2626", "#d97706", "#0891b2"];

function ProfileScreen() {
  const { profile, saving, updateProfile } = useContext(ProfileContext);
  const [name, setName] = useState(profile.name);
  const [color, setColor] = useState(profile.color);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  const handleSave = async () => {
    if (name.trim() === "") {
      setError("Please enter a name before saving.");
      return;
    }
    setError("");
    setSaved(false);
    await updateProfile({ name: name.trim(), color });
    setSaved(true);
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.profileContent}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.pageTitle}>Profile</Text>

        {/* Live preview of the draft */}
        <View style={styles.previewWrap}>
          <Avatar name={name} bg={color} fg="#ffffff" size={96} />
          <Text style={styles.previewName}>{name.trim() || "Your name"}</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardLabel}>Name</Text>
          <TextInput
            style={[styles.input, error !== "" && styles.inputError]}
            value={name}
            onChangeText={(t) => {
              setName(t);
              setSaved(false);
              setError("");
            }}
            placeholder="Enter your name"
            placeholderTextColor="#9ca3af"
          />
          {error !== "" && <Text style={styles.error}>{error}</Text>}

          <Text style={[styles.cardLabel, { marginTop: 20 }]}>Theme color</Text>
          <View style={styles.colorRow}>
            {COLORS.map((c) => (
              <TouchableOpacity
                key={c}
                onPress={() => {
                  setColor(c);
                  setSaved(false);
                }}
                style={[
                  styles.swatch,
                  { backgroundColor: c },
                  color === c && styles.swatchSelected,
                ]}
              >
                {color === c && <Text style={styles.check}>✓</Text>}
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <TouchableOpacity
          style={[styles.button, { backgroundColor: color }, saving && { opacity: 0.7 }]}
          onPress={handleSave}
          disabled={saving}
        >
          {saving ? (
            <View style={styles.row}>
              <ActivityIndicator color="#fff" />
              <Text style={[styles.buttonText, { marginLeft: 10 }]}>Saving...</Text>
            </View>
          ) : (
            <Text style={styles.buttonText}>Save profile</Text>
          )}
        </TouchableOpacity>

        {saved && !saving && (
          <Text style={styles.success}>Profile saved. Check the Home tab.</Text>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

/* ---------- Navigation (inside the Provider so it can use the color) ---------- */
const Tab = createBottomTabNavigator();

function Tabs() {
  const { profile } = useContext(ProfileContext);
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: profile.color,
        tabBarInactiveTintColor: "#9ca3af",
        tabBarLabelStyle: { fontSize: 13, fontWeight: "600" },
        tabBarStyle: { height: 64, paddingBottom: 8, paddingTop: 6 },
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{ tabBarIcon: () => <Text style={{ fontSize: 20 }}>🏠</Text> }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{ tabBarIcon: () => <Text style={{ fontSize: 20 }}>👤</Text> }}
      />
    </Tab.Navigator>
  );
}

export default function App() {
  return (
    <ProfileProvider>
      <NavigationContainer>
        <Tabs />
      </NavigationContainer>
    </ProfileProvider>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: "#f3f4f8" },
  row: { flexDirection: "row", alignItems: "center" },

  /* Home */
  hero: {
    paddingTop: 72,
    paddingBottom: 36,
    alignItems: "center",
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
  },
  heroSub: { color: "rgba(255,255,255,0.85)", fontSize: 16, marginTop: 16 },
  heroName: { color: "#fff", fontSize: 32, fontWeight: "800", marginTop: 2, paddingHorizontal: 24 },
  body: { padding: 20 },

  /* Cards */
  card: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 18,
    marginBottom: 14,
  },
  cardLabel: { fontSize: 14, fontWeight: "600", color: "#6b7280", marginBottom: 8 },
  cardValue: { fontSize: 20, fontWeight: "700", color: "#111827" },
  cardText: { fontSize: 16, color: "#374151", lineHeight: 23 },
  statRow: { flexDirection: "row", justifyContent: "space-between" },
  statCard: { width: "48%" },
  statValue: { fontSize: 26, fontWeight: "800" },
  savingCard: { flexDirection: "row", alignItems: "center", justifyContent: "center", paddingVertical: 28 },
  savingText: { fontSize: 18, fontWeight: "600", marginLeft: 12, color: "#111827" },

  /* Profile */
  profileContent: { padding: 20, paddingTop: 64 },
  pageTitle: { fontSize: 28, fontWeight: "800", color: "#111827", marginBottom: 20 },
  previewWrap: { alignItems: "center", marginBottom: 24 },
  previewName: { fontSize: 22, fontWeight: "700", color: "#111827", marginTop: 12 },
  input: {
    backgroundColor: "#f3f4f8",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 17,
    color: "#111827",
    borderWidth: 1.5,
    borderColor: "transparent",
  },
  inputError: { borderColor: "#dc2626" },
  error: { color: "#dc2626", marginTop: 8, fontSize: 14 },
  colorRow: { flexDirection: "row", justifyContent: "space-between" },
  swatch: { width: 48, height: 48, borderRadius: 24, alignItems: "center", justifyContent: "center" },
  swatchSelected: { borderWidth: 3, borderColor: "#111827" },
  check: { color: "#fff", fontSize: 20, fontWeight: "800" },
  button: { marginTop: 6, paddingVertical: 16, borderRadius: 14, alignItems: "center" },
  buttonText: { color: "#fff", fontSize: 18, fontWeight: "700" },
  success: { textAlign: "center", marginTop: 16, fontSize: 15, color: "#059669", fontWeight: "600" },
});
