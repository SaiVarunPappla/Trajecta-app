import { StatusBar } from 'expo-status-bar';
import { StyleSheet, View } from 'react-native';
import { SupabaseConnectionTest } from '../components/SupabaseConnectionTest';

export default function TestConnectionScreen() {
  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <SupabaseConnectionTest />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});