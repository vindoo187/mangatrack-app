import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Animated, ActivityIndicator } from 'react-native';
import { useState, useEffect, useRef } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const ANTHROPIC_KEY = process.env.EXPO_PUBLIC_API_KEY || '';
const COLORS = ['#1a0808', '#1a1208', '#08081a', '#081a08', '#0a0a1a', '#1a080a'];

const KANJI = ['漫', '画', '読', '戦', '力', '夢', '剣', '炎', '闇', '光'];

function FloatingKanji() {
  const anims = useRef(KANJI.map(() => ({
    y: new Animated.Value(Math.random() * 600 + 100),
    opacity: new Animated.Value(Math.random() * 0.12 + 0.04),
    x: Math.random() * 350,
    size: 28 + Math.floor(Math.random() * 24),
  }))).current;

  useEffect(() => {
    anims.forEach((anim, i) => {
      const loop = () => {
        Animated.parallel([
          Animated.timing(anim.y, { toValue: -60, duration: 7000 + i * 500, useNativeDriver: true }),
          Animated.timing(anim.opacity, { toValue: 0, duration: 7000 + i * 500, useNativeDriver: true }),
        ]).start(() => {
          anim.y.setValue(700);
          anim.opacity.setValue(Math.random() * 0.12 + 0.04);
          loop();
        });
      };
      setTimeout(loop, i * 700);
    });
  }, []);

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {KANJI.map((k, i) => (
        <Animated.Text key={i} style={{
          position: 'absolute',
          left: anims[i].x,
          fontSize: anims[i].size,
          color: '#E03030',
          fontWeight: 'bold',
          transform: [{ translateY: anims[i].y }],
          opacity: anims[i].opacity,
        }}>{k}</Animated.Text>
      ))}
    </View>
  );
}

