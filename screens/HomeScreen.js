import { View, Text, StyleSheet, FlatList, Image, TouchableOpacity, ActivityIndicator, ScrollView } from 'react-native';
import { useState, useEffect } from 'react';
import { useNavigation } from '@react-navigation/native';
import { useLibrary } from '../context/LibraryContext';

const API = 'https://mangatrack-server-production.up.railway.app';

const GENRES = [
  { name: 'Action', emoji: '⚔️' },
  { name: 'Romance', emoji: '💕' },
  { name: 'Fantasy', emoji: '🐉' },
  { name: 'Horror', emoji: '👻' },
  { name: 'Comedy', emoji: '😂' },
  { name: 'Sports', emoji: '⚽' },
];

const NEW_CHAPTERS_BASE = [
  { title: 'One Piece', chapter: '1181', date: 'Heute', id: '6c6236b0-0fd7-4926-8a1a-cc346a6627e3', status: 'ongoing', year: 1997 },
  { title: 'Jujutsu Kaisen', chapter: '271', date: 'Gestern', id: 'c52b2ce3-7f95-469c-96b0-479524fb7a1a', status: 'completed', year: 2018 },
  { title: 'Chainsaw Man', chapter: '198', date: 'Vor 2 Tagen', id: 'a77742b1-befd-49a4-bff5-1ad4e6b0ef7b', status: 'ongoing', year: 2018 },
  { title: 'My Hero Academia', chapter: '430', date: 'Vor 3 Tagen', id: '67793aea-c65e-4c5b-a3fe-b19d2fea0b1a', status: 'ongoing', year: 2014 },
  { title: 'Black Clover', chapter: '370', date: 'Vor 4 Tagen', id: 'e7eabe96-aa17-476f-b431-2497d5e9d060', status: 'ongoing', year: 2015 },
];

const MANGA_OF_DAY = [
  { title: 'Sousou no Frieren', id: 'b0b721ff-c388-4486-aa0f-c2b0bb321512', status: 'hiatus', year: 2020, reason: 'Eine emotionale Reise über Zeit, Verlust und Freundschaft.' },
  { title: 'Vinland Saga', id: 'c52b2ce3-7f95-469c-96b0-479524fb7a1a', status: 'ongoing', year: 2005, reason: 'Episches Wikinger-Abenteuer mit tiefer Charakterentwicklung.' },
  { title: 'Berserk', id: 'b0b721ff-c388-4486-aa0f-c2b0bb321512', status: 'ongoing', year: 1989, reason: 'Das Meisterwerk der Dark Fantasy — unvergleichliche Kunst.' },
  { title: 'Vagabond', id: 'c52b2ce3-7f95-469c-96b0-479524fb7a1a', status: 'hiatus', year: 1998, reason: 'Die Geschichte von Miyamoto Musashi — atemberaubende Zeichnungen.' },
  { title: 'Dungeon Meshi', id: 'b0b721ff-c388-4486-aa0f-c2b0bb321512', status: 'completed', year: 2014, reason: 'Einzigartiger Mix aus Fantasy, Kochen und Abenteuer.' },
  { title: 'Blue Period', id: 'c52b2ce3-7f95-469c-96b0-479524fb7a1a', status: 'ongoing', year: 2017, reason: 'Inspirierend — über Kunst, Leidenschaft und den eigenen Weg.' },
  { title: 'Kaguya-sama', id: 'b0b721ff-c388-4486-aa0f-c2b0bb321512', status: 'completed', year: 2015, reason: 'Die lustigste Romance die je erschaffen wurde.' },
];

