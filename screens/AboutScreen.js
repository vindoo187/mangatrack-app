import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Linking } from 'react-native';

export default function AboutScreen() {
  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.logo}>読</Text>
        <Text style={styles.title}>Über MangaTrack</Text>
        <Text style={styles.version}>Version 1.0.0</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>📋 IMPRESSUM</Text>
        <Text style={styles.text}>Angaben gemäß § 5 TMG</Text>
        <Text style={styles.text}>Name: Dein Name</Text>
        <Text style={styles.text}>Adresse: Deine Adresse</Text>
        <Text style={styles.text}>Email: deine@email.com</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>🔒 DATENSCHUTZ</Text>
        <Text style={styles.text}>MangaTrack speichert keine persönlichen Daten auf externen Servern. Deine Bibliothek und Punkte werden ausschließlich lokal auf deinem Gerät gespeichert.</Text>
        <Text style={styles.textGap}>Wir verwenden die MangaDex API um Manga-Informationen abzurufen. Dabei gelten die Datenschutzbestimmungen von MangaDex.</Text>
        <Text style={styles.textGap}>Es werden keine Nutzerdaten an Dritte weitergegeben oder verkauft.</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>💰 AFFILIATE HINWEIS</Text>
        <Text style={styles.text}>Diese App enthält Affiliate-Links zu Amazon.de, Thalia.de und Animania.de. Wenn du über diese Links einkaufst, erhalten wir eine kleine Provision — für dich entstehen keine zusätzlichen Kosten.</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>📖 NUTZUNGSBEDINGUNGEN</Text>
        <Text style={styles.text}>MangaTrack ist ein Manga-Tracker. Die App zeigt Informationen zu Manga-Titeln und leitet zu offiziellen und Community-Quellen weiter.</Text>
        <Text style={styles.textGap}>Alle Manga-Titel, Cover-Bilder und Inhalte sind Eigentum der jeweiligen Rechteinhaber.</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>🌐 QUELLEN</Text>
        <TouchableOpacity onPress={() => Linking.openURL('https://mangadex.org')}>
          <Text style={styles.link}>MangaDex API</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => Linking.openURL('https://mangaplus.shueisha.co.jp')}>
          <Text style={styles.link}>Manga Plus</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>© 2025 MangaTrack</Text>
        <Text style={styles.footerText}>Alle Rechte vorbehalten</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0D0D0D' },
  header: { alignItems: 'center', padding: 30, paddingBottom: 20 },
  logo: { fontSize: 48, color: '#E03030', marginBottom: 8 },
  title: { fontSize: 22, fontWeight: 'bold', color: '#F5F5F0', marginBottom: 4 },
  version: { fontSize: 13, color: '#555' },
  section: { backgroundColor: '#161616', borderRadius: 14, padding: 16, marginHorizontal: 16, marginBottom: 12 },
  sectionTitle: { fontSize: 11, color: '#888', letterSpacing: 2, marginBottom: 12 },
  text: { fontSize: 14, color: '#DDDDD8', lineHeight: 22 },
  textGap: { fontSize: 14, color: '#DDDDD8', lineHeight: 22, marginTop: 10 },
  link: { fontSize: 14, color: '#E03030', marginBottom: 8 },
  footer: { alignItems: 'center', padding: 24 },
  footerText: { fontSize: 12, color: '#555', marginBottom: 4 },
});