import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../../hooks/useTheme';

export default function TypingIndicator({ username }) {
  const { colors } = useTheme();
  if (!username) return null;

  return (
    <View style={styles.wrap}>
      <View
        style={[
          styles.pill,
          {
            backgroundColor: colors.receivedBubbleBg,
            borderColor: colors.subtleBorder,
          },
        ]}
      >
        <Text style={[styles.text, { color: colors.secondaryText }]}>
          @{username} is typing...
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    paddingHorizontal: 14,
    paddingVertical: 4,
    alignItems: 'flex-start',
  },
  pill: {
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  text: {
    fontSize: 12,
    fontStyle: 'italic',
  },
});
