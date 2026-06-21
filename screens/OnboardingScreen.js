import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function OnboardingScreen({ onDone }) {
  async function accept() {
    await AsyncStorage.setItem('onboarding_done', 'true');
    onDone();
  }

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.logo}>読</Text>
        <Text style={styles.title}>Willkommen bei MangaTrack</Text>
        <Text style={styles.sub}>Dein deutscher Manga-Begleiter</Text>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>📚 Was ist MangaTrack?</Text>
          <Text style={styles.cardText}>MangaTrack hilft dir, deine Lieblings-Manga zu tracken, neue zu entdecken und immer up-to-date zu bleiben.</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>🔒 Datenschutz</Text>
          <Text style={styles.cardText}>Deine Bibliothek und Punkte werden ausschließlich lokal auf deinem Gerät gespeichert. Wir speichern keine persönlichen Daten.</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>💰 Affiliate-Hinweis</Text>
          <Text style={styles.cardText}>Diese App enthält Affiliate-Links zu Amazon.de, Thalia.de und Animania.de. Bei Käufen über diese Links erhalten wir eine kleine Provision — für dich entstehen keine Mehrkosten.</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>🤖 KI-Funktionen</Text>
          <Text style={styles.cardText}>Die KI-Empfehlungen und das Quiz nutzen die Anthropic API. Deine Anfragen werden nicht gespeichert.</Text>
        </View>

        <TouchableOpacity style={styles.btn} onPress={accept}>
          <Text style={styles.btnText}>Verstanden & Loslegen →</Text>
        </TouchableOpacity>

        <Text style={styles.footer}>Durch Tippen auf "Loslegen" stimmst du unseren Nutzungsbedingungen und der Datenschutzerklärung zu.</Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0D0D0D' },
  scroll: { padding: 24, alignItems: 'center' },
  logo: { fontSize: 72, color: '#E03030', marginTop: 40, marginBottom: 12 },
  title: { fontSize: 24, fontWeight: 'bold', color: '#F5F5F0', textAlign: 'center', marginBottom: 8 },
  sub: { fontSize: 15, color: '#888', textAlign: 'center', marginBottom: 32 },
  card: { backgroundColor: '#161616', borderRadius: 14, padding: 16, marginBottom: 12, width: '100%' },
  cardTitle: { fontSize: 15, fontWeight: '500', color: '#F5F5F0', marginBottom: 8 },
  cardText: { fontSize: 14, color: '#DDDDD8', lineHeight: 22 },
  btn: { backgroundColor: '#E03030', borderRadius: 14, padding: 18, width: '100%', alignItems: 'center', marginTop: 16, marginBottom: 16 },
  btnText: { color: 'white', fontSize: 17, fontWeight: 'bold' },
  footer: { fontSize: 12, color: '#555', textAlign: 'center', lineHeight: 18 },
});