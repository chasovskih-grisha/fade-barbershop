import { Pressable, Text, ActivityIndicator, StyleSheet } from 'react-native';
import { tokens } from '@fade/design-tokens';

const COLOR = tokens.color;
const RADIUS = tokens.radius;

export type MobileButtonVariant = 'primary' | 'secondary' | 'ghost' | 'destructive';

const buttonStyles = StyleSheet.create({
  base: {
    minHeight: 44,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: RADIUS.input.value,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primary: {
    backgroundColor: COLOR.accent.solid.value,
    borderColor: COLOR.accent.solid.value,
  },
  secondary: {
    backgroundColor: COLOR.interactive.default.value,
    borderColor: COLOR.border.strong.value,
  },
  ghost: { backgroundColor: 'transparent', borderColor: COLOR.border.default.value },
  destructive: {
    backgroundColor: COLOR.semantic.danger.value,
    borderColor: COLOR.semantic.danger.value,
  },
  pressed: { opacity: 0.88 },
  disabled: { opacity: 0.5 },
  labelOnFill: { color: COLOR.accent.onSolid.value, fontWeight: '600' },
  labelOnSurface: { color: COLOR.text.primary.value, fontWeight: '600' },
});

const FILL = {
  primary: buttonStyles.primary,
  secondary: buttonStyles.secondary,
  ghost: buttonStyles.ghost,
  destructive: buttonStyles.destructive,
} as const;

const LABEL = {
  primary: buttonStyles.labelOnFill,
  secondary: buttonStyles.labelOnSurface,
  ghost: buttonStyles.labelOnSurface,
  destructive: buttonStyles.labelOnFill,
} as const;

export function MobileButton({
  title,
  onPress,
  disabled,
  loading,
  testID,
  variant = 'primary',
}: {
  title: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
  testID?: string;
  variant?: MobileButtonVariant;
}) {
  const off = Boolean(disabled || loading);
  const ink = variant === 'secondary' || variant === 'ghost';
  return (
    <Pressable
      testID={testID}
      disabled={off}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ disabled: off, busy: Boolean(loading) }}
      style={({ pressed }) => [
        buttonStyles.base,
        FILL[variant],
        pressed && !off && buttonStyles.pressed,
        off && buttonStyles.disabled,
      ]}
    >
      {loading ? (
        <ActivityIndicator
          testID="submit-spinner"
          color={ink ? COLOR.text.primary.value : COLOR.accent.onSolid.value}
        />
      ) : (
        <Text style={LABEL[variant]}>{title}</Text>
      )}
    </Pressable>
  );
}
