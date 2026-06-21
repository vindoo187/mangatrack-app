import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LibraryProvider } from './context/LibraryContext';
import { registerForPushNotifications } from './utils/notifications';
import HomeScreen from './screens/HomeScreen';
import SearchScreen from './screens/SearchScreen';
import LibraryScreen from './screens/LibraryScreen';
import MangaDetailScreen from './screens/MangaDetailScreen';
import GenreScreen from './screens/GenreScreen';
import KIScreen from './screens/KIScreen';
import QuizScreen from './screens/QuizScreen';
import AboutScreen from './screens/AboutScreen';
import OnboardingScreen from './screens/OnboardingScreen';
import StatsScreen from './screens/StatsScreen';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function HomeStack() {
  return (
    <Stack.Navigator screenOptions={{ headerStyle: { backgroundColor: '#0D0D0D' }, headerTintColor: '#F5F5F0' }}>
      <Stack.Screen name="HomeMain" component={HomeScreen} options={{ title: 'MangaTrack' }} />
      <Stack.Screen name="Genre" component={GenreScreen} options={({ route }) => ({ title: route.params.genre })} />
      <Stack.Screen name="MangaDetail" component={MangaDetailScreen} options={({ route }) => ({ title: route.params.manga.title })} />
      <Stack.Screen name="About" component={AboutScreen} options={{ title: 'Über die App' }} />
    </Stack.Navigator>
  );
}

function LibraryStack() {
  return (
    <Stack.Navigator screenOptions={{ headerStyle: { backgroundColor: '#0D0D0D' }, headerTintColor: '#F5F5F0' }}>
      <Stack.Screen name="LibraryMain" component={LibraryScreen} options={{ title: 'Bibliothek' }} />
      <Stack.Screen name="MangaDetail" component={MangaDetailScreen} options={({ route }) => ({ title: route.params.manga.title })} />
      <Stack.Screen name="Stats" component={StatsScreen} options={{ title: 'Statistiken' }} />
    </Stack.Navigator>
  );
}

function SearchStack() {
  return (
    <Stack.Navigator screenOptions={{ headerStyle: { backgroundColor: '#0D0D0D' }, headerTintColor: '#F5F5F0' }}>
      <Stack.Screen name="SearchMain" component={SearchScreen} options={{ title: 'Suchen' }} />
      <Stack.Screen name="MangaDetail" component={MangaDetailScreen} options={({ route }) => ({ title: route.params.manga.title })} />
    </Stack.Navigator>
  );
}

function KIStack() {
  return (
    <Stack.Navigator screenOptions={{ headerStyle: { backgroundColor: '#0D0D0D' }, headerTintColor: '#F5F5F0' }}>
      <Stack.Screen name="KIMain" component={KIScreen} options={{ title: 'Frag Yomeru' }} />
      <Stack.Screen name="MangaDetail" component={MangaDetailScreen} options={({ route }) => ({ title: route.params.manga.title })} />
    </Stack.Navigator>
  );
}

export default function App() {
  const [onboardingDone, setOnboardingDone] = useState(null);

  useEffect(() => {
    AsyncStorage.getItem('onboarding_done').then(val => {
      setOnboardingDone(val === 'true');
    });
    registerForPushNotifications();
  }, []);

  if (onboardingDone === null) return null;

  if (!onboardingDone) {
    return <OnboardingScreen onDone={() => setOnboardingDone(true)} />;
  }

  return (
    <LibraryProvider>
      <NavigationContainer>
        <Tab.Navigator
          screenOptions={{
            tabBarStyle: { backgroundColor: '#161616', borderTopColor: '#2A2A2A' },
            tabBarActiveTintColor: '#E03030',
            tabBarInactiveTintColor: '#888',
            headerShown: false,
          }}
        >
          <Tab.Screen name="Home" component={HomeStack} options={{ tabBarLabel: 'Home' }} />
          <Tab.Screen name="Suchen" component={SearchStack} options={{ tabBarLabel: 'Suchen' }} />
          <Tab.Screen name="KI" component={KIStack} options={{ tabBarLabel: 'Frag Yomeru' }} />
          <Tab.Screen name="Quiz" component={QuizScreen} options={{ tabBarLabel: 'Quiz' }} />
          <Tab.Screen name="Bibliothek" component={LibraryStack} options={{ tabBarLabel: 'Bibliothek' }} />
        </Tab.Navigator>
        <StatusBar style="light" />
      </NavigationContainer>
    </LibraryProvider>
  );
}