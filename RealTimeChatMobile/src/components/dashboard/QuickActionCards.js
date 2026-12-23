import React from 'react';
import { Dimensions, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useTheme } from '../../hooks/useTheme';

const SCREEN_WIDTH = Dimensions.get('window').width;
const CARD_WIDTH = Math.max(60, Math.floor((SCREEN_WIDTH - 28 - 24) / 5));

export default function QuickActionCards({
  unreadCount = 0,
  yourChatsCount = 0,
  referralCount = 0,
  onPressUnread,
  onPressYourChats,
  onPressReferrals,
  onPressJoinChat,
  onPressSupport,
}) {
  const { colors } = useTheme();

  const cards = [
    {
      key: 'unread',
      icon: 'message-outline',
      iconBg: colors.unreadBadge,
      badge: unreadCount > 0 ? unreadCount : null,
      count: unreadCount,
      showArrow: true,
      title: 'Unread',
      titleColor: colors.unreadBadge,
      subtitle: 'Messages',
      onPress: onPressUnread,
    },
    {
      key: 'chats',
      icon: 'account-multiple-outline',
      iconBg: colors.successGreen,
      badge: null,
      count: yourChatsCount,
      showArrow: true,
      title: 'Your',
      titleColor: colors.primaryText,
      subtitle: 'Chats',
      onPress: onPressYourChats,
    },
    {
      key: 'referrals',
      icon: 'account-plus-outline',
      iconBg: colors.orange,
      badge: null,
      count: referralCount,
      showArrow: false,
      title: 'Referrals',
      titleColor: colors.primaryText,
      subtitle: 'You Can Chat',
      onPress: onPressReferrals,
    },
    {
      key: 'join',
      icon: 'emoticon-happy-outline',
      iconBg: colors.purple,
      badge: null,
      count: null,
      showArrow: false,
      title: 'Join chat &',
      titleColor: colors.primaryText,
      subtitle: 'earn more together!',
      onPress: onPressJoinChat,
    },
    {
      key: 'support',
      icon: 'headset',
      iconBg: colors.deepPurple,
      badge: null,
      count: null,
      showArrow: false,
      title: 'Chat With Us',
      titleColor: colors.primaryText,
      subtitle: 'Need help?',
      onPress: onPressSupport,
    },
  ];

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.scrollRow}
      style={styles.scrollWrap}
    >
      {cards.map((item) => (
        <Pressable
          key={item.key}
          onPress={item.onPress}
          style={({ pressed }) => [
            styles.card,
            {
              width: CARD_WIDTH,
              backgroundColor: colors.cardBg,
              borderColor: colors.subtleBorder,
              shadowColor: colors.shadow,
              opacity: pressed ? 0.85 : 1,
            },
          ]}
        >
          <View style={styles.topRow}>
            <View style={[styles.iconCircle, { backgroundColor: item.iconBg }]}>
              <Icon name={item.icon} size={15} color="#FFFFFF" />
              {item.badge !== null ? (
                <View
                  style={[
                    styles.miniBadge,
                    {
                      backgroundColor: colors.unreadBadge,
                      borderColor: colors.cardBg,
                    },
                  ]}
                >
                  <Text style={styles.miniBadgeText}>{item.badge}</Text>
                </View>
              ) : null}
            </View>

            {item.count !== null ? (
              <View style={styles.countWrap}>
                <Text style={[styles.countText, { color: colors.primaryText }]}>
                  {item.count}
                </Text>
                {item.showArrow ? (
                  <Icon
                    name="chevron-right"
                    size={13}
                    color={colors.secondaryText}
                  />
                ) : null}
              </View>
            ) : null}
          </View>

          <Text
            numberOfLines={1}
            style={[styles.cardTitle, { color: item.titleColor }]}
          >
            {item.title}
          </Text>
          <Text
            numberOfLines={2}
            style={[styles.cardSubtitle, { color: colors.secondaryText }]}
          >
            {item.subtitle}
          </Text>
        </Pressable>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollWrap: {
    marginBottom: 12,
  },
  scrollRow: {
    gap: 6,
    paddingVertical: 2,
  },
  card: {
    borderRadius: 13,
    borderWidth: 1,
    padding: 6,
    minHeight: 84,
    justifyContent: 'space-between',
    elevation: 2,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 5,
  },
  iconCircle: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  miniBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    minWidth: 13,
    height: 13,
    borderRadius: 6.5,
    paddingHorizontal: 3,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  miniBadgeText: {
    color: '#FFFFFF',
    fontSize: 7.5,
    fontWeight: '800',
  },
  countWrap: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  countText: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  cardTitle: {
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
  cardSubtitle: {
    fontSize: 8.5,
    lineHeight: 11,
  },
});
