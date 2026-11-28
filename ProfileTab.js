import React, { useContext, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import { AppContext } from './AppContext';

const COLORS = ['#4f46e5', '#16a34a', '#dc2626', '#f59e0b'];

export default function ProfileTab() {
  // Read AND update the shared data from context
  const { name, color, isSaving, error, updateProfile } = useContext(AppContext);

  // Local form values (only used until "Save" is pressed)
  const [nameInput, setNameInput] = useState(name);
  const [colorInput, setColorInput] = useState(color);

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Your name</Text>
      <TextInput
        style={styles.input}
        value={nameInput}
        onChangeText={setNameInput}
        placeholder="Enter your name"
      />

      {/* Error state */}
      {error !== '' && <Text style={styles.error}>{error}</Text>}

      <Text style={styles.label}>Pick a color</Text>
      <View style={styles.row}>
        {COLORS.map((c) => (
          <TouchableOpacity
            key={c}
            onPress={() => setColorInput(c)}
            style={[
              styles.swatch,
              { backgroundColor: c },
              colorInput === c && styles.selected,
            ]}
          />
        ))}
      </View>

      <TouchableOpacity
        style={[styles.button, isSaving && styles.buttonDisabled]}
        onPress={() => updateProfile(nameInput, colorInput)}
        disabled={isSaving}
      >
        {/* Loading state */}
        <Text style={styles.buttonText}>{isSaving ? 'Saving...' : 'Save'}</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, justifyContent: 'center' },
  label: { fontSize: 16, fontWeight: '600', marginTop: 16, marginBottom: 6 },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
  },
  error: { color: '#dc2626', marginTop: 6 },
  row: { flexDirection: 'row', gap: 12 },
  swatch: { width: 44, height: 44, borderRadius: 22 },
  selected: { borderWidth: 4, borderColor: '#000' },
  button: {
    backgroundColor: '#111',
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 30,
  },
  buttonDisabled: { opacity: 0.5 },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
});
