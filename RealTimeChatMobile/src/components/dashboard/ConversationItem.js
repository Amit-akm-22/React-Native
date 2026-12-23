import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useTheme } from '../../hooks/useTheme';
import { formatConversationDate } from '../../utils/formatDate';
import Avatar from '../common/Avatar';

function ConversationItem({ item, isOnline, onPress, onLongPress }) {
  const { colors } = useTheme();
  const other = item.otherParticipant;
  const displayName =
    item.type === 'room' ? item.name : other?.fullName || item.name || 'User';
  const username = other?.username || 'community';
  const hasUnread = (item.unreadCount || 0) > 0;
  const isNewRequest = item.requestStatus === 'pending';
  const previewText = item.lastMessage?.text || 'No messages yet';
  const dateLabel = formatConversationDate(
    item.lastMessage?.createdAt || item.updatedAt
  );
  const badge = other?.badge;
  const level = other?.level;

  return (
    <Pressable
      onPress={() => onPress?.(item)}
      onLongPress={() => onLongPress?.(item)}
      style={({ pressed }) => [
        styles.row,
        {
          borderBottomColor: colors.subtleBorder,
          backgroundColor: pressed ? colors.lightBlueBg : 'transparent',
        },
      ]}
    >
      <View style={styles.leftCol}>
        <View style={styles.unreadDotSlot}>
          {hasUnread ? (
            <View
              style={[styles.unreadDot, { backgroundColor: colors.primary }]}
            />
          ) : null}
        </View>
        <Avatar
          uri={other?.avatar}
          size={46}
          showOnlineStatus
          isOnline={isOnline}
        />
      </View>

      <View style={styles.middleCol}>
        <View style={styles.nameLine}>
          <Text
            numberOfLines={1}
            style={[styles.name, { color: colors.primaryText }]}
          >
            {displayName}
          </Text>

          {badge ? (
            <View
              style={[
                styles.levelPill,
                {
                  backgroundColor: colors.goldBg,
                  borderColor: colors.goldBorder,
                },
              ]}
            >
              <View
                style={[styles.levelNumCircle, { borderColor: colors.rewardGold }]}
              >
                <Text style={[styles.levelNumText, { color: colors.primaryText }]}>
                  {level || 1}
                </Text>
              </View>
              <View
                style={[styles.goldCoinDot, { backgroundColor: colors.rewardGold }]}
              />
              <Text style={[styles.badgeText, { color: colors.primaryText }]}>
                {badge}
              </Text>
            </View>
          ) : null}
        </View>

        <Text
          numberOfLines={1}
          style={[styles.handle, { color: colors.secondaryText }]}
        >
          @{username}
        </Text>

        <Text
          numberOfLines={1}
          style={[
            styles.preview,
            {
              color: hasUnread ? colors.primaryText : colors.bodyText,
              fontWeight: hasUnread ? '600' : '400',
            },
          ]}
        >
          {previewText}
        </Text>
      </View>

      <View style={styles.rightCol}>
        <Text style={[styles.dateText, { color: colors.secondaryText }]}>
          {dateLabel}
        </Text>

        {isNewRequest ? (
          <View
            style={[
              styles.requestBadge,
              { backgroundColor: colors.badgeGreenBg },
            ]}
          >
            <Text
              style={[styles.requestBadgeText, { color: colors.badgeGreenText }]}
            >
              New Request
            </Text>
          </View>
        ) : item.isFavourite ? (
          <Icon name="star" size={16} color={colors.rewardGold} />
        ) : hasUnread ? (
          <View
            style={[styles.unreadCountPill, { backgroundColor: colors.primary }]}
          >
            <Text style={styles.unreadCountText}>{item.unreadCount}</Text>
          </View>
        ) : null}
      </View>
    </Pressable>
  );
}

export default React.memo(ConversationItem);

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 13,
    paddingRight: 14,
    paddingLeft: 4,
    borderBottomWidth: 1,
  },
  leftCol: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 10,
  },
  unreadDotSlot: {
    width: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  middleCol: {
    flex: 1,
    paddingRight: 8,
  },
  nameLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  name: {
    fontSize: 15,
    fontWeight: '700',
    flexShrink: 1,
  },
  levelPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 6,
    paddingVertical: 1.5,
    borderRadius: 999,
    borderWidth: 1,
  },
  levelNumCircle: {
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  levelNumText: {
    fontSize: 8.5,
    fontWeight: '800',
  },
  goldCoinDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '700',
  },
  handle: {
    fontSize: 12,
    marginTop: 1,
  },
  preview: {
    fontSize: 13,
    marginTop: 3,
  },
  rightCol: {
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    minHeight: 46,
    paddingVertical: 2,
  },
  dateText: {
    fontSize: 11.5,
    fontWeight: '500',
  },
  requestBadge: {
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 6,
    marginTop: 6,
  },
  requestBadgeText: {
    fontSize: 10.5,
    fontWeight: '700',
  },
  unreadCountPill: {
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    paddingHorizontal: 5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  unreadCountText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
});
