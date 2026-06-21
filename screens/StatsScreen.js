import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useLibrary } from '../context/LibraryContext';

export default function StatsScreen() {
  const { library, progress, ratings, streak } = useLibrary();

  const totalChapters = Object.values(progress).reduce((a, b) => a + b, 0);
  const avgRating = library.length > 0
    ? (Object.values(ratings).reduce((a, b) => a + b, 0) / Math.max(Object.values(ratings).length, 1)).toFixed(1)
    : '0';
  const ratedCount = Object.values(ratings).filter(r => r > 0).length;

  const genreCount = {};
  library.forEach(m => {
    if (m.genre) {
      genreCount[m.genre] = (genreCount[m.genre] || 0) + 1;
    }
  });
  const topGenre = Object.entries(genreCount).sort((a, b) => b[1] - a[1])[0];

  function getBadge(points) {
    if (points >= 500) return { label: '🏆 Legende', color: '#FFD700' };
    if (points >= 200) return { label: '💎 Meister', color: '#00BFFF' };
    if (points >= 100) return { label: '⭐ Experte', color: '#E03030' };
    if (points >= 50) return { label: '📚 Leser', color: '#1D9E75' };
    return { label: '🌱 Anfänger', color: '#888' };
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Deine Statistiken</Text>
        <Text style={styles.sub}>Dein Manga-Profil</Text>
      </View>

      <View style={styles.grid}>
        <View style={styles.statCard}>
          <Text style={styles.statNum}>{library.length}</Text>
          <Text style={styles.statLabel}>Getracked</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statNum}>{totalChapters}</Text>
          <Text style={styles.statLabel}>Chapter gelesen</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statNum}>{streak}</Text>
          <Text style={styles.statLabel}>Tage Streak 🔥</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statNum}>{avgRating}</Text>
          <Text style={styles.statLabel}>Ø Bewertung ★</Text>
        </View>
      </View>

      {library.length > 0 && (
        <>
          <Text style={styles.secTitle}>📚 GETRACKED MANGA</Text>
          {library.map((manga, i) => (
            <View key={i} style={styles.mangaRow}>
              <View style={styles.mangaMeta}>
                <Text style={styles.mangaTitle}>{manga.title}</Text>
                <Text style={styles.mangaSub}>
                  {progress[manga.id] ? 'Chapter ' + progress[manga.id] + ' gelesen' : 'Noch nicht angefangen'}
                </Text>
              </View>
              <View style={styles.mangaRight}>
                {ratings[manga.id] > 0 && (
                  <Text style={styles.mangaRating}>{'★'.repeat(ratings[manga.id])}</Text>
                )}
              </View>
            </View>
          ))}
        </>
      )}

      {library.length === 0 && (
        <View style={styles.empty}>
          <Text style={styles.emptyIcon}>📊</Text>
          <Text style={styles.emptyText}>Tracke Manga um Statistiken zu sehen!</Text>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0D0D0D' },
  header: { padding: 20, paddingBottom: 8 },
  title: { fontSize: 24, fontWeight: 'bold', color: '#F5F5F0', marginBottom: 4 },
  sub: { fontSize: 14, color: '#888' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', padding: 16, gap: 10 },
  statCard: { backgroundColor: '#161616', borderRadius: 14, padding: 16, alignItems: 'center', width: '47%' },
  statNum: { fontSize: 32, fontWeight: 'bold', color: '#E03030', marginBottom: 4 },
  statLabel: { fontSize: 12, color: '#888', textAlign: 'center' },
  secTitle: { fontSize: 11, color: '#555', letterSpacing: 2, paddingHorizontal: 20, marginBottom: 12, marginTop: 8 },
  mangaRow: { backgroundColor: '#161616', borderRadius: 12, padding: 14, marginHorizontal: 16, marginBottom: 8, flexDirection: 'row', alignItems: 'center' },
  mangaMeta: { flex: 1 },
  mangaTitle: { fontSize: 14, fontWeight: '500', color: '#F5F5F0', marginBottom: 3 },
  mangaSub: { fontSize: 12, color: '#888' },
  mangaRight: { alignItems: 'flex-end' },
  mangaRating: { fontSize: 14, color: '#FFD700' },
  empty: { alignItems: 'center', padding: 40 },
  emptyIcon: { fontSize: 48, marginBottom: 16 },
  emptyText: { fontSize: 14, color: '#555' },
});