export default function HomeScreen() {
  const [trending, setTrending] = useState([]);
  const [newChapters, setNewChapters] = useState(NEW_CHAPTERS_BASE);
  const [loading, setLoading] = useState(true);
  const [latestChapters, setLatestChapters] = useState({});
  const [mangaOfDay, setMangaOfDay] = useState(null);
  const navigation = useNavigation();
  const { library } = useLibrary();

  useEffect(() => {
    fetch(API + '/trending')
      .then(r => r.json())
      .then(data => { setTrending(data); setLoading(false); })
      .catch(() => setLoading(false));

    NEW_CHAPTERS_BASE.forEach((item, i) => {
      fetch(API + '/details?id=' + item.id)
        .then(r => r.json())
        .then(data => {
          if (data.cover) {
            setNewChapters(prev => {
              const updated = [...prev];
              updated[i] = { ...updated[i], cover: data.cover };
              return updated;
            });
          }
        })
        .catch(() => {});
    });

    const dayIndex = Math.floor(Date.now() / 86400000) % MANGA_OF_DAY.length;
    const todayManga = MANGA_OF_DAY[dayIndex];
    fetch(API + '/details?id=' + todayManga.id)
      .then(r => r.json())
      .then(data => setMangaOfDay({ ...todayManga, cover: data.cover, description: data.description }))
      .catch(() => setMangaOfDay(todayManga));
  }, []);

  useEffect(() => {
    if (!library.length) return;
    library.forEach(manga => {
      fetch(API + '/latest-chapter?id=' + manga.id)
        .then(r => r.json())
        .then(data => {
          if (data) setLatestChapters(prev => ({ ...prev, [manga.id]: data.chapter }));
        })
        .catch(() => {});
    });
  }, [library]);

  const latestTracked = library.length > 0 ? library[0] : null;
  const latestChapter = latestTracked ? latestChapters[latestTracked.id] : null;

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.logo}>読</Text>
        <Text style={styles.logoText}>Manga<Text style={styles.red}>Track</Text></Text>
        <TouchableOpacity onPress={() => navigation.navigate('About')} style={styles.aboutBtn}>
          <Text style={styles.aboutBtnText}>ℹ️</Text>
        </TouchableOpacity>
      </View>

      {latestTracked && (
        <TouchableOpacity style={styles.notif} onPress={() => navigation.navigate('MangaDetail', { manga: latestTracked })}>
          <Text style={styles.ndot}>●</Text>
          <Text style={styles.ntext}><Text style={styles.bold}>{latestTracked.title}{latestChapter ? ' ' + latestChapter : ''}</Text> — neu verfügbar!</Text>
          <Text style={{color:'#555', fontSize:16}}>›</Text>
        </TouchableOpacity>
      )}
      {!latestTracked && (
        <View style={styles.notif}>
          <Text style={styles.ndot}>●</Text>
          <Text style={styles.ntext}><Text style={styles.bold}>One Piece 1181</Text> — neu verfügbar!</Text>
        </View>
      )}

      {mangaOfDay && (
        <>
          <Text style={styles.secTitle}>⭐ MANGA DES TAGES</Text>
          <TouchableOpacity
            style={styles.dayCard}
            onPress={() => navigation.navigate('MangaDetail', { manga: mangaOfDay })}
          >
            {mangaOfDay.cover
              ? <Image source={{uri: API + '/mdimage?url=' + encodeURIComponent(mangaOfDay.cover)}} style={styles.dayCover} />
              : <View style={styles.dayCoverPh}><Text style={{color:'#555', fontSize:20}}>漫</Text></View>
            }
            <View style={styles.dayMeta}>
              <Text style={styles.dayTitle}>{mangaOfDay.title}</Text>
              <Text style={styles.dayReason}>{mangaOfDay.reason}</Text>
              <Text style={styles.dayBtn}>Jetzt entdecken →</Text>
            </View>
          </TouchableOpacity>
        </>
      )}

      <Text style={styles.secTitle}>🔥 TRENDING</Text>
      {loading && <ActivityIndicator color="#E03030" size="large" style={{marginTop: 20}} />}
      <FlatList
        data={trending}
        keyExtractor={item => item.id}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.trendingList}
        renderItem={({item, index}) => (
          <TouchableOpacity style={styles.trendCard} onPress={() => navigation.navigate('MangaDetail', { manga: item })}>
            <View style={styles.rankBadge}><Text style={styles.rankText}>#{index + 1}</Text></View>
            {item.cover
              ? <Image source={{uri: API + '/mdimage?url=' + encodeURIComponent(item.cover)}} style={styles.trendCover} />
              : <View style={styles.trendCoverPh}><Text style={{color:'#555'}}>MG</Text></View>
            }
            <Text style={styles.trendTitle} numberOfLines={2}>{item.title}</Text>
          </TouchableOpacity>
        )}
      />

      <Text style={styles.secTitle}>🆕 NEU ERSCHIENEN</Text>
      {library.length > 0 ? (
        library.map((manga, i) => (
          <TouchableOpacity key={i} style={styles.newRow} onPress={() => navigation.navigate('MangaDetail', { manga })}>
            {manga.cover
              ? <Image source={{uri: API + '/mdimage?url=' + encodeURIComponent(manga.cover)}} style={styles.newCover} />
              : <View style={styles.newCoverPh}><Text style={styles.newIconText}>漫</Text></View>
            }
            <View style={styles.newMeta}>
              <Text style={styles.newTitle}>{manga.title}</Text>
              <Text style={styles.newChapter}>{latestChapters[manga.id] ? 'Chapter ' + latestChapters[manga.id] : 'Lade...'}</Text>
            </View>
            <Text style={styles.newDate}>›</Text>
          </TouchableOpacity>
        ))
      ) : (
        newChapters.map((item, i) => (
          <TouchableOpacity key={i} style={styles.newRow} onPress={() => navigation.navigate('MangaDetail', { manga: item })}>
            {item.cover
              ? <Image source={{uri: API + '/mdimage?url=' + encodeURIComponent(item.cover)}} style={styles.newCover} />
              : <View style={styles.newCoverPh}><Text style={styles.newIconText}>漫</Text></View>
            }
            <View style={styles.newMeta}>
              <Text style={styles.newTitle}>{item.title}</Text>
              <Text style={styles.newChapter}>Chapter {item.chapter}</Text>
            </View>
            <Text style={styles.newDate}>{item.date}</Text>
          </TouchableOpacity>
        ))
      )}

      <Text style={styles.secTitle}>🎭 GENRES ENTDECKEN</Text>
      <View style={styles.genreGrid}>
        {GENRES.map(g => (
          <TouchableOpacity key={g.name} style={styles.genreBtn} onPress={() => navigation.navigate('Genre', { genre: g.name, emoji: g.emoji })}>
            <Text style={styles.genreEmoji}>{g.emoji}</Text>
            <Text style={styles.genreName}>{g.name}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0D0D0D' },
  header: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 20, paddingBottom: 8 },
  logo: { fontSize: 32, color: '#E03030' },
  logoText: { fontSize: 24, fontWeight: 'bold', color: '#F5F5F0', flex: 1 },
  red: { color: '#E03030' },
  aboutBtn: { padding: 8 },
  aboutBtnText: { fontSize: 22 },
  notif: { backgroundColor: '#161616', borderLeftWidth: 3, borderLeftColor: '#E03030', borderRadius: 10, padding: 12, flexDirection: 'row', alignItems: 'center', gap: 10, marginHorizontal: 20, marginBottom: 20 },
  ndot: { color: '#E03030', fontSize: 10 },
  ntext: { color: '#DDDDD8', fontSize: 13, flex: 1 },
  bold: { fontWeight: 'bold', color: '#F5F5F0' },
  secTitle: { fontSize: 11, color: '#888', letterSpacing: 2, paddingHorizontal: 20, marginBottom: 12, marginTop: 8 },
  dayCard: { backgroundColor: '#161616', borderRadius: 14, marginHorizontal: 16, marginBottom: 16, padding: 14, flexDirection: 'row', gap: 14, borderWidth: 1, borderColor: '#E03030' },
  dayCover: { width: 80, height: 112, borderRadius: 8 },
  dayCoverPh: { width: 80, height: 112, borderRadius: 8, backgroundColor: '#2A2A2A', alignItems: 'center', justifyContent: 'center' },
  dayMeta: { flex: 1, justifyContent: 'center' },
  dayTitle: { fontSize: 16, fontWeight: 'bold', color: '#F5F5F0', marginBottom: 6 },
  dayReason: { fontSize: 13, color: '#888', lineHeight: 18, marginBottom: 10 },
  dayBtn: { fontSize: 13, color: '#E03030', fontWeight: '500' },
  trendingList: { paddingHorizontal: 20, gap: 12, marginBottom: 24 },
  trendCard: { width: 110, position: 'relative' },
  rankBadge: { position: 'absolute', top: 6, left: 6, zIndex: 1, backgroundColor: '#E03030', borderRadius: 4, padding: 2, paddingHorizontal: 6 },
  rankText: { color: 'white', fontSize: 10, fontWeight: 'bold' },
  trendCover: { width: 110, height: 155, borderRadius: 10, marginBottom: 6 },
  trendCoverPh: { width: 110, height: 155, borderRadius: 10, backgroundColor: '#2A2A2A', alignItems: 'center', justifyContent: 'center', marginBottom: 6 },
  trendTitle: { fontSize: 11, fontWeight: '500', color: '#F5F5F0' },
  newRow: { backgroundColor: '#161616', borderRadius: 12, padding: 12, flexDirection: 'row', alignItems: 'center', gap: 12, marginHorizontal: 20, marginBottom: 10 },
  newCover: { width: 44, height: 62, borderRadius: 8 },
  newCoverPh: { width: 44, height: 62, borderRadius: 8, backgroundColor: '#2A2A2A', alignItems: 'center', justifyContent: 'center' },
  newIconText: { fontSize: 18, color: 'rgba(255,255,255,0.2)' },
  newMeta: { flex: 1 },
  newTitle: { fontSize: 14, fontWeight: '500', color: '#F5F5F0', marginBottom: 2 },
  newChapter: { fontSize: 12, color: '#888' },
  newDate: { fontSize: 11, color: '#555' },
  genreGrid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 20, gap: 10, marginBottom: 30 },
  genreBtn: { backgroundColor: '#161616', borderRadius: 12, padding: 14, alignItems: 'center', width: '30%' },
  genreEmoji: { fontSize: 24, marginBottom: 6 },
  genreName: { fontSize: 12, fontWeight: '500', color: '#F5F5F0' },
});