import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, ActivityIndicator, Image, Linking, KeyboardAvoidingView, Platform } from 'react-native';
import { useState, useRef } from 'react';
import { useNavigation } from '@react-navigation/native';

const API = 'https://mangatrack-server-production.up.railway.app';
const ANTHROPIC_KEY = process.env.EXPO_PUBLIC_API_KEY || '';
const SUGGESTIONS = [
  'In welchem Band stirbt Ace?',
  'Ich will eine Ruffy Figur kaufen',
  'Welcher Manga ist wie One Piece?',
  'Bester Einstiegs-Manga für Anfänger?',
  'Wann kommt der nächste One Piece Band?',
];

export default function KIScreen() {
  const [messages, setMessages] = useState([
    { role: 'assistant', content: 'Hey! Ich bin Yomeru 読 — dein Manga-Assistent! Ich beantworte Fragen über Manga, empfehle dir neue Titel und helfe dir beim Kauf von Manga und Merch. Was kann ich für dich tun?' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef(null);
  const navigation = useNavigation();

  async function sendMessage(text) {
    const userMsg = text || input.trim();
    if (!userMsg) return;
    setInput('');
    setLoading(true);

    const newMessages = [...messages, { role: 'user', content: userMsg }];
    setMessages(newMessages);

    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 100);

    try {
      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': ANTHROPIC_KEY,
          'anthropic-version': '2023-06-01',
        },
        body: JSON.stringify({
          model: 'claude-opus-4-5',
          max_tokens: 1000,
          system: `Du bist Yomeru (読), ein freundlicher und begeisterter Manga-Assistent für die deutsche App MangaTrack. Du hilfst Nutzern bei:
- Manga-Empfehlungen basierend auf ihren Vorlieben
- Fragen über Manga-Handlungen, Charaktere, Bände
- Kauf von Manga-Bänden und Merchandise
- Neuigkeiten und Updates zu Manga-Serien

Wenn jemand Merch oder Manga kaufen möchte, gib immer diese Links:
- Amazon.de: https://www.amazon.de/s?k=SUCHBEGRIFF+manga
- Manga-Mafia.de: https://www.manga-mafia.de/search?q=SUCHBEGRIFF
- Animania.de für Figuren: https://www.animania.de/search?q=SUCHBEGRIFF

Antworte immer auf Deutsch, kurz und freundlich. Maximal 3-4 Sätze. Nutze gelegentlich Manga-Emojis wie 📚 ⚔️ 🎌`,
          messages: newMessages.map(m => ({ role: m.role, content: m.content }))
        })
      });

      const data = await response.json();
      const reply = data.content[0].text;
      setMessages(prev => [...prev, { role: 'assistant', content: reply }]);
    } catch(e) {
      setMessages(prev => [...prev, { role: 'assistant', content: 'Entschuldigung, da ist etwas schiefgelaufen! Versuche es nochmal.' }]);
    }

    setLoading(false);
    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 100);
  }

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        ref={scrollRef}
        style={styles.messages}
        contentContainerStyle={styles.messagesContent}
      >
        {messages.map((msg, i) => (
          <View key={i} style={[styles.bubble, msg.role === 'user' ? styles.userBubble : styles.aiBubble]}>
            {msg.role === 'assistant' && <Text style={styles.aiName}>読 Yomeru</Text>}
            <Text style={[styles.bubbleText, msg.role === 'user' && styles.userText]}>{msg.content}</Text>
          </View>
        ))}
        {loading && (
          <View style={styles.aiBubble}>
            <Text style={styles.aiName}>読 Yomeru</Text>
            <ActivityIndicator color="#E03030" size="small" />
          </View>
        )}

        {messages.length === 1 && (
          <View style={styles.suggestions}>
            <Text style={styles.suggestionsTitle}>Frag mich zum Beispiel:</Text>
            {SUGGESTIONS.map((s, i) => (
              <TouchableOpacity key={i} style={styles.suggestion} onPress={() => sendMessage(s)}>
                <Text style={styles.suggestionText}>{s}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </ScrollView>

      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          placeholder="Frag Yomeru..."
          placeholderTextColor="#555"
          value={input}
          onChangeText={setInput}
          onSubmitEditing={() => sendMessage()}
          returnKeyType="send"
        />
        <TouchableOpacity style={styles.sendBtn} onPress={() => sendMessage()} disabled={loading}>
          <Text style={styles.sendBtnText}>→</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0D0D0D' },
  messages: { flex: 1 },
  messagesContent: { padding: 16, paddingBottom: 8 },
  bubble: { borderRadius: 16, padding: 12, marginBottom: 10, maxWidth: '85%' },
  aiBubble: { backgroundColor: '#161616', alignSelf: 'flex-start', borderBottomLeftRadius: 4 },
  userBubble: { backgroundColor: '#E03030', alignSelf: 'flex-end', borderBottomRightRadius: 4 },
  aiName: { fontSize: 11, color: '#E03030', fontWeight: 'bold', marginBottom: 4, letterSpacing: 1 },
  bubbleText: { fontSize: 14, color: '#DDDDD8', lineHeight: 20 },
  userText: { color: 'white' },
  suggestions: { marginTop: 8 },
  suggestionsTitle: { fontSize: 11, color: '#555', letterSpacing: 2, marginBottom: 10 },
  suggestion: { backgroundColor: '#161616', borderRadius: 10, padding: 12, marginBottom: 8, borderWidth: 1, borderColor: '#2A2A2A' },
  suggestionText: { fontSize: 13, color: '#DDDDD8' },
  inputRow: { flexDirection: 'row', padding: 12, gap: 10, borderTopWidth: 1, borderTopColor: '#2A2A2A', backgroundColor: '#0D0D0D' },
  input: { flex: 1, backgroundColor: '#161616', borderRadius: 20, paddingHorizontal: 16, paddingVertical: 10, color: '#F5F5F0', fontSize: 14 },
  sendBtn: { backgroundColor: '#E03030', borderRadius: 20, width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  sendBtnText: { color: 'white', fontSize: 20, fontWeight: 'bold' },
});