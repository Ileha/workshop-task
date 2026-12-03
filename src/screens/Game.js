// Game screens: G1 Bottle, G2/G3 Question, G5 Finish.
import { useState } from 'react';
import { Animated, ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { GROUPS, SKIPS_PER_GAME } from '../data';
import * as g from '../game';
import { C, F } from '../theme';
import { Avatar, Btn, Chip, Header, Icon, Screen, s } from '../ui';

const SEAT = 56;

export function Bottle({ session, occasion, rotation, spinning, onSpin, onEnd, onNext }) {
  const [size, setSize] = useState(0);
  const n = session.players.length;
  const picked = session.players[session.current];
  const rotate = rotation.interpolate({ inputRange: [0, 360], outputRange: ['0deg', '360deg'] });
  return (
    <Screen
      footer={
        <View style={st.actions}>
          <Btn title="Spin again" variant="outline" disabled={spinning} onPress={onSpin} />
          <Btn title="To the question" disabled={spinning} onPress={onNext} style={st.grow} />
        </View>
      }
    >
      <Header onBack={onEnd} backLabel="End game" backTestID="end-game">
        <View style={st.headerCenter}><Chip label={occasion.name} bg={GROUPS[occasion.group].card} /></View>
        <Text style={s.muted}>{`${session.done + 1}/${session.total}`}</Text>
      </Header>
      <Text style={[s.muted, st.center]}>The bottle picks who answers</Text>
      <View style={st.circle} onLayout={(e) => setSize(e.nativeEvent.layout.width)}>
        <Animated.View style={[StyleSheet.absoluteFill, st.bottle, { transform: [{ rotate }] }]}>
          <Icon name="bottle" width={43} height={175} />
        </Animated.View>
        {size > 0 && session.players.map((p, i) => {
          const angle = (i * 2 * Math.PI) / n; // clockwise from the top
          return (
            <Avatar
              key={p.id}
              player={p}
              size={SEAT}
              style={[st.seat, {
                left: size * (0.5 + 0.41 * Math.sin(angle)) - SEAT / 2,
                top: size * (0.5 - 0.41 * Math.cos(angle)) - SEAT / 2,
              }]}
            />
          );
        })}
      </View>
      <View style={st.centerBox} accessibilityLiveRegion="polite">
        <Text style={s.muted}>Answering</Text>
        <Text style={st.bigName}>{spinning ? '' : picked.name}</Text>
      </View>
    </Screen>
  );
}

export function Question({ session, occasion, turnMode, question, error, busy, onSkip, onAnswer, onRetry, onEnd }) {
  const turns = turnMode === 'turns';
  const free = turnMode === 'free';
  const { players, current } = session;
  const player = players[current];
  const nextIndex = (current + 1) % players.length;
  const couple = players.length === 2 && !free;
  const skipsLeft = SKIPS_PER_GAME - session.skipsUsed;
  const progress = session.done / session.total;

  return (
    <Screen
      footer={
        <View style={st.actions}>
          <Btn title="Skip" sub={`${skipsLeft} left`} variant="soft" disabled={busy || skipsLeft <= 0} onPress={onSkip} />
          {error ? (
            <Btn title="Try again" variant="outline" onPress={onRetry} style={[st.grow, { width: 'auto' }]} />
          ) : (
            <Btn
              title={turns ? `Pass → ${players[nextIndex].name}` : 'Answered'}
              disabled={busy}
              onPress={onAnswer}
              style={st.grow}
            />
          )}
        </View>
      }
    >
      <Header onBack={onEnd} backLabel="End game" backTestID="end-game">
        <View style={st.bar}><View style={[st.barFill, { width: `${progress * 100}%` }]} /></View>
        <Text style={s.muted}>{`${Math.min(session.done + 1, session.total)}/${session.total}`}</Text>
      </Header>

      {turns && (
        <View>
          <Text style={s.muted}>{`Round ${session.round}`}</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={st.queue}>
            {players.map((p, i) => (
              <View key={p.id} style={[st.queueItem, i < current && { opacity: 0.4 }]}>
                <Avatar player={p} size={56} style={i === current && st.currentAvatar} />
                <Text style={st.qName} numberOfLines={1}>{p.name}</Text>
                {i === current ? <Text style={[st.qTag, st.qNow]}>now</Text>
                  : i === nextIndex ? <Text style={st.qTag}>next</Text> : null}
              </View>
            ))}
          </ScrollView>
        </View>
      )}

      {!turns && !free && (
        <View style={st.answering}>
          <Avatar player={player} />
          <View style={{ gap: 2 }}>
            <Text style={[s.muted, { fontSize: 13 }]}>Answering</Text>
            <Text style={st.answeringName}>{player.name}</Text>
          </View>
        </View>
      )}

      <View style={[st.card, { backgroundColor: GROUPS[occasion.group].card }]}>
        <View style={st.chips}>
          <Chip label={occasion.name} />
          {session.rating === 'pg13' && <Chip label="18+" adult />}
          <Chip label={session.topic.name} />
        </View>
        {turns && <Text style={st.hint}>{`Question for ${player.name}`}</Text>}
        <View style={st.questionBox} accessibilityLiveRegion="polite">
          {question == null && !error
            ? <ActivityIndicator color={C.ink} accessibilityLabel="Loading" />
            : <Text style={st.question}>{question ?? ''}</Text>}
        </View>
        <Text style={st.hint}>
          {couple ? `${players[1 - current].name}, you can ask a follow-up question` : 'Ask a follow-up question'}
        </Text>
      </View>
      {!!error && <Text style={st.error} accessibilityRole="alert">{error}</Text>}
    </Screen>
  );
}

export function Finish({ session, occasion, turnMode, onMore, onNewGame }) {
  const { players } = session;
  const perPlayer = turnMode !== 'free';
  return (
    <Screen
      footer={
        <View style={{ gap: 8 }}>
          <Btn title="10 more questions" onPress={onMore} />
          <Btn title="New game" variant="soft" style={{ width: '100%' }} onPress={onNewGame} />
        </View>
      }
    >
      <Text style={s.muted}>{`${occasion.name} · ${g.joinNames(players.map((p) => p.name))}`}</Text>
      <Text style={st.big} accessibilityRole="header">What a conversation!</Text>
      <View style={st.stats}>
        <View style={st.stat}>
          <Text style={st.statValue}>{session.done}</Text>
          <Text style={st.statLabel}>questions done</Text>
        </View>
        <View style={st.stat}>
          <Text style={st.statValue}>{session.skipsUsed}</Text>
          <Text style={st.statLabel}>skips</Text>
        </View>
      </View>
      {perPlayer && (
        <View style={st.stat}>
          <Text style={st.statValue}>{players.map((p) => session.answers[p.id] || 0).join(' / ')}</Text>
          <Text style={st.statLabel}>{`answers: ${players.map((p) => p.name).join(' / ')}`}</Text>
        </View>
      )}
    </Screen>
  );
}

const st = StyleSheet.create({
  actions: { flexDirection: 'row', gap: 12 },
  grow: { flex: 1 },
  headerCenter: { flex: 1, alignItems: 'center' },
  center: { textAlign: 'center' },
  centerBox: { alignItems: 'center' },
  circle: { width: '100%', maxWidth: 320, aspectRatio: 1, alignSelf: 'center', marginVertical: 12, borderRadius: 999, backgroundColor: C.lavender },
  bottle: { alignItems: 'center', justifyContent: 'center' },
  seat: { position: 'absolute', borderWidth: 3, borderColor: C.bg },
  bigName: { marginTop: 4, minHeight: 43, fontFamily: F[700], fontSize: 34, lineHeight: 43, color: C.ink },

  bar: { flex: 1, height: 6, borderRadius: 3, backgroundColor: C.track, overflow: 'hidden' },
  barFill: { height: '100%', borderRadius: 3, backgroundColor: C.ink },
  queue: { gap: 8, marginTop: 8, paddingVertical: 4 },
  queueItem: { alignItems: 'center', gap: 4, width: 72 },
  currentAvatar: { borderWidth: 3, borderColor: C.ink },
  qName: { maxWidth: 72, fontFamily: F[400], fontSize: 13, color: C.ink },
  qTag: { fontFamily: F[400], fontSize: 11, color: C.muted },
  qNow: { fontFamily: F[600], color: C.ink },
  answering: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  answeringName: { fontFamily: F[600], fontSize: 18, lineHeight: 23, color: C.ink },
  card: { flex: 1, gap: 16, minHeight: 360, padding: 24, borderRadius: 32 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  questionBox: { flex: 1, justifyContent: 'center' },
  question: { fontFamily: F[600], fontSize: 28, lineHeight: 35, color: C.ink },
  hint: { fontFamily: F[400], fontSize: 14, lineHeight: 18, color: C.hint },
  error: { fontFamily: F[400], fontSize: 14, color: C.error },

  big: { fontFamily: F[700], fontSize: 36, lineHeight: 42, color: C.ink, marginBottom: 8 },
  stats: { flexDirection: 'row', gap: 12 },
  stat: { flex: 1, gap: 8, padding: 16, borderRadius: 20, backgroundColor: C.white, borderWidth: 1, borderColor: C.border },
  statValue: { fontFamily: F[700], fontSize: 32, lineHeight: 38, color: C.ink },
  statLabel: { fontFamily: F[400], fontSize: 13, lineHeight: 16, color: C.muted },
});
