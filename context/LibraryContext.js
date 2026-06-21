import { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { sendLocalNotification } from '../utils/notifications';

const LibraryContext = createContext();

const API = 'https://mangatrack-server-production.up.railway.app';

export function LibraryProvider({ children }) {
  const [library, setLibrary] = useState([]);
  const [progress, setProgress] = useState({});
  const [ratings, setRatings] = useState({});
  const [lastChapters, setLastChapters] = useState({});
  const [streak, setStreak] = useState(0);
  const [lastOpen, setLastOpen] = useState(null);

  useEffect(() => {
    AsyncStorage.getItem('library').then(data => { if (data) setLibrary(JSON.parse(data)); });
    AsyncStorage.getItem('progress').then(data => { if (data) setProgress(JSON.parse(data)); });
    AsyncStorage.getItem('ratings').then(data => { if (data) setRatings(JSON.parse(data)); });
    AsyncStorage.getItem('streak').then(data => { if (data) setStreak(parseInt(data)); });
    AsyncStorage.getItem('lastOpen').then(data => {
      if (data) {
        setLastOpen(data);
        const today = new Date().toDateString();
        const yesterday = new Date(Date.now() - 86400000).toDateString();
        if (data === yesterday) {
          setStreak(prev => {
            const newStreak = prev + 1;
            AsyncStorage.setItem('streak', newStreak.toString());
            return newStreak;
          });
        } else if (data !== today) {
          setStreak(1);
          AsyncStorage.setItem('streak', '1');
        }
      } else {
        setStreak(1);
        AsyncStorage.setItem('streak', '1');
      }
      AsyncStorage.setItem('lastOpen', new Date().toDateString());
    });
  }, []);

  useEffect(() => {
    if (!library.length) return;
    const interval = setInterval(() => checkNewChapters(), 30 * 60 * 1000);
    checkNewChapters();
    return () => clearInterval(interval);
  }, [library]);

  async function checkNewChapters() {
    const saved = await AsyncStorage.getItem('lastChapters');
    const known = saved ? JSON.parse(saved) : {};
    const updated = { ...known };
    for (const manga of library) {
      try {
        const r = await fetch(API + '/latest-chapter?id=' + manga.id);
        const data = await r.json();
        if (!data) continue;
        if (known[manga.id] && known[manga.id] !== data.chapter) {
          sendLocalNotification(manga.title + ' — Neuer Chapter!', 'Chapter ' + data.chapter + ' ist verfuegbar!');
        }
        updated[manga.id] = data.chapter;
      } catch(e) {}
    }
    await AsyncStorage.setItem('lastChapters', JSON.stringify(updated));
    setLastChapters(updated);
  }

  function addManga(manga) {
    setLibrary(prev => {
      if (prev.find(m => m.id === manga.id)) return prev;
      const updated = [...prev, manga];
      AsyncStorage.setItem('library', JSON.stringify(updated));
      return updated;
    });
  }

  function removeManga(id) {
    setLibrary(prev => {
      const updated = prev.filter(m => m.id !== id);
      AsyncStorage.setItem('library', JSON.stringify(updated));
      return updated;
    });
  }

  function isTracked(id) {
    return library.some(m => m.id === id);
  }

  function setMangaProgress(id, chapter) {
    const updated = { ...progress, [id]: chapter };
    setProgress(updated);
    AsyncStorage.setItem('progress', JSON.stringify(updated));
  }

  function setMangaRating(id, stars) {
    const updated = { ...ratings, [id]: stars };
    setRatings(updated);
    AsyncStorage.setItem('ratings', JSON.stringify(updated));
  }

  return (
    <LibraryContext.Provider value={{ library, addManga, removeManga, isTracked, progress, setMangaProgress, ratings, setMangaRating, streak, lastChapters }}>
      {children}
    </LibraryContext.Provider>
  );
}

export function useLibrary() {
  return useContext(LibraryContext);
}