export default function QuizScreen() {
  const [screen, setScreen] = useState('home');
  const [questions, setQuestions] = useState([]);
  const [current, setCurrent] = useState(0);
  const [score, setScore] = useState(0);
  const [selected, setSelected] = useState(null);
  const [totalPoints, setTotalPoints] = useState(0);
  const [streak, setStreak] = useState(0);
  const [generating, setGenerating] = useState(false);
  const slideAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    AsyncStorage.getItem('quizPoints').then(p => { if(p) setTotalPoints(parseInt(p)); });
  }, []);

  function animateIn() {
    slideAnim.setValue(40);
    Animated.spring(slideAnim, { toValue: 0, useNativeDriver: true, tension: 120 }).start();
  }

  async function startQuiz() {
    setGenerating(true);
    setScreen('loading');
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
          max_tokens: 2000,
          messages: [{
            role: 'user',
            content: 'Erstelle 10 Manga-Quiz-Fragen auf Deutsch. Nutze verschiedene Manga wie One Piece, Naruto, Dragon Ball, Jujutsu Kaisen, Chainsaw Man, Bleach, My Hero Academia, Attack on Titan, Demon Slayer, Hunter x Hunter, Fullmetal Alchemist. Antworte NUR mit einem JSON Array. Kein Text davor oder danach. Format:\n[\n  {\n    "question": "Frage auf Deutsch",\n    "answers": ["Antwort1", "Antwort2", "Antwort3", "Antwort4"],\n    "correct": 0,\n    "manga": "Manga Name"\n  }\n]'
          }]
        })
      });
      const data = await response.json();
      const text = data.content[0].text;
      const clean = text.replace(/```json|```/g, '').trim();
      const parsed = JSON.parse(clean);
      const withColors = parsed.map(q => ({ ...q, color: COLORS[Math.floor(Math.random() * COLORS.length)] }));
      setQuestions(withColors);
      setCurrent(0);
      setScore(0);
      setSelected(null);
      setStreak(0);
      setScreen('quiz');
      animateIn();
    } catch(e) {
      setScreen('home');
      alert('Fehler beim Generieren: ' + e.message);
    }
    setGenerating(false);
  }

  function answer(idx) {
    if (selected !== null) return;
    setSelected(idx);
    const correct = idx === questions[current].correct;
    if (correct) { setScore(s => s + 1); setStreak(s => s + 1); }
    else { setStreak(0); }

    setTimeout(() => {
      if (current + 1 >= questions.length) {
        const finalScore = score + (correct ? 1 : 0);
        const points = finalScore * 10;
        const newTotal = totalPoints + points;
        setTotalPoints(newTotal);
        AsyncStorage.setItem('quizPoints', newTotal.toString());
        setScreen('result');
      } else {
        setCurrent(c => c + 1);
        setSelected(null);
        animateIn();
      }
    }, 900);
  }

  function getBadge(points) {
    if (points >= 500) return { label: '🏆 Legende', color: '#FFD700' };
    if (points >= 200) return { label: '💎 Meister', color: '#00BFFF' };
    if (points >= 100) return { label: '⭐ Experte', color: '#E03030' };
    if (points >= 50) return { label: '📚 Leser', color: '#1D9E75' };
    return { label: '🌱 Anfänger', color: '#888' };
  }

  const badge = getBadge(totalPoints);

  if (screen === 'loading') return (
    <View style={[styles.container, {justifyContent: 'center', alignItems: 'center'}]}>
      <FloatingKanji />
      <Text style={{fontSize: 56, marginBottom: 20}}>🤖</Text>
      <ActivityIndicator color="#E03030" size="large" />
      <Text style={{color: '#F5F5F0', fontSize: 18, fontWeight: 'bold', marginTop: 16}}>Yomeru sucht für dich Fragen...</Text>
      <Text style={{color: '#888', fontSize: 14, marginTop: 8}}>Jedes Mal einzigartig!</Text>
    </View>
  );

  if (screen === 'home') return (
    <ScrollView style={styles.container}>
      <View style={styles.heroBox}>
        <Text style={styles.heroKanji}>問</Text>
        <Text style={styles.heroTitle}>Manga Quiz</Text>
        <Text style={styles.heroSub}>KI generiert jedes Mal neue Fragen!</Text>
        <View style={[styles.badgeBox, {borderColor: badge.color}]}>
          <Text style={[styles.badgeLabel, {color: badge.color}]}>{badge.label}</Text>
          <Text style={styles.badgePoints}>{totalPoints} Punkte</Text>
        </View>
      </View>

      <View style={styles.statsRow}>
        <View style={styles.statBox}>
          <Text style={styles.statNum}>{totalPoints}</Text>
          <Text style={styles.statLabel}>Punkte</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={styles.statNum}>∞</Text>
          <Text style={styles.statLabel}>Fragen</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={styles.statNum}>+10</Text>
          <Text style={styles.statLabel}>Pro Antwort</Text>
        </View>
      </View>

      <TouchableOpacity style={styles.startBtn} onPress={startQuiz} disabled={generating}>
        <Text style={styles.startBtnText}>Quiz starten ⚡</Text>
      </TouchableOpacity>

      <Text style={styles.secTitle}>BADGES</Text>
      {[
        { label: '🌱 Anfänger', points: 0, color: '#888' },
        { label: '📚 Leser', points: 50, color: '#1D9E75' },
        { label: '⭐ Experte', points: 100, color: '#E03030' },
        { label: '💎 Meister', points: 200, color: '#00BFFF' },
        { label: '🏆 Legende', points: 500, color: '#FFD700' },
      ].map((b, i) => (
        <View key={i} style={[styles.badgeRow, totalPoints >= b.points && {borderColor: b.color}]}>
          <Text style={[styles.badgeRowLabel, {color: b.color}]}>{b.label}</Text>
          <Text style={styles.badgeRowPoints}>ab {b.points} Punkten</Text>
          {totalPoints >= b.points && <Text style={styles.badgeCheck}>✓</Text>}
        </View>
      ))}
    </ScrollView>
  );

  if (screen === 'quiz') {
    const q = questions[current];
    return (
      <View style={[styles.container, {backgroundColor: q.color}]}>
        <FloatingKanji />
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, {width: ((current+1)/questions.length*100) + '%'}]} />
        </View>
        <View style={styles.quizHeader}>
          <Text style={styles.quizCounter}>{current + 1} / {questions.length}</Text>
          <Text style={styles.quizManga}>{q.manga}</Text>
          {streak >= 2 && <Text style={styles.streakBadge}>🔥 {streak}x</Text>}
          <TouchableOpacity onPress={() => setScreen('home')} style={styles.abortBtn}>
            <Text style={styles.abortText}>✕ Abbrechen</Text>
          </TouchableOpacity>
        </View>

        <Animated.View style={[styles.questionBox, {transform: [{translateY: slideAnim}]}]}>
          <Text style={styles.question}>{q.question}</Text>
        </Animated.View>

        <View style={styles.answers}>
          {q.answers.map((a, i) => {
            let bg = 'rgba(22,22,22,0.9)';
            let border = '#2A2A2A';
            let textColor = '#F5F5F0';
            if (selected !== null) {
              if (i === q.correct) { bg = 'rgba(13,46,26,0.95)'; border = '#1D9E75'; textColor = '#1D9E75'; }
              else if (i === selected && selected !== q.correct) { bg = 'rgba(46,13,13,0.95)'; border = '#E03030'; textColor = '#E03030'; }
            }
            return (
              <TouchableOpacity key={i} style={[styles.answerBtn, {backgroundColor: bg, borderColor: border}]} onPress={() => answer(i)}>
                <Text style={[styles.answerText, {color: textColor}]}>{String.fromCharCode(65+i)}. {a}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
    );
  }

  const finalScore = score;
  const points = finalScore * 10;
  return (
    <View style={styles.container}>
      <FloatingKanji />
      <View style={styles.resultBox}>
        <Text style={styles.resultEmoji}>{finalScore >= 8 ? '🏆' : finalScore >= 5 ? '⭐' : '📚'}</Text>
        <Text style={styles.resultTitle}>{finalScore >= 8 ? 'Fantastisch!' : finalScore >= 5 ? 'Gut gemacht!' : 'Weiter üben!'}</Text>
        <Text style={styles.resultScore}>{finalScore} / {questions.length} richtig</Text>
        <Text style={styles.resultPoints}>+{points} Punkte</Text>
        <Text style={styles.resultTotal}>Gesamt: {totalPoints} Punkte</Text>
        <View style={[styles.badgeBox, {borderColor: badge.color, marginTop: 16}]}>
          <Text style={[styles.badgeLabel, {color: badge.color}]}>{badge.label}</Text>
        </View>
      </View>
      <TouchableOpacity style={styles.startBtn} onPress={startQuiz}>
        <Text style={styles.startBtnText}>Nochmal spielen ⚡</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.homeBtn} onPress={() => setScreen('home')}>
        <Text style={styles.homeBtnText}>Zur Übersicht</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0D0D0D' },
  heroBox: { padding: 24, alignItems: 'center' },
  heroKanji: { fontSize: 56, color: '#E03030', marginBottom: 8 },
  heroTitle: { fontSize: 28, fontWeight: 'bold', color: '#F5F5F0', marginBottom: 4 },
  heroSub: { fontSize: 15, color: '#888', marginBottom: 16 },
  badgeBox: { borderWidth: 2, borderRadius: 12, padding: 12, alignItems: 'center', minWidth: 150 },
  badgeLabel: { fontSize: 18, fontWeight: 'bold', marginBottom: 4 },
  badgePoints: { fontSize: 13, color: '#888' },
  statsRow: { flexDirection: 'row', marginHorizontal: 20, marginBottom: 20, gap: 10 },
  statBox: { flex: 1, backgroundColor: '#161616', borderRadius: 12, padding: 14, alignItems: 'center' },
  statNum: { fontSize: 22, fontWeight: 'bold', color: '#E03030', marginBottom: 4 },
  statLabel: { fontSize: 11, color: '#888' },
  startBtn: { backgroundColor: '#E03030', borderRadius: 14, padding: 16, marginHorizontal: 20, alignItems: 'center', marginBottom: 24 },
  startBtnText: { color: 'white', fontSize: 18, fontWeight: 'bold' },
  secTitle: { fontSize: 11, color: '#555', letterSpacing: 2, paddingHorizontal: 20, marginBottom: 12 },
  badgeRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#161616', borderRadius: 12, padding: 14, marginHorizontal: 20, marginBottom: 8, borderWidth: 1, borderColor: '#2A2A2A' },
  badgeRowLabel: { flex: 1, fontSize: 15, fontWeight: '500' },
  badgeRowPoints: { fontSize: 12, color: '#555' },
  badgeCheck: { fontSize: 16, color: '#1D9E75', marginLeft: 8 },
  progressBar: { height: 4, backgroundColor: 'rgba(255,255,255,0.1)' },
  progressFill: { height: 4, backgroundColor: '#E03030' },
  quizHeader: { flexDirection: 'row', alignItems: 'center', padding: 16, paddingTop: 50, gap: 8 },
  quizCounter: { fontSize: 13, color: 'rgba(255,255,255,0.5)' },
  quizManga: { flex: 1, fontSize: 13, color: '#E03030', fontWeight: '500' },
  streakBadge: { fontSize: 13, color: '#FF6B00', fontWeight: 'bold' },
  abortBtn: { backgroundColor: 'rgba(0,0,0,0.4)', borderRadius: 8, padding: 6, paddingHorizontal: 10 },
  abortText: { fontSize: 12, color: 'rgba(255,255,255,0.5)' },
  questionBox: { margin: 20, backgroundColor: 'rgba(0,0,0,0.6)', borderRadius: 16, padding: 20, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  question: { fontSize: 20, fontWeight: 'bold', color: '#F5F5F0', lineHeight: 28 },
  answers: { padding: 20, paddingTop: 0, gap: 10 },
  answerBtn: { borderRadius: 12, padding: 16, borderWidth: 1 },
  answerText: { fontSize: 16, color: '#F5F5F0', fontWeight: '500' },
  resultBox: { alignItems: 'center', padding: 40 },
  resultEmoji: { fontSize: 64, marginBottom: 16 },
  resultTitle: { fontSize: 26, fontWeight: 'bold', color: '#F5F5F0', marginBottom: 8 },
  resultScore: { fontSize: 18, color: '#888', marginBottom: 8 },
  resultPoints: { fontSize: 22, fontWeight: 'bold', color: '#E03030', marginBottom: 4 },
  resultTotal: { fontSize: 14, color: '#555' },
  homeBtn: { backgroundColor: '#161616', borderRadius: 14, padding: 16, marginHorizontal: 20, alignItems: 'center', marginTop: 12, borderWidth: 1, borderColor: '#2A2A2A' },
  homeBtnText: { color: '#888', fontSize: 16 },
});