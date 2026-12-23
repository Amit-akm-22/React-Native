import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { BOTTOM_NAV_ITEMS } from '../../utils/constants';
import { useTheme } from '../../hooks/useTheme';

export default function BottomNavigation({ activeTab = 'Chat', onSelectTab }) {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const bottomPad = Math.max(insets.bottom, 6);

  return (
    <View
      style={[
        styles.wrapper,
        {
          backgroundColor: colors.primary,
          paddingBottom: bottomPad,
        },
      ]}
    >
      <View style={styles.row}>
        {BOTTOM_NAV_ITEMS.map((item) => {
          const isChatItem = item.key === 'Chat';
          const isActive = activeTab === item.key;

          if (isChatItem) {
            return (
              <Pressable
                key={item.key}
                onPress={() => onSelectTab?.(item.key)}
                style={styles.chatSlot}
                accessibilityRole="tab"
                accessibilityState={{ selected: isActive }}
              >
                <View
                  style={[
                    styles.floatingChatCircle,
                    {
                      backgroundColor: colors.primary,
                      borderColor: '#FFFFFF',
                      transform: [{ scale: isActive ? 1.03 : 0.96 }],
                    },
                  ]}
                >
                  <Icon name="chat-processing-outline" size={26} color="#FFFFFF" />
                </View>
                <Text
                  numberOfLines={1}
                  style={[
                    styles.label,
                    styles.chatLabel,
                    { opacity: isActive ? 1 : 0.85 },
                  ]}
                >
                  {item.label}
                </Text>
              </Pressable>
            );
          }

          return (
            <Pressable
              key={item.key}
              onPress={() => onSelectTab?.(item.key)}
              style={styles.itemSlot}
              accessibilityRole="tab"
              accessibilityState={{ selected: isActive }}
            >
              <Icon
                name={item.icon}
                size={22}
                color="#FFFFFF"
                style={{ opacity: isActive ? 1 : 0.82 }}
              />
              <Text
                numberOfLines={1}
                style={[
                  styles.label,
                  {
                    fontWeight: isActive ? '700' : '500',
                    opacity: isActive ? 1 : 0.88,
                  },
                ]}
              >
                {item.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
    paddingTop: 6,
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.12,
    shadowRadius: 6,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-around',
    height: 54,
    paddingHorizontal: 4,
  },
  itemSlot: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: 4,
    gap: 3,
  },
  chatSlot: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingBottom: 4,
  },
  floatingChatCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -24,
    marginBottom: 2,
    elevation: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  label: {
    color: '#FFFFFF',
    fontSize: 10.5,
    textAlign: 'center',
  },
  chatLabel: {
    fontWeight: '800',
    fontSize: 11,
  },
});
