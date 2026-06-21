import { View, Text, StyleSheet, Image, TouchableOpacity, Linking, ScrollView, ActivityIndicator, TextInput, Modal } from 'react-native';
import { useState, useEffect } from 'react';
import { useLibrary } from '../context/LibraryContext';

const API = 'https://mangatrack-server-production.up.railway.app';

export default function MangaDetailScreen({ route }) {
  const { manga } = route.params;
  const { isTracked, addManga, removeManga, progress, setMangaProgress, ratings, setMangaRating } = useLibrary();
  const [details, setDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showProgress, setShowProgress] = useState(false);
  const [inputChapter, setInputChapter] = useState('');

  useEffect(() => {
    fetch(API + '/details?id=' + manga.id)
      .then(r => r.json())
      .then(data => { setDetails(data); setLoading(false); })
      .catch(() => setLoading(false));
  }, [manga.id]);

  const cover = details?.cover || manga.cover;
  const description = details?.description || 'Keine Beschreibung verfügbar.';
  const currentProgress = progress[manga.id] || 0;
  const currentRating = ratings[manga.id] || 0;

  function openLink(url) { Linking.openURL(url); }

  function saveProgress() {
    if (inputChapter) {
      setMangaProgress(manga.id, parseInt(inputChapter));
      setShowProgress(false);
    }
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.hero}>
        {cover
          ? <Image source={{uri: API + '/mdimage?url=' + encodeURIComponent(cover)}} style={styles.cover} />
          : <View style={styles.coverPh}><Text style={{color:'#555', fontSize:24}}>MG</Text></View>
        }
        <View style={styles.heroMeta}>
          <Text style={styles.title}>{manga.title}</Text>
          <Text style={styles.status}>{manga.status === 'ongoing' ? '🟢 Laufend' : '✅ Abgeschlossen'}</Text>
          <Text style={styles.year}>{manga.year}</Text>
          <TouchableOpacity
            style={[styles.trackBtn, isTracked(manga.id) && styles.trackBtnActive]}
            onPress={() => isTracked(manga.id) ? removeManga(manga.id) : addManga(manga)}
          >
            <Text style={styles.trackBtnText}>{isTracked(manga.id) ? '♥ Getracked' : '♡ Tracken'}</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.ratingBox}>
        <Text style={styles.ratingLabel}>DEINE BEWERTUNG</Text>
        <View style={styles.stars}>
          {[1,2,3,4,5].map(s => (
            <TouchableOpacity key={s} onPress={() => setMangaRating(manga.id, s)}>
              <Text style={[styles.star, s <= currentRating && styles.starActive]}>★</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {isTracked(manga.id) && (
        <TouchableOpacity style={styles.progressBox} onPress={() => { setInputChapter(currentProgress.toString()); setShowProgress(true); }}>
          <View>
            <Text style={styles.progressLabel}>LESEFORTSCHRITT</Text>
            <Text style={styles.progressValue}>
              {currentProgress > 0 ? 'Chapter ' + currentProgress + ' gelesen' : 'Noch nicht angefangen'}
            </Text>
          </View>
          <Text style={styles.progressEdit}>✏️ Bearbeiten</Text>
        </TouchableOpacity>
      )}

      <Modal visible={showProgress} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modal}>
            <Text style={styles.modalTitle}>Lesefortschritt</Text>
            <Text style={styles.modalSub}>Bis zu welchem Chapter hast du gelesen?</Text>
            <TextInput
              style={styles.modalInput}
              value={inputChapter}
              onChangeText={setInputChapter}
              keyboardType="numeric"
              placeholder="z.B. 47"
              placeholderTextColor="#555"
            />
            <TouchableOpacity style={styles.modalBtn} onPress={saveProgress}>
              <Text style={styles.modalBtnText}>Speichern</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setShowProgress(false)}>
              <Text style={styles.modalCancel}>Abbrechen</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <View style={styles.descBox}>
        <Text style={styles.descTitle}>BESCHREIBUNG</Text>
        {loading
          ? <ActivityIndicator color="#E03030" />
          : <Text style={styles.descText}>{description}</Text>
        }
      </View>

      <Text style={styles.sectionTitle}>📖 OFFIZIELL LESEN</Text>
      <TouchableOpacity style={styles.linkBtn} onPress={() => openLink('https://mangaplus.shueisha.co.jp')}>
        <Text style={styles.linkBtnIcon}>📖</Text>
        <View style={styles.linkMeta}><Text style={styles.linkTitle}>Manga Plus</Text><Text style={styles.linkSub}>Kostenlos · Offiziell · Englisch</Text></View>
        <Text style={styles.linkArrow}>›</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.linkBtn} onPress={() => openLink('https://mangadex.org/title/' + manga.id)}>
        <Text style={styles.linkBtnIcon}>🌐</Text>
        <View style={styles.linkMeta}><Text style={styles.linkTitle}>MangaDex</Text><Text style={styles.linkSub}>Community · Mehrere Sprachen</Text></View>
        <Text style={styles.linkArrow}>›</Text>
      </TouchableOpacity>

      <Text style={styles.sectionTitle}>📚 MANGA KAUFEN</Text>
      <TouchableOpacity style={[styles.linkBtn, styles.featuredBtn]} onPress={() => openLink('https://www.amazon.de/s?k=' + encodeURIComponent(manga.title + ' manga band') + '&tag=mangatrack-21')}>
        <Text style={styles.linkBtnIcon}>📦</Text>
        <View style={styles.linkMeta}><Text style={styles.linkTitle}>Amazon.de</Text><Text style={styles.linkSub}>Neuester Band · Schnelle Lieferung</Text></View>
        <Text style={styles.linkArrow}>›</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.linkBtn} onPress={() => openLink('https://www.manga-mafia.de/search?q=' + encodeURIComponent(manga.title))}>
        <Text style={styles.linkBtnIcon}>📕</Text>
        <View style={styles.linkMeta}><Text style={styles.linkTitle}>Manga-Mafia.de</Text><Text style={styles.linkSub}>Spezialist für Manga · DE Shop</Text></View>
        <Text style={styles.linkArrow}>›</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.linkBtn} onPress={() => openLink('https://www.thalia.de/suche?sq=' + encodeURIComponent(manga.title + ' manga'))}>
        <Text style={styles.linkBtnIcon}>📚</Text>
        <View style={styles.linkMeta}><Text style={styles.linkTitle}>Thalia.de</Text><Text style={styles.linkSub}>Manga-Bände kaufen</Text></View>
        <Text style={styles.linkArrow}>›</Text>
      </TouchableOpacity>

      <Text style={styles.sectionTitle}>🎌 MERCH & FIGUREN</Text>
      <TouchableOpacity style={[styles.linkBtn, styles.featuredBtn]} onPress={() => openLink('https://www.animania.de/search?q=' + encodeURIComponent(manga.title))}>
        <Text style={styles.linkBtnIcon}>🗡️</Text>
        <View style={styles.linkMeta}><Text style={styles.linkTitle}>Animania.de</Text><Text style={styles.linkSub}>Figuren & Merch · Top DE Shop</Text></View>
        <Text style={styles.linkArrow}>›</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.linkBtn} onPress={() => openLink('https://www.amazon.de/s?k=' + encodeURIComponent(manga.title + ' figur merch') + '&tag=mangatrack-21')}>
        <Text style={styles.linkBtnIcon}>🏆</Text>
        <View style={styles.linkMeta}><Text style={styles.linkTitle}>Amazon.de — Merch</Text><Text style={styles.linkSub}>Figuren, Poster, Accessoires</Text></View>
        <Text style={styles.linkArrow}>›</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.linkBtn} onPress={() => openLink('https://www.manga-mafia.de/search?q=' + encodeURIComponent(manga.title + ' figur'))}>
        <Text style={styles.linkBtnIcon}>⭐</Text>
        <View style={styles.linkMeta}><Text style={styles.linkTitle}>Manga-Mafia — Figuren</Text><Text style={styles.linkSub}>Anime Figuren & Kollektibles</Text></View>
        <Text style={styles.linkArrow}>›</Text>
      </TouchableOpacity>

      <View style={{height: 30}} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0D0D0D' },
  hero: { flexDirection: 'row', gap: 16, padding: 20, paddingTop: 12 },
  cover: { width: 110, height: 154, borderRadius: 10 },
  coverPh: { width: 110, height: 154, borderRadius: 10, backgroundColor: '#2A2A2A', alignItems: 'center', justifyContent: 'center' },
  heroMeta: { flex: 1, justifyContent: 'center' },
  title: { fontSize: 17, fontWeight: 'bold', color: '#F5F5F0', marginBottom: 6 },
  status: { fontSize: 13, color: '#888', marginBottom: 2 },
  year: { fontSize: 13, color: '#555', marginBottom: 12 },
  trackBtn: { backgroundColor: '#E03030', borderRadius: 8, padding: 8, alignSelf: 'flex-start' },
  trackBtnActive: { backgroundColor: '#1D9E75' },
  trackBtnText: { color: 'white', fontSize: 13, fontWeight: '500' },
  ratingBox: { backgroundColor: '#161616', marginHorizontal: 16, marginBottom: 8, borderRadius: 12, padding: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  ratingLabel: { fontSize: 10, color: '#555', letterSpacing: 2, marginBottom: 6 },
  stars: { flexDirection: 'row', gap: 4 },
  star: { fontSize: 28, color: '#2A2A2A' },
  starActive: { color: '#FFD700' },
  progressBox: { backgroundColor: '#161616', marginHorizontal: 16, marginBottom: 8, borderRadius: 12, padding: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  progressLabel: { fontSize: 10, color: '#555', letterSpacing: 2, marginBottom: 4 },
  progressValue: { fontSize: 14, color: '#F5F5F0', fontWeight: '500' },
  progressEdit: { fontSize: 16 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.8)', justifyContent: 'center', alignItems: 'center' },
  modal: { backgroundColor: '#161616', borderRadius: 16, padding: 24, width: '85%' },
  modalTitle: { fontSize: 18, fontWeight: 'bold', color: '#F5F5F0', marginBottom: 8 },
  modalSub: { fontSize: 14, color: '#888', marginBottom: 16 },
  modalInput: { backgroundColor: '#0D0D0D', borderRadius: 10, padding: 14, color: '#F5F5F0', fontSize: 16, marginBottom: 16 },
  modalBtn: { backgroundColor: '#E03030', borderRadius: 10, padding: 14, alignItems: 'center', marginBottom: 10 },
  modalBtnText: { color: 'white', fontSize: 16, fontWeight: 'bold' },
  modalCancel: { color: '#555', fontSize: 14, textAlign: 'center' },
  descBox: { backgroundColor: '#161616', marginHorizontal: 16, marginBottom: 8, borderRadius: 12, padding: 14 },
  descTitle: { fontSize: 10, color: '#555', letterSpacing: 2, marginBottom: 8 },
  descText: { fontSize: 13, color: '#DDDDD8', lineHeight: 20 },
  sectionTitle: { fontSize: 11, color: '#555', letterSpacing: 2, padding: 16, paddingBottom: 8, paddingTop: 16 },
  linkBtn: { backgroundColor: '#161616', marginHorizontal: 16, marginBottom: 8, borderRadius: 12, padding: 14, flexDirection: 'row', alignItems: 'center', gap: 12 },
  featuredBtn: { borderWidth: 1, borderColor: '#E03030' },
  linkBtnIcon: { fontSize: 22 },
  linkMeta: { flex: 1 },
  linkTitle: { fontSize: 15, fontWeight: '500', color: '#F5F5F0', marginBottom: 2 },
  linkSub: { fontSize: 12, color: '#888' },
  linkArrow: { fontSize: 20, color: '#555' },
});