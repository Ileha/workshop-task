// Setup wizard: S1 Who's playing, S2 Occasion, S3 Questions & turns, S4 Ready.
import { Pressable, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import Slider from '@react-native-community/slider';
import { TOPICS, GROUPS, OCCASIONS, RELATIONSHIPS, TURN_MODES, MIN_PLAYERS, MAX_PLAYERS } from '../data';
import * as g from '../game';
import { C, F } from '../theme';
import { Avatar, Btn, Header, Options, Rows, Screen, Steps, TextBtn, s } from '../ui';

export function S1({ settings, update, go }) {
  const count = settings.playerCount;
  const setCount = (n) => {
    const playerCount = Math.min(MAX_PLAYERS, Math.max(MIN_PLAYERS, n));
    const relationship = g.fixRelationship(settings.relationship, playerCount);
    update({ playerCount, relationship, occasion: g.fixOccasion(settings.occasion, relationship) });
  };
  return (
    <Screen footer={<Btn title="Next" onPress={() => go('s2')} />}>
      <Header><Steps step={1} /></Header>
      <Text style={s.h1} accessibilityRole="header">How many players?</Text>
      <View style={st.stepper}>
        <Pressable
          testID="minus"
          accessibilityRole="button"
          accessibilityLabel="Fewer players"
          disabled={count <= MIN_PLAYERS}
          onPress={() => setCount(count - 1)}
          style={[st.round, { backgroundColor: C.lavender }, count <= MIN_PLAYERS && s.disabled]}
        >
          <Text style={st.roundText}>−</Text>
        </Pressable>
        <View style={st.countBox} accessibilityLiveRegion="polite">
          <Text style={st.count}>{count}</Text>
          <Text style={st.countLabel}>players</Text>
        </View>
        <Pressable
          testID="plus"
          accessibilityRole="button"
          accessibilityLabel="More players"
          disabled={count >= MAX_PLAYERS}
          onPress={() => setCount(count + 1)}
          style={[st.round, { backgroundColor: C.ink }, count >= MAX_PLAYERS && s.disabled]}
        >
          <Text style={[st.roundText, { color: C.bg }]}>+</Text>
        </Pressable>
      </View>
      <Text style={s.h2} accessibilityRole="header">How do you know each other?</Text>
      <Rows
        kind="radio"
        items={g.relationshipsFor(count)}
        selected={settings.relationship}
        onPick={(id) => update({ relationship: id, occasion: g.fixOccasion(settings.occasion, id) })}
      />
    </Screen>
  );
}

export function S2({ settings, update, go }) {
  return (
    <Screen footer={<Btn title="Next" onPress={() => go('s3')} />}>
      <Header onBack={() => go('s1')}><Steps step={2} /></Header>
      <Text style={s.h1} accessibilityRole="header">What's the occasion?</Text>
      <Text style={s.muted}>Questions to match the mood.</Text>
      <Options
        items={g.occasionsFor(settings.relationship)}
        selected={settings.occasion}
        onPick={(id) => update({ occasion: id })}
        dotFor={(o) => GROUPS[o.group].dot}
      />
      <Text style={s.h2} accessibilityRole="header">Question type</Text>
      <Options items={TOPICS} selected={settings.topic} onPick={(id) => update({ topic: id })} dotFor={(t) => t.dot} />
    </Screen>
  );
}

export function S3({ settings, update, go }) {
  const setName = (i, value) => {
    const names = [...settings.names];
    names[i] = value;
    update({ names });
  };
  return (
    <Screen footer={<Btn title="Done" onPress={() => go('s4')} />}>
      <Header onBack={() => go('s2')}><Steps step={3} /></Header>
      <View style={st.countTitle}>
        <Text style={st.countTitleText} accessibilityRole="header">How many questions?</Text>
        <Text style={st.countValue}>{settings.questionCount}</Text>
      </View>
      <Slider
        style={st.slider}
        accessibilityLabel="How many questions?"
        minimumValue={5}
        maximumValue={100}
        step={5}
        value={settings.questionCount}
        onValueChange={(v) => update({ questionCount: Math.round(v) })}
        minimumTrackTintColor={C.ink}
        maximumTrackTintColor={C.track}
        thumbTintColor={C.ink}
      />
      <View style={st.scale} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        {[5, 25, 50, 75, 100].map((n) => <Text key={n} style={st.scaleText}>{n}</Text>)}
      </View>
      <Text style={s.h2} accessibilityRole="header">Who answers?</Text>
      <Rows kind="fill" items={TURN_MODES} selected={settings.turnMode} onPick={(id) => update({ turnMode: id })} />
      <View style={st.switchRow}>
        <Text style={st.switchLabel}>Add player names</Text>
        <Switch
          accessibilityLabel="Add player names"
          value={settings.namesEnabled}
          onValueChange={(v) => update({ namesEnabled: v })}
          trackColor={{ false: C.track, true: C.ink }}
          thumbColor={C.white}
          activeThumbColor={C.white}
          ios_backgroundColor={C.track}
        />
      </View>
      {settings.namesEnabled && (
        <View style={st.names}>
          {Array.from({ length: settings.playerCount }, (_, i) => (
            <View key={i} style={st.field}>
              <Text style={st.fieldLabel}>Player {i + 1}</Text>
              <TextInput
                testID={`name-${i + 1}`}
                accessibilityLabel={`Player ${i + 1} name`}
                style={st.input}
                maxLength={20}
                autoComplete="off"
                autoCorrect={false}
                returnKeyType={i + 1 < settings.playerCount ? 'next' : 'done'}
                value={settings.names[i] || ''}
                onChangeText={(v) => setName(i, v)}
              />
            </View>
          ))}
        </View>
      )}
    </Screen>
  );
}

export function S4({ settings, go, onStart }) {
  const occ = OCCASIONS.find((o) => o.id === settings.occasion);
  const rel = RELATIONSHIPS.find((r) => r.id === settings.relationship);
  const mode = TURN_MODES.find((m) => m.id === settings.turnMode);
  const players = g.playerList(settings.playerCount, settings.namesEnabled, settings.names);
  const rows = [
    ['Players', `${settings.playerCount} players, ${rel.name.toLowerCase()}`, 's1'],
    ['Occasion', occ.name + (occ.adult ? ' · 18+' : ''), 's2'],
    ['Questions', `${settings.questionCount} questions`, 's3'],
    ['Turns', mode.name, 's3'],
  ];
  return (
    <Screen footer={<Btn title="Start game" onPress={onStart} />}>
      <Header onBack={() => go('s3')} />
      <View style={[st.hero, { backgroundColor: GROUPS[occ.group].card }]}>
        <Text style={st.heroLabel}>Your game</Text>
        <Text style={st.heroTitle}>{occ.name}</Text>
        <View style={st.heroPlayers}>
          <View style={st.avatars}>
            {players.slice(0, 5).map((p) => <Avatar key={p.id} player={p} />)}
          </View>
          <Text style={st.heroLine}>{`${g.joinNames(players.map((p) => p.name))} · ${rel.short}`}</Text>
        </View>
      </View>
      <View style={st.summary}>
        {rows.map(([label, value, screen], i) => (
          <View key={label} style={[st.summaryRow, i < rows.length - 1 && st.summaryDivider]}>
            <View style={{ flex: 1 }}>
              <Text style={st.dt}>{label}</Text>
              <Text style={st.dd}>{value}</Text>
            </View>
            <TextBtn title="Edit" testID={`edit-${label.toLowerCase()}`} onPress={() => go(screen)} />
          </View>
        ))}
      </View>
    </Screen>
  );
}

const st = StyleSheet.create({
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 12, height: 80, padding: 4, paddingHorizontal: 12, backgroundColor: C.white, borderWidth: 1, borderColor: C.border, borderRadius: 24 },
  round: { width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center' },
  roundText: { fontFamily: F[400], fontSize: 26, lineHeight: 30, color: C.ink },
  countBox: { flex: 1, alignItems: 'center' },
  count: { fontFamily: F[700], fontSize: 44, lineHeight: 48, color: C.ink },
  countLabel: { fontFamily: F[400], fontSize: 13, color: C.muted },

  countTitle: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  countTitleText: { flex: 1, fontFamily: F[700], fontSize: 26, lineHeight: 33, color: C.ink },
  countValue: { fontFamily: F[700], fontSize: 32, lineHeight: 40, color: C.ink },
  slider: { width: '100%', height: 44 },
  scale: { flexDirection: 'row', justifyContent: 'space-between', marginTop: -8, paddingHorizontal: 4 },
  scaleText: { fontFamily: F[400], fontSize: 12, color: C.muted },
  switchRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 44 },
  switchLabel: { fontFamily: F[500], fontSize: 16, color: C.ink },
  names: { flexDirection: 'row', flexWrap: 'wrap', rowGap: 12, columnGap: 8 },
  field: { width: '48%', flexGrow: 1, gap: 6 },
  fieldLabel: { fontFamily: F[400], fontSize: 12, color: C.muted },
  input: { height: 44, paddingHorizontal: 14, borderWidth: 1, borderColor: C.track, borderRadius: 14, backgroundColor: C.white, color: C.ink, fontFamily: F[400], fontSize: 15 },

  hero: { gap: 8, padding: 24, borderRadius: 32 },
  heroLabel: { fontFamily: F[500], fontSize: 14, color: C.hint },
  heroTitle: { fontFamily: F[700], fontSize: 30, lineHeight: 35, color: C.ink },
  heroPlayers: { flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
  avatars: { flexDirection: 'row', gap: 8 },
  heroLine: { flexShrink: 1, fontFamily: F[400], fontSize: 15, color: C.ink },
  summary: { backgroundColor: C.white, borderWidth: 1, borderColor: C.border, borderRadius: 24 },
  summaryRow: { flexDirection: 'row', alignItems: 'center', padding: 16 },
  summaryDivider: { borderBottomWidth: 1, borderBottomColor: C.divider },
  dt: { fontFamily: F[400], fontSize: 13, color: C.muted },
  dd: { marginTop: 4, fontFamily: F[500], fontSize: 16, color: C.ink },
});
