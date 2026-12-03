// Screens and game flow. Game rules live in src/game.js, static lists in src/data.js.
import { useCallback, useEffect, useReducer, useRef, useState } from 'react';
import { Animated, BackHandler, Easing } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useFonts } from 'expo-font';
// Import only the weights in use, so the other Rubik files aren't bundled.
import { Rubik_400Regular } from '@expo-google-fonts/rubik/400Regular';
import { Rubik_500Medium } from '@expo-google-fonts/rubik/500Medium';
import { Rubik_600SemiBold } from '@expo-google-fonts/rubik/600SemiBold';
import { Rubik_700Bold } from '@expo-google-fonts/rubik/700Bold';
import { TOPICS, OCCASIONS, SKIPS_PER_GAME } from './src/data';
import * as g from './src/game';
import { fetchQuestion, QuestionError } from './src/api';
import { S1, S2, S3, S4 } from './src/screens/Setup';
import { Bottle, Finish, Question } from './src/screens/Game';

const SPIN_MS = 1200; // always spin, even with reduced motion: the spin is core to the game

// Setup state (spec GameSettings shape, plus the API question type).
const DEFAULT_SETTINGS = {
  playerCount: 2,
  relationship: 'couple',
  occasion: 'first_date',
  topic: null, // null = Surprise me
  questionCount: 20,
  turnMode: 'bottle',
  namesEnabled: true,
  names: [],
};

// Hardware back (Android): one step back in setup, end the game during play.
const BACK = { s2: 's1', s3: 's2', s4: 's3', g1: 'finish', game: 'finish' };

export default function App() {
  const [fontsLoaded] = useFonts({ Rubik_400Regular, Rubik_500Medium, Rubik_600SemiBold, Rubik_700Bold });
  const [screen, setScreen] = useState('s1');
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  // The session is mutated by game actions (some async), so it lives in a ref; rerender() shows changes.
  const session = useRef(null);
  const [, rerender] = useReducer((x) => x + 1, 0);
  const rotation = useRef(new Animated.Value(0)).current;
  const [spinning, setSpinning] = useState(false);

  const update = useCallback((patch) => setSettings((prev) => ({ ...prev, ...patch })), []);
  const occasion = OCCASIONS.find((o) => o.id === settings.occasion);

  const loadQuestion = useCallback(async () => {
    const s = session.current;
    s.error = '';
    s.busy = true;
    rerender();
    try {
      const q = await fetchQuestion(s.topic.id, s.seen, s.rating);
      s.seen.add(q.id);
      s.question = q.question;
      return true;
    } catch (e) {
      s.error = e instanceof QuestionError ? e.message : 'Could not reach the question service. Check your internet connection.';
      return false;
    } finally {
      s.busy = false;
      rerender();
    }
  }, []);

  const spin = useCallback(() => {
    const s = session.current;
    const n = s.players.length;
    const pick = g.pickBottle(n, s.bottleHistory);
    s.bottleHistory.push(pick);
    s.current = pick;
    const target = (pick * 360) / n;
    // A few full turns, then stop with the bottle neck on the picked player.
    s.rotation += 3 * 360 + ((target - (s.rotation % 360)) + 360) % 360;
    setSpinning(true);
    Animated.timing(rotation, {
      toValue: s.rotation,
      duration: SPIN_MS,
      easing: Easing.bezier(0.2, 0.8, 0.2, 1),
      useNativeDriver: true,
    }).start(() => setSpinning(false));
  }, [rotation]);

  const showQuestion = useCallback(() => {
    session.current.question = null;
    setScreen('game');
    loadQuestion();
  }, [loadQuestion]);

  const nextTurnScreen = useCallback(() => {
    if (settings.turnMode === 'bottle') {
      setScreen('g1');
      spin();
    } else {
      showQuestion();
    }
  }, [settings.turnMode, spin, showQuestion]);

  const startGame = () => {
    const topic = settings.topic ? TOPICS.find((t) => t.id === settings.topic) : null;
    rotation.setValue(0);
    session.current = {
      players: g.playerList(settings.playerCount, settings.namesEnabled, settings.names),
      total: settings.questionCount,
      done: 0,
      skipsUsed: 0,
      answers: {},
      current: 0,
      round: 1,
      bottleHistory: [],
      rotation: 0,
      seen: new Set(),
      // Surprise me: pick one API question type for the whole game.
      topic: topic || TOPICS[Math.floor(Math.random() * 3)],
      rating: g.ratingFor(settings.occasion, settings.relationship),
      question: null,
      error: '',
      busy: false,
    };
    nextTurnScreen();
  };

  const skip = async () => {
    const s = session.current;
    if (SKIPS_PER_GAME - s.skipsUsed <= 0) return;
    // A skip is only used up once a new question has actually loaded. It doesn't count toward progress.
    if (await loadQuestion()) {
      s.skipsUsed++;
      rerender();
    }
  };

  const answer = () => {
    const s = session.current;
    s.done++;
    if (settings.turnMode !== 'free') {
      const id = s.players[s.current].id;
      s.answers[id] = (s.answers[id] || 0) + 1;
    }
    if (settings.turnMode === 'turns') {
      const { index, round } = g.nextTurn(s.current, s.players.length, s.round);
      s.current = index;
      s.round = round;
    }
    if (s.done >= s.total) return setScreen('finish');
    nextTurnScreen();
  };

  const more = () => {
    const s = session.current;
    s.total = Math.max(s.total, s.done) + 10;
    nextTurnScreen();
  };

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (!BACK[screen]) return false;
      setScreen(BACK[screen]);
      return true;
    });
    return () => sub.remove();
  }, [screen]);

  if (!fontsLoaded) return null;

  const s = session.current;
  const setup = { settings, update, go: setScreen };
  const game = { session: s, occasion, turnMode: settings.turnMode, onEnd: () => setScreen('finish') };
  let content;
  switch (screen) {
    case 's1': content = <S1 {...setup} />; break;
    case 's2': content = <S2 {...setup} />; break;
    case 's3': content = <S3 {...setup} />; break;
    case 's4': content = <S4 {...setup} onStart={startGame} />; break;
    case 'g1':
      content = <Bottle {...game} rotation={rotation} spinning={spinning} onSpin={spin} onNext={showQuestion} />;
      break;
    case 'game':
      content = (
        <Question
          {...game}
          question={s.question}
          error={s.error}
          busy={s.busy}
          onSkip={skip}
          onAnswer={answer}
          onRetry={loadQuestion}
        />
      );
      break;
    default:
      content = <Finish {...game} onMore={more} onNewGame={() => setScreen('s1')} />;
  }

  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      {content}
    </SafeAreaProvider>
  );
}
