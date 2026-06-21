import { View, Text, StyleSheet, FlatList, Image, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useState, useEffect } from 'react';

const API = 'https://mangatrack-server-production.up.railway.app';

export default function GenreScreen({ route, navigation }) {
  const { genre, emoji } = route.params;
  const [manga, setManga] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(API + '/genre?tag=' + encodeURIComponent(genre))
      .then(r => r.json())
      .then(data => { setManga(data); setLoading(false); })
      .catch(() => setLoading(false));
  }, [genre]);

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator color="#E03030" size="large" />
        <Text style={styles.loadingText}>Lade {emoji} {genre}...</Text>
      </View>
    );
  }

  return (
    <FlatList
      style={styles.container}
      data={manga}
      keyExtractor={item => item.id}
      numColumns={2}
      contentContainerStyle={styles.grid}
      columnWrapperStyle={styles.row}
      renderItem={({item, index}) => (
        <TouchableOpacity
          style={styles.card}
          onPress={() => navigation.navigate('MangaDetail', { manga: item })}
        >
          <View style={styles.rankBadge}>
            <Text style={styles.rankText}>#{index + 1}</Text>
          </View>
          {item.cover
            ? <Image source={{uri: API + '/mdimage?url=' + encodeURIComponent(item.cover)}} style={styles.cover} />
            : <View style={styles.coverPh}><Text style={{color:'#555'}}>MG</Text></View>
          }
          <Text style={styles.cardTitle} numberOfLines={2}>{item.title}</Text>
          <Text style={styles.cardSub}>{item.status === 'ongoing' ? 'Laufend' : 'Abgeschlossen'}</Text>
        </TouchableOpacity>
      )}
    />
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0D0D0D' },
  loadingContainer: { flex: 1, backgroundColor: '#0D0D0D', alignItems: 'center', justifyContent: 'center' },
  loadingText: { color: '#888', marginTop: 12, fontSize: 14 },
  grid: { padding: 12 },
  row: { gap: 12, marginBottom: 12 },
  card: { flex: 1, backgroundColor: '#161616', borderRadius: 12, overflow: 'hidden', position: 'relative' },
  rankBadge: { position: 'absolute', top: 8, left: 8, zIndex: 1, backgroundColor: '#E03030', borderRadius: 4, padding: 2, paddingHorizontal: 6 },
  rankText: { color: 'white', fontSize: 10, fontWeight: 'bold' },
  cover: { width: '100%', aspectRatio: 2/3 },
  coverPh: { width: '100%', aspectRatio: 2/3, backgroundColor: '#2A2A2A', alignItems: 'center', justifyContent: 'center' },
  cardTitle: { fontSize: 12, fontWeight: '500', color: '#F5F5F0', padding: 8, paddingBottom: 2 },
  cardSub: { fontSize: 11, color: '#888', paddingHorizontal: 8, paddingBottom: 8 },
});