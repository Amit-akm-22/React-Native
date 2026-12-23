import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useTheme } from '../../hooks/useTheme';

export default function EmptyState({
  icon,
  title = 'No more chats',
  subtitle,
  actionLabel,
  onAction,
}) {
  const { colors } = useTheme();

  return (
    <View style={styles.container}>
      {icon ? (
        <Icon
          name={icon}
          size={36}
          color={colors.secondaryText}
          style={styles.icon}
        />
      ) : null}
      <Text style={[styles.title, { color: colors.secondaryText }]}>
        {title}
      </Text>
      {subtitle ? (
        <Text style={[styles.subtitle, { color: colors.secondaryText }]}>
          {subtitle}
        </Text>
      ) : null}
      {actionLabel && onAction ? (
        <Pressable
          onPress={onAction}
          style={[styles.btn, { backgroundColor: colors.pillBlueBg }]}
        >
          <Text style={[styles.btnText, { color: colors.primary }]}>
            {actionLabel}
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: 44,
    paddingHorizontal: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: {
    marginBottom: 10,
    opacity: 0.7,
  },
  title: {
    fontSize: 14,
    fontWeight: '500',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 12.5,
    marginTop: 4,
    textAlign: 'center',
  },
  btn: {
    marginTop: 14,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 999,
  },
  btnText: {
    fontSize: 13,
    fontWeight: '700',
  },
});
