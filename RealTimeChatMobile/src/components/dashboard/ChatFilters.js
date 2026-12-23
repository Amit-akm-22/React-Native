import React from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useTheme } from '../../hooks/useTheme';

const FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'accepted', label: 'Accepted' },
  { key: 'unread', label: 'Unread' },
  { key: 'favourites', label: 'Favourites', hasStar: true },
];

export default function ChatFilters({
  activeFilter = 'all',
  onSelectFilter,
  unreadCount = 0,
  searchVisible = false,
  onToggleSearch,
  filterSearchQuery = '',
  onChangeFilterSearch,
  onOpenSortMenu,
}) {
  const { colors } = useTheme();

  return (
    <View
      style={[
        styles.wrapper,
        { borderBottomColor: colors.subtleBorder },
      ]}
    >
      <View style={styles.toolbarRow}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.pillsRow}
          style={styles.pillsScroll}
        >
          {FILTERS.map((item) => {
            const isSelected = activeFilter === item.key;
            return (
              <Pressable
                key={item.key}
                onPress={() => onSelectFilter?.(item.key)}
                style={[
                  styles.pill,
                  {
                    backgroundColor: isSelected
                      ? colors.pillBlueBg
                      : colors.surfaceMuted,
                    borderColor: isSelected
                      ? colors.pillBlueBorder
                      : 'transparent',
                    borderWidth: 1,
                  },
                ]}
              >
                {item.hasStar ? (
                  <Icon
                    name={isSelected ? 'star' : 'star-outline'}
                    size={13}
                    color={isSelected ? colors.primary : colors.bodyText}
                  />
                ) : null}

                <Text
                  style={[
                    styles.pillText,
                    {
                      color: isSelected ? colors.primary : colors.bodyText,
                      fontWeight: isSelected ? '700' : '500',
                    },
                  ]}
                >
                  {item.label}
                </Text>

                {item.key === 'unread' ? (
                  <View
                    style={[
                      styles.countBadge,
                      {
                        backgroundColor: isSelected
                          ? colors.primary
                          : colors.secondaryText,
                      },
                    ]}
                  >
                    <Text style={styles.countBadgeText}>{unreadCount}</Text>
                  </View>
                ) : null}
              </Pressable>
            );
          })}
        </ScrollView>

        <View style={styles.actionIcons}>
          <Pressable
            onPress={onOpenSortMenu}
            style={[styles.iconBtn, { backgroundColor: colors.surfaceMuted }]}
            accessibilityLabel="Filter and sort options"
          >
            <Icon name="tune-variant" size={17} color={colors.bodyText} />
          </Pressable>
          <Pressable
            onPress={onToggleSearch}
            style={[
              styles.iconBtn,
              {
                backgroundColor: searchVisible
                  ? colors.pillBlueBg
                  : colors.surfaceMuted,
              },
            ]}
            accessibilityLabel="Search conversations"
          >
            <Icon
              name="magnify"
              size={18}
              color={searchVisible ? colors.primary : colors.bodyText}
            />
          </Pressable>
        </View>
      </View>

      {searchVisible ? (
        <View
          style={[
            styles.searchBox,
            {
              backgroundColor: colors.surfaceMuted,
              borderColor: colors.border,
            },
          ]}
        >
          <Icon name="magnify" size={17} color={colors.secondaryText} />
          <TextInput
            value={filterSearchQuery}
            onChangeText={onChangeFilterSearch}
            placeholder="Search conversations..."
            placeholderTextColor={colors.secondaryText}
            autoCapitalize="none"
            style={[styles.searchInput, { color: colors.primaryText }]}
          />
          {filterSearchQuery ? (
            <Pressable onPress={() => onChangeFilterSearch('')} hitSlop={8}>
              <Icon name="close-circle" size={16} color={colors.secondaryText} />
            </Pressable>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    paddingHorizontal: 10,
    paddingVertical: 9,
    borderBottomWidth: 1,
  },
  toolbarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
  },
  pillsScroll: {
    flex: 1,
  },
  pillsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 6.5,
    paddingVertical: 5,
    borderRadius: 999,
  },
  pillText: {
    fontSize: 10.5,
  },
  countBadge: {
    minWidth: 15,
    height: 15,
    borderRadius: 7.5,
    paddingHorizontal: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  countBadgeText: {
    color: '#FFFFFF',
    fontSize: 9.5,
    fontWeight: '700',
  },
  actionIcons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  iconBtn: {
    width: 28,
    height: 28,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchBox: {
    marginTop: 8,
    height: 38,
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    paddingVertical: 0,
  },
});
