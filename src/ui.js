// Shared building blocks for all screens.
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SvgXml } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { C, F } from './theme';
import { ICONS } from './icons';

export function Icon({ name, size = 20, width, height, color }) {
  let xml = ICONS[name];
  if (color) xml = xml.replaceAll('#2B2740', color);
  return <SvgXml xml={xml} width={width ?? size} height={height ?? size} />;
}

// Scrollable content with the main buttons pinned to the bottom (as in the design).
export function Screen({ children, footer, scrollRef }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[s.screen, { paddingTop: insets.top + 16 }]}>
      <ScrollView
        ref={scrollRef}
        style={s.scroll}
        contentContainerStyle={s.content}
        keyboardShouldPersistTaps="handled"
      >
        {children}
      </ScrollView>
      <View style={[s.footer, { paddingBottom: insets.bottom + 16 }]}>{footer}</View>
    </View>
  );
}

export function Header({ children, onBack, backLabel = 'Back', backTestID }) {
  return (
    <View style={s.header}>
      {onBack && (
        <Pressable
          onPress={onBack}
          style={s.iconBtn}
          accessibilityRole="button"
          accessibilityLabel={backLabel}
          testID={backTestID}
          hitSlop={4}
        >
          <Icon name="icon-back" />
        </Pressable>
      )}
      {children}
    </View>
  );
}

export function Steps({ step }) {
  return (
    <>
      <View style={s.steps} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        {[1, 2, 3].map((i) => <View key={i} style={[s.stepBar, i <= step && s.stepOn]} />)}
      </View>
      <Text style={s.muted}>{step} of 3</Text>
    </>
  );
}

export function Btn({ title, sub, onPress, variant = 'primary', disabled, style, testID }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
      testID={testID}
      style={({ pressed }) => [s.btn, s[variant], style, disabled && s.disabled, pressed && s.pressed]}
    >
      <Text style={[s.btnText, variant === 'primary' && { color: C.bg }, variant === 'soft' && { fontSize: 15 }]}>
        {title}
      </Text>
      {sub != null && <Text style={s.btnSub}>{sub}</Text>}
    </Pressable>
  );
}

export function TextBtn({ title, onPress, testID }) {
  return (
    <Pressable onPress={onPress} style={s.textBtn} accessibilityRole="button" testID={testID} hitSlop={6}>
      <Text style={s.textBtnText}>{title}</Text>
    </Pressable>
  );
}

export function Avatar({ player, size = 44, style }) {
  return (
    <View
      style={[s.avatar, { width: size, height: size, borderRadius: size / 2, backgroundColor: player.color }, style]}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Text style={{ fontFamily: size > 44 ? F[700] : F[600], fontSize: size > 44 ? 20 : 16, color: C.ink }}>
        {player.initial}
      </Text>
    </View>
  );
}

export function Chip({ label, bg = C.white, adult }) {
  return (
    <View style={[adult ? s.badge : s.chip, { backgroundColor: adult ? C.peach : bg }]}>
      <Text style={adult ? s.badgeText : s.chipText}>{label}</Text>
    </View>
  );
}

// A radio-style button used by every choice list.
function Choice({ selected, onPress, style, selectedStyle, children, label }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityState={{ checked: selected }}
      accessibilityLabel={label}
      style={({ pressed }) => [style, selected && selectedStyle, pressed && s.pressed]}
    >
      {children}
    </Pressable>
  );
}

// Relationship (radio circle) and turn-mode (ink fill) rows.
export function Rows({ items, selected, onPick, kind }) {
  return (
    <View style={s.rows} accessibilityRole="radiogroup">
      {items.map((item) => {
        const on = item.id === selected;
        const inverted = on && kind === 'fill';
        return (
          <Choice
            key={item.id}
            label={item.name}
            selected={on}
            onPress={() => onPick(item.id)}
            style={s.row}
            selectedStyle={kind === 'fill' ? s.rowFill : s.rowOn}
          >
            <View style={[s.rowIcon, item.bg && { width: 40, borderRadius: 20, backgroundColor: item.bg }]}>
              <Icon name={item.icon} size={item.bg ? 20 : 22} color={inverted ? C.bg : undefined} />
            </View>
            <View style={s.rowText}>
              <Text style={[s.rowTitle, inverted && { color: C.bg }]}>{item.name}</Text>
              <Text style={[s.rowDesc, inverted && { color: C.bg, opacity: 0.75 }]}>{item.desc}</Text>
            </View>
            {kind === 'radio' && <View style={[s.radio, on && s.radioOn]} />}
          </Choice>
        );
      })}
    </View>
  );
}

