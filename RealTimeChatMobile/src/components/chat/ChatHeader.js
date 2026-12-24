import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useTheme } from '../../hooks/useTheme';
import Avatar from '../common/Avatar';

export default function ChatHeader({
  conversation,
  isOnline,
  typingUser,
  onBack,
  onPressInfo,
  onPressMenu,
}) {
  const { colors } = useTheme();
  const other = conversation?.otherParticipant;
  const isRoom = conversation?.type === 'room';
  const isRequest = conversation?.requestStatus === 'pending';

  const title = isRoom
    ? conversation?.name || 'Community Room'
    : other?.username || other?.fullName || 'Chat';

  let subtitle = '';
  let subtitleColor = colors.bodyText;

  if (typingUser) {
    subtitle = `${typingUser} is typing...`;
    subtitleColor = colors.primary;
  } else if (isRequest) {
    subtitle = 'Message Request';
    subtitleColor = colors.bodyText;
  } else if (isRoom) {
    subtitle = `${conversation?.participants?.length || 1} members`;
  } else if (isOnline) {
    subtitle = 'Online';
    subtitleColor = colors.successGreen;
  } else {
    const distinctName =
      other?.fullName &&
      other.fullName.trim().toLowerCase() !== title.trim().toLowerCase()
        ? other.fullName.trim()
        : '';
    subtitle = distinctName || 'Offline';
    subtitleColor = colors.secondaryText;
  }

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.mainBg,
          borderBottomColor: colors.border,
        },
      ]}
    >
      <Pressable
        onPress={onBack}
        hitSlop={10}
        style={styles.sideBtn}
        accessibilityRole="button"
        accessibilityLabel="Go back"
      >
        <Icon name="arrow-left" size={23} color={colors.primaryText} />
      </Pressable>

      <Pressable onPress={onPressInfo} style={styles.centerCol}>
        <Avatar
          uri={other?.avatar}
          size={40}
          showOnlineStatus={!isRequest && !isRoom}
          isOnline={isOnline}
        />
        <Text
          numberOfLines={1}
          style={[styles.username, { color: colors.primaryText }]}
        >
          {title}
        </Text>
        <Text numberOfLines={1} style={[styles.subtitle, { color: subtitleColor }]}>
          {subtitle}
        </Text>
        <Icon
          name="chevron-down"
          size={15}
          color={colors.secondaryText}
          style={styles.chevron}
        />
      </Pressable>

      <Pressable
        onPress={onPressMenu}
        hitSlop={10}
        style={styles.sideBtn}
        accessibilityRole="button"
        accessibilityLabel="Conversation options"
      >
        <Icon name="dots-vertical" size={22} color={colors.bodyText} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingTop: 6,
    paddingBottom: 4,
    borderBottomWidth: 1,
  },
  sideBtn: {
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerCol: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  username: {
    fontSize: 15,
    fontWeight: '700',
    marginTop: 4,
  },
  subtitle: {
    fontSize: 12,
    fontWeight: '500',
    marginTop: 1,
  },
  chevron: {
    marginTop: 1,
  },
});
