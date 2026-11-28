import React, { useContext } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { AppContext } from './AppContext';

export default function HomeTab() {
  // Read the shared data directly from context (no props!)
  const { name, color, isSaving } = useContext(AppContext);

  // Loading state
  if (isSaving) {
    return (
      <View style={styles.container}>
        <Text style={styles.saving}>Saving...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={[styles.card, { backgroundColor: color }]}>
        <Text style={styles.title}>Hello, {name}!</Text>
        <Text style={styles.subtitle}>Theme color: {color}</Text>
      </View>
      <Text style={styles.hint}>
        Go to the Profile tab to change your name or color.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  card: {
    width: '100%',
    padding: 30,
    borderRadius: 16,
    alignItems: 'center',
  },
  title: { fontSize: 28, fontWeight: 'bold', color: '#fff' },
  subtitle: { fontSize: 16, color: '#fff', marginTop: 8 },
  hint: { marginTop: 20, color: '#666', textAlign: 'center' },
  saving: { fontSize: 22, color: '#666' },
});
