import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useTheme } from '../../hooks/useTheme';
import { CONVERSATION_SUGGESTIONS } from '../../utils/constants';

export default function ConversationSuggestions({
  onSelectSuggestion,
  onClose,
}) {
  const { colors } = useTheme();
  const topSuggestions = CONVERSATION_SUGGESTIONS.filter((s) => !s.fullWidth);
  const fullSuggestion = CONVERSATION_SUGGESTIONS.find((s) => s.fullWidth);

  const renderSuggestionBtn = (item, extraStyle) => (
    <Pressable
      key={item.id}
      onPress={() => onSelectSuggestion?.(item.text)}
      style={({ pressed }) => [
        styles.suggestionBtn,
        {
          backgroundColor: colors.primary,
          opacity: pressed ? 0.85 : 1,
        },
        extraStyle,
      ]}
    >
      <View style={[styles.emojiBox, { backgroundColor: item.iconBg }]}>
        <Text style={styles.emoji}>{item.emoji}</Text>
      </View>
      <Text style={styles.suggestionText}>{item.text}</Text>
      <Icon name="chevron-right" size={16} color="#FFFFFF" />
    </Pressable>
  );

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.cardBg,
          borderColor: colors.subtleBorder,
          shadowColor: colors.shadow,
        },
      ]}
    >
      <View style={styles.headerRow}>
        <View
          style={[styles.bubbleIconBox, { backgroundColor: colors.lavenderBg }]}
        >
          <Icon name="chat" size={18} color="#94A3B8" />
        </View>

        <View style={styles.headerText}>
          <Text style={[styles.title, { color: colors.primaryText }]}>
            Start a conversation ✨
          </Text>
          <Text style={[styles.subtitle, { color: colors.secondaryText }]}>
            Tap any suggestion to use it
          </Text>
        </View>

        <Pressable
          onPress={onClose}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel="Hide suggestions"
        >
          <Icon name="close" size={18} color={colors.secondaryText} />
        </Pressable>
      </View>

      <View style={styles.grid}>
        <View style={styles.gridRow}>
          {topSuggestions.slice(0, 2).map((item) =>
            renderSuggestionBtn(item, styles.halfBtn)
          )}
        </View>
        <View style={styles.gridRow}>
          {topSuggestions.slice(2, 4).map((item) =>
            renderSuggestionBtn(item, styles.halfBtn)
          )}
        </View>
        {fullSuggestion ? renderSuggestionBtn(fullSuggestion, styles.fullBtn) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    marginHorizontal: 14,
    marginTop: 10,
    marginBottom: 8,
    borderRadius: 18,
    borderWidth: 1,
    padding: 14,
    elevation: 3,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 12,
  },
  bubbleIconBox: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerText: {
    flex: 1,
  },
  title: {
    fontSize: 14.5,
    fontWeight: '700',
  },
  subtitle: {
    fontSize: 11.5,
    marginTop: 1,
  },
  grid: {
    gap: 9,
  },
  gridRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: 8,
  },
  suggestionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 10,
    gap: 7,
  },
  halfBtn: {
    flex: 1,
    minHeight: 58,
  },
  fullBtn: {
    width: '100%',
    minHeight: 50,
    borderRadius: 22,
    paddingHorizontal: 12,
  },
  emojiBox: {
    width: 28,
    height: 28,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emoji: {
    fontSize: 14,
  },
  suggestionText: {
    flex: 1,
    flexShrink: 1,
    color: '#FFFFFF',
    fontSize: 11.5,
    fontWeight: '700',
    lineHeight: 15.5,
  },
});