// Two-column chips for occasions and question types.
export function Options({ items, selected, onPick, dotFor }) {
  const pairs = [];
  for (let i = 0; i < items.length; i += 2) pairs.push(items.slice(i, i + 2));
  return (
    <View style={s.rows} accessibilityRole="radiogroup">
      {pairs.map((pair) => (
        <View key={pair[0].name} style={s.optionPair}>
          {pair.map((item) => {
            const on = item.id === selected;
            return (
              <Choice
                key={item.name}
                label={item.name}
                selected={on}
                onPress={() => onPick(item.id)}
                style={s.option}
                selectedStyle={s.optionOn}
              >
                <View style={[s.dot, { backgroundColor: dotFor(item) }]} />
                <Text style={[s.optionText, on && { color: C.bg }]}>{item.name}</Text>
                {item.adult && <Chip label="18+" adult />}
              </Choice>
            );
          })}
          {pair.length === 1 && <View style={s.optionSpacer} />}
        </View>
      ))}
    </View>
  );
}

export const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: C.bg },
  scroll: { flex: 1 },
  content: { flexGrow: 1, gap: 12, paddingHorizontal: 20, paddingBottom: 16, width: '100%', maxWidth: 430, alignSelf: 'center' },
  footer: { paddingHorizontal: 20, paddingTop: 8, width: '100%', maxWidth: 430, alignSelf: 'center' },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 44 },
  iconBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: C.lavender, alignItems: 'center', justifyContent: 'center' },
  steps: { flex: 1, flexDirection: 'row', gap: 6 },
  stepBar: { flex: 1, maxWidth: 70, height: 6, borderRadius: 3, backgroundColor: C.track },
  stepOn: { backgroundColor: C.ink },
  h1: { fontFamily: F[700], fontSize: 28, lineHeight: 35, color: C.ink },
  h2: { fontFamily: F[700], fontSize: 22, lineHeight: 28, color: C.ink, marginTop: 8 },
  muted: { fontFamily: F[400], fontSize: 14, lineHeight: 18, color: C.muted },

  btn: { height: 56, paddingHorizontal: 16, borderRadius: 28, alignItems: 'center', justifyContent: 'center' },
  primary: { backgroundColor: C.ink },
  soft: { width: 116, backgroundColor: C.lavender },
  outline: { width: 134, borderWidth: 2, borderColor: C.ink },
  btnText: { fontFamily: F[600], fontSize: 16, lineHeight: 20, color: C.ink },
  btnSub: { fontFamily: F[400], fontSize: 12, lineHeight: 16, color: C.muted },
  disabled: { opacity: 0.45 },
  pressed: { opacity: 0.8 },
  textBtn: { height: 32, paddingHorizontal: 8, borderRadius: 12, justifyContent: 'center' },
  textBtnText: { fontFamily: F[500], fontSize: 14, color: C.ink },

  avatar: { alignItems: 'center', justifyContent: 'center' },
  chip: { paddingVertical: 7, paddingHorizontal: 14, borderRadius: 16 },
  chipText: { fontFamily: F[500], fontSize: 13, lineHeight: 17, color: C.ink },
  badge: { paddingVertical: 3, paddingHorizontal: 6, borderRadius: 6 },
  badgeText: { fontFamily: F[600], fontSize: 11, lineHeight: 14, color: C.ink },

  rows: { gap: 8 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 64, padding: 12, backgroundColor: C.white, borderWidth: 2, borderColor: C.border, borderRadius: 20 },
  rowOn: { borderColor: C.ink },
  rowFill: { backgroundColor: C.ink, borderColor: C.ink },
  rowIcon: { width: 22, height: 40, alignItems: 'center', justifyContent: 'center' },
  rowText: { flex: 1, gap: 2 },
  rowTitle: { fontFamily: F[600], fontSize: 16, lineHeight: 20, color: C.ink },
  rowDesc: { fontFamily: F[400], fontSize: 13, lineHeight: 17, color: C.muted },
  radio: { width: 20, height: 20, borderRadius: 10, borderWidth: 2, borderColor: C.radio },
  radioOn: { borderWidth: 6, borderColor: C.ink },

  optionPair: { flexDirection: 'row', gap: 8 },
  optionSpacer: { flex: 1 },
  option: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 52, paddingVertical: 8, paddingHorizontal: 12, backgroundColor: C.white, borderWidth: 1, borderColor: C.border, borderRadius: 16 },
  optionOn: { backgroundColor: C.ink, borderColor: C.ink },
  optionText: { flex: 1, fontFamily: F[500], fontSize: 14, lineHeight: 18, color: C.ink },
  dot: { width: 10, height: 10, borderRadius: 5 },
});
