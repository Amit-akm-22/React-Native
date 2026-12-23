import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useTheme } from '../../hooks/useTheme';
import { formatCommunityCount } from '../../utils/formatDate';
import Avatar from '../common/Avatar';

export default function CommunitySearch({
  totalUsers,
  searchQuery,
  onChangeSearch,
  onSubmitSearch,
  searchResults = [],
  searching = false,
  onPressExploreAll,
  onSelectUser,
  isUserOnline,
}) {
  const { colors } = useTheme();
  const hasCount = typeof totalUsers === 'number' && totalUsers > 0;
  const headingText = hasCount
    ? `Chat with ${formatCommunityCount(totalUsers)} Community Users`
    : 'Chat with Community Users';

  const trimmedQuery = (searchQuery || '').trim();
  const showResults = trimmedQuery.length > 0;

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.lightBlueBg,
          borderColor: colors.pillBlueBorder,
          shadowColor: colors.shadow,
        },
      ]}
    >
      <Pressable
        onPress={onPressExploreAll}
        style={styles.topRow}
        accessibilityRole="button"
      >
        <View style={[styles.iconCircle, { backgroundColor: colors.primary }]}>
          <Icon name="account-group-outline" size={22} color="#FFFFFF" />
        </View>

        <View style={styles.textWrap}>
          <Text style={[styles.heading, { color: colors.primaryText }]}>
            {headingText}
          </Text>
          <Text style={[styles.subtitle, { color: colors.secondaryText }]}>
            Search users and start chatting instantly.
          </Text>
        </View>

        <Icon name="chevron-right" size={22} color={colors.primary} />
      </Pressable>

      <View
        style={[
          styles.searchBar,
          {
            backgroundColor: colors.cardBg,
            borderColor: colors.border,
          },
        ]}
      >
        <Icon name="magnify" size={20} color={colors.secondaryText} />
        <TextInput
          value={searchQuery}
          onChangeText={onChangeSearch}
          onSubmitEditing={onSubmitSearch}
          placeholder="Search by name or username..."
          placeholderTextColor={colors.secondaryText}
          returnKeyType="search"
          autoCapitalize="none"
          autoCorrect={false}
          style={[styles.input, { color: colors.primaryText }]}
        />
        {trimmedQuery.length > 0 ? (
          <Pressable
            onPress={() => onChangeSearch('')}
            hitSlop={8}
            style={styles.clearBtn}
          >
            <Icon name="close-circle" size={18} color={colors.secondaryText} />
          </Pressable>
        ) : null}
        <Pressable
          onPress={onSubmitSearch}
          style={[styles.goBtn, { backgroundColor: colors.primary }]}
          accessibilityRole="button"
          accessibilityLabel="Search users"
        >
          <Icon name="chevron-right" size={20} color="#FFFFFF" />
        </Pressable>
      </View>

      {showResults ? (
        <View
          style={[
            styles.resultsBox,
            {
              backgroundColor: colors.cardBg,
              borderColor: colors.border,
            },
          ]}
        >
          {searching ? (
            <View style={styles.loadingRow}>
              <ActivityIndicator size="small" color={colors.primary} />
              <Text style={[styles.resultInfo, { color: colors.secondaryText }]}>
                Searching registered users...
              </Text>
            </View>
          ) : searchResults.length === 0 ? (
            <Text style={[styles.resultInfo, { color: colors.secondaryText }]}>
              No users found matching "{trimmedQuery}"
            </Text>
          ) : (
            searchResults.slice(0, 5).map((item) => {
              const uid = item.id || item._id;
              const online = isUserOnline ? isUserOnline(uid) : item.isOnline;
              return (
                <Pressable
                  key={uid}
                  onPress={() => onSelectUser?.(item)}
                  style={[
                    styles.resultRow,
                    { borderBottomColor: colors.subtleBorder },
                  ]}
                >
                  <Avatar
                    uri={item.avatar}
                    size={36}
                    showOnlineStatus
                    isOnline={online}
                  />
                  <View style={styles.resultText}>
                    <Text
                      numberOfLines={1}
                      style={[styles.resultName, { color: colors.primaryText }]}
                    >
                      {item.fullName}
                    </Text>
                    <Text
                      numberOfLines={1}
                      style={[styles.resultHandle, { color: colors.secondaryText }]}
                    >
                      @{item.username} • {online ? 'Online' : 'Offline'}
                    </Text>
                  </View>
                  <View
                    style={[
                      styles.chatChip,
                      { backgroundColor: colors.pillBlueBg },
                    ]}
                  >
                    <Text style={[styles.chatChipText, { color: colors.primary }]}>
                      Chat
                    </Text>
                  </View>
                </Pressable>
              );
            })
          )}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 14,
    marginBottom: 12,
    elevation: 2,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconCircle: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textWrap: {
    flex: 1,
  },
  heading: {
    fontSize: 15,
    fontWeight: '700',
  },
  subtitle: {
    fontSize: 12,
    marginTop: 2,
  },
  searchBar: {
    marginTop: 12,
    height: 46,
    borderRadius: 24,
    borderWidth: 1,
    paddingLeft: 14,
    paddingRight: 5,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  input: {
    flex: 1,
    fontSize: 13.5,
    paddingVertical: 0,
  },
  clearBtn: {
    padding: 2,
  },
  goBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  resultsBox: {
    marginTop: 10,
    borderRadius: 14,
    borderWidth: 1,
    overflow: 'hidden',
  },
  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
  },
  resultInfo: {
    fontSize: 12.5,
    textAlign: 'center',
    paddingVertical: 12,
  },
  resultRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
    gap: 10,
  },
  resultText: {
    flex: 1,
  },
  resultName: {
    fontSize: 13.5,
    fontWeight: '700',
  },
  resultHandle: {
    fontSize: 11.5,
    marginTop: 1,
  },
  chatChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  chatChipText: {
    fontSize: 11.5,
    fontWeight: '700',
  },
});
