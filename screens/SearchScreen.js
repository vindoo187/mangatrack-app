import { View, Text, StyleSheet, TextInput, TouchableOpacity, FlatList, Image, ActivityIndicator, Animated, KeyboardAvoidingView, Platform, StatusBar } from 'react-native';
import { useState, useEffect, useRef } from 'react';
import { useLibrary } from '../context/LibraryContext';

const API = 'https://mangatrack-server-production.up.railway.app';

const FACES = ['(╬ Ò ‸ Ó)', '(＞﹏＜)', '(≧◡≦)', '(ಠ_ಠ)', '(；▽；)', '(╯°□°）╯', '٩(◕‿◕)۶', '(｀∀´)', '(╥_╥)', '(★ω★)', '(￣ω￣)', '(>_<)'];

function FloatingFaces() {
  const anims = useRef(FACES.map(() => ({
    y: new Animated.Value(Math.random() * 700 + 100),
    opacity: new Animated.Value(Math.random() * 0.2 + 0.05),
    x: Math.random() * 300,
  }))).current;

  useEffect(() => {
    anims.forEach((anim, i) => {
      const loop = () => {
        Animated.parallel([
          Animated.timing(anim.y, { toValue: -60, duration: 8000 + i * 600, useNativeDriver: true }),
          Animated.timing(anim.opacity, { toValue: 0, duration: 8000 + i * 600, useNativeDriver: true }),
        ]).start(() => {
          anim.y.setValue(800);
          anim.opacity.setValue(Math.random() * 0.2 + 0.05);
          loop();
        });
      };
      setTimeout(loop, i * 800);
    });
  }, []);

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {FACES.map((f, i) => (
        <Animated.Text key={i} style={{
          position: 'absolute',
          left: anims[i].x,
          fontSize: 16,
          color: '#E03030',
          fontWeight: 'bold',
          transform: [{ translateY: anims[i].y }],
          opacity: anims[i].opacity,
        }}>{f}</Animated.Text>
      ))}
    </View>
  );
}

export default function SearchScreen({ navigation, route }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const { addManga, removeManga, isTracked } = useLibrary();

  useEffect(() => {
    const q = route?.params?.query;
    if (q) { setQuery(q); searchFor(q); }
  }, [route?.params?.query]);

  async function searchFor(q) {
    if (!q.trim()) return;
    setLoading(true);
    try {
      const r = await fetch(API + '/search?q=' + encodeURIComponent(q));
      const data = await r.json();
      setResults(data);
    } catch(e) { console.error(e); }
    setLoading(false);
  }

  function toggleTrack(manga) {
    if (isTracked(manga.id)) removeManga(manga.id);
    else addManga(manga);
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 88 : 0}
    >
      <FloatingFaces />
      <View style={styles.searchRow}>
        <TextInput
          style={styles.input}
          placeholder="z.B. One Piece, Naruto..."
          placeholderTextColor="#555"
          value={query}
          onChangeText={setQuery}
          onSubmitEditing={() => searchFor(query)}
          returnKeyType="search"
          autoCorrect={false}
          autoCapitalize="none"
        />
        <TouchableOpacity style={styles.btn} onPress={() => searchFor(query)}>
          <Text style={styles.btnText}>Los</Text>
        </TouchableOpacity>
      </View>

      {loading && <ActivityIndicator color="#E03030" size="large" style={{marginTop: 40}} />}

      {!loading && results.length === 0 && (
        <View style={styles.empty}>
          <Text style={styles.emptyFace}>(＞﹏＜)</Text>
          <Text style={styles.emptyText}>Such nach deinem Lieblings-Manga!</Text>
        </View>
      )}

      <FlatList
        data={results}
        keyExtractor={item => item.id}
        keyboardShouldPersistTaps="always"
        keyboardDismissMode="on-drag"
        renderItem={({item}) => (
          <TouchableOpacity style={styles.resultItem} onPress={() => navigation.navigate('MangaDetail', { manga: item })}>
            {item.cover
              ? <Image source={{uri: API + '/mdimage?url=' + encodeURIComponent(item.cover)}} style={styles.cover} />
              : <View style={styles.coverPh}><Text style={{color:'#555', fontSize:14}}>MG</Text></View>
            }
            <View style={styles.meta}>
              <Text style={styles.title}>{item.title}</Text>
              <Text style={styles.sub}>{item.year} - {item.status === 'ongoing' ? 'Laufend' : 'Abgeschlossen'}</Text>
              <TouchableOpacity
                style={[styles.addBtn, isTracked(item.id) && styles.addBtnActive]}
                onPress={() => toggleTrack(item)}
              >
                <Text style={styles.addBtnText}>{isTracked(item.id) ? 'Getracked ✓' : '+ Tracken'}</Text>
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        )}
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0D0D0D', padding: 16 },
  searchRow: { flexDirection: 'row', gap: 10, marginBottom: 16, marginTop: 8 },
  input: { flex: 1, backgroundColor: '#161616', borderWidth: 1, borderColor: '#2A2A2A', borderRadius: 12, padding: 14, color: '#F5F5F0', fontSize: 15 },
  btn: { backgroundColor: '#E03030', borderRadius: 12, padding: 14, alignItems: 'center', justifyContent: 'center' },
  btnText: { color: 'white', fontSize: 15, fontWeight: '500' },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  emptyFace: { fontSize: 40, color: '#E03030', marginBottom: 16 },
  emptyText: { fontSize: 15, color: '#555' },
  resultItem: { backgroundColor: '#161616', borderRadius: 12, padding: 12, flexDirection: 'row', gap: 14, marginBottom: 10 },
  cover: { width: 60, height: 84, borderRadius: 8 },
  coverPh: { width: 60, height: 84, borderRadius: 8, backgroundColor: '#2A2A2A', alignItems: 'center', justifyContent: 'center' },
  meta: { flex: 1 },
  title: { fontSize: 15, fontWeight: '500', color: '#F5F5F0', marginBottom: 4 },
  sub: { fontSize: 12, color: '#888', marginBottom: 8 },
  addBtn: { backgroundColor: '#E03030', borderRadius: 8, padding: 6, alignSelf: 'flex-start' },
  addBtnActive: { backgroundColor: '#1D9E75' },
  addBtnText: { color: 'white', fontSize: 12, fontWeight: '500' },
});