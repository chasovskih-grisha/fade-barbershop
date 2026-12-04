import { StyleSheet } from 'react-native';
import { tokens } from '@fade/design-tokens';

const COLOR = tokens.color;
const RADIUS = tokens.radius;
const SIZE = tokens.typography.fontSize;

export const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLOR.surface.base.value },
  content: { gap: 18, padding: 20, paddingBottom: 44 },
  brand: {
    color: COLOR.text.muted.value,
    fontSize: SIZE.caption.value,
    fontWeight: '700',
    letterSpacing: 2.4,
  },
  hero: {
    color: COLOR.text.primary.value,
    fontSize: 38,
    lineHeight: 42,
    fontWeight: '700',
    letterSpacing: -0.8,
    marginTop: 6,
  },
  heroSub: { color: COLOR.text.secondary.value, fontSize: SIZE.bodyLg.value, lineHeight: 26, maxWidth: 320 },
  card: {
    backgroundColor: COLOR.surface.raised.value,
    borderRadius: RADIUS.card.value,
    padding: 18,
    gap: 6,
    borderWidth: 1,
    borderColor: COLOR.border.hairline.value,
  },
  cardLabel: { color: COLOR.text.muted.value, fontSize: SIZE.caption.value, letterSpacing: 1 },
  cardTitle: { color: COLOR.text.primary.value, fontSize: SIZE.bodyLg.value, fontWeight: '600' },
  cardMuted: { color: COLOR.text.muted.value, fontSize: SIZE.body.value },
  blogCover: { width: '100%', aspectRatio: 16 / 9, borderRadius: RADIUS.card.value },
  cta: {
    backgroundColor: COLOR.accent.solid.value,
    borderRadius: RADIUS.input.value,
    minHeight: 48,
    paddingHorizontal: 18,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ctaDisabled: { opacity: 0.5 },
  ctaLabel: { color: COLOR.accent.onSolid.value, fontSize: SIZE.body.value, fontWeight: '700' },
  sectionTitle: {
    color: COLOR.text.primary.value,
    fontSize: SIZE.h4.value,
    fontWeight: '700',
    marginTop: 8,
    letterSpacing: -0.2,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLOR.surface.raised.value,
    borderRadius: RADIUS.card.value,
    padding: 16,
    borderWidth: 1,
    borderColor: COLOR.border.hairline.value,
  },
  cityTitle: { color: COLOR.text.secondary.value, fontSize: SIZE.bodyLg.value, fontWeight: '700' },
  rowBody: { gap: 2, flex: 1, paddingRight: 12 },
  rowTitle: { color: COLOR.text.primary.value, fontSize: SIZE.bodyLg.value, fontWeight: '600' },
  rowPrice: { color: COLOR.text.primary.value, fontSize: SIZE.bodyLg.value, fontWeight: '500' },
  navAnchor: { marginTop: 8, gap: 12 },
  offlineBanner: {
    backgroundColor: COLOR.surface.sunken.value,
    borderRadius: RADIUS.card.value,
    padding: 14,
    borderWidth: 1,
    borderColor: COLOR.border.default.value,
    gap: 10,
  },
  offlineText: { color: COLOR.text.secondary.value, fontSize: SIZE.body.value, lineHeight: 22 },
  back: { marginBottom: 16 },
  step: { gap: 12, marginTop: 24 },
  center: { flexGrow: 1, justifyContent: 'center', alignItems: 'center' },
  errorText: {
    color: COLOR.semantic.danger.value,
    fontSize: SIZE.body.value,
  },
  navCta: {
    backgroundColor: COLOR.surface.raised.value,
    borderWidth: 1,
    borderColor: COLOR.border.default.value,
  },
  navBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    marginBottom: 8,
  },
  navItem: { color: COLOR.text.muted.value, fontSize: SIZE.caption.value, fontWeight: '600' },
  navItemActive: { color: COLOR.text.primary.value, fontSize: SIZE.caption.value, fontWeight: '700' },
  loginInput: {
    backgroundColor: COLOR.surface.sunken.value,
    color: COLOR.text.primary.value,
    paddingHorizontal: 14,
    paddingVertical: 14,
    borderRadius: RADIUS.input.value,
    marginVertical: 10,
    borderWidth: 1,
    borderColor: COLOR.border.default.value,
    fontSize: SIZE.bodyLg.value,
  },
});

export const SPINNER_COLOR = COLOR.accent.onSolid.value;
