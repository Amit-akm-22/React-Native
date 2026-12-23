import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useTheme } from '../../hooks/useTheme';

const TABS = [
  { key: 'your', label: 'Your chat', icon: 'message-outline' },
  { key: 'today', label: 'Today User', icon: 'account-check-outline' },
  { key: 'referral', label: 'Referral chat', icon: 'account-multiple-outline' },
  { key: 'support', label: 'Support', icon: 'shield-check-outline' },
];

export default function ChatTabs({ activeTab = 'your', onSelectTab }) {
  const { colors } = useTheme();

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.cardBg,
          borderColor: colors.border,
        },
      ]}
    >
      {TABS.map((tab, index) => {
        const isActive = activeTab === tab.key;
        const isLast = index === TABS.length - 1;
        return (
          <Pressable
            key={tab.key}
            onPress={() => onSelectTab?.(tab.key)}
            style={[
              styles.tabItem,
              !isLast && {
                borderRightWidth: 1,
                borderRightColor: colors.subtleBorder,
              },
              isActive && {
                borderBottomWidth: 2.5,
                borderBottomColor: colors.primary,
              },
            ]}
            accessibilityRole="tab"
            accessibilityState={{ selected: isActive }}
          >
            <Icon
              name={tab.icon}
              size={15}
              color={isActive ? colors.primary : colors.secondaryText}
            />
            <Text
              numberOfLines={1}
              style={[
                styles.label,
                {
                  color: isActive ? colors.primary : colors.secondaryText,
                  fontWeight: isActive ? '700' : '500',
                },
              ]}
            >
              {tab.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    borderRadius: 14,
    borderWidth: 1,
    overflow: 'hidden',
    marginBottom: 12,
    height: 48,
  },
  tabItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
    gap: 4,
    borderBottomWidth: 2.5,
    borderBottomColor: 'transparent',
  },
  label: {
    fontSize: 11,
  },
});
