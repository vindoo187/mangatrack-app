import { View, Text, StyleSheet, FlatList, Image, TouchableOpacity } from 'react-native';
import { useLibrary } from '../context/LibraryContext';

export default function LibraryScreen({ navigation }) {
  const { library } = useLibrary();

  if (!library.length) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Meine Bibliothek</Text>
          <TouchableOpacity onPress={() => navigation.navigate('Stats')} style={styles.statsBtn}>
            <Text style={styles.statsBtnText}>📊</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.empty}>
          <Text style={styles.emptyIcon}>漫</Text>
          <Text style={styles.emptyText}>Noch keine Manga getracked.</Text>
          <Text style={styles.emptyHint}>Suche einen Manga und tippe auf Tracken!</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Meine Bibliothek</Text>
        <TouchableOpacity onPress={() => navigation.navigate('Stats')} style={styles.statsBtn}>
          <Text style={styles.statsBtnText}>📊</Text>
        </TouchableOpacity>
      </View>
      <FlatList
        data={library}
        keyExtractor={item => item.id}
        renderItem={({item}) => (
          <TouchableOpacity style={styles.item} onPress={() => navigation.navigate('MangaDetail', { manga: item })}>
            {item.cover
              ? <Image source={{uri: item.cover}} style={styles.cover} />
              : <View style={styles.coverPh}><Text style={{color:'#555', fontSize:14}}>MG</Text></View>
            }
            <View style={styles.meta}>
              <Text style={styles.mangaTitle}>{item.title}</Text>
              <Text style={styles.mangaSub}>{item.status === 'ongoing' ? 'Laufend' : 'Abgeschlossen'}</Text>
            </View>
            <Text style={styles.arrow}>›</Text>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0D0D0D' },
  header: { flexDirection: 'row', alignItems: 'center', padding: 20, paddingBottom: 12 },
  title: { flex: 1, fontSize: 22, fontWeight: 'bold', color: '#F5F5F0' },
  statsBtn: { padding: 8 },
  statsBtnText: { fontSize: 24 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  emptyIcon: { fontSize: 60, color: '#2A2A2A', marginBottom: 16 },
  emptyText: { fontSize: 16, color: '#888', marginBottom: 8 },
  emptyHint: { fontSize: 13, color: '#555' },
  item: { backgroundColor: '#161616', borderRadius: 12, padding: 12, flexDirection: 'row', alignItems: 'center', gap: 14, marginHorizontal: 16, marginBottom: 10 },
  cover: { width: 50, height: 70, borderRadius: 8 },
  coverPh: { width: 50, height: 70, borderRadius: 8, backgroundColor: '#2A2A2A', alignItems: 'center', justifyContent: 'center' },
  meta: { flex: 1 },
  mangaTitle: { fontSize: 15, fontWeight: '500', color: '#F5F5F0', marginBottom: 3 },
  mangaSub: { fontSize: 12, color: '#888' },
  arrow: { fontSize: 20, color: '#555' },
});