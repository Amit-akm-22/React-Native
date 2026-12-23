import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
} from 'react-native';
import { useTheme } from '../../hooks/useTheme';

export default function AppButton({
  title,
  onPress,
  variant = 'primary',
  disabled = false,
  loading = false,
  style,
  textStyle,
}) {
  const { colors } = useTheme();
  const isSecondary = variant === 'secondary';
  const isOutline = variant === 'outline';

  const bg = disabled
    ? colors.disabledSendBg
    : isSecondary
    ? colors.deleteBtnBg
    : isOutline
    ? 'transparent'
    : colors.primary;

  const fg = disabled
    ? colors.secondaryText
    : isSecondary
    ? colors.primaryText
    : isOutline
    ? colors.primary
    : '#FFFFFF';

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [
        styles.btn,
        {
          backgroundColor: bg,
          borderColor: isOutline ? colors.pillBlueBorder : 'transparent',
          borderWidth: isOutline ? 1 : 0,
          opacity: pressed ? 0.86 : 1,
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={fg} />
      ) : (
        <Text style={[styles.text, { color: fg }, textStyle]}>{title}</Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: {
    minHeight: 46,
    borderRadius: 12,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    fontSize: 15,
    fontWeight: '700',
  },
});
