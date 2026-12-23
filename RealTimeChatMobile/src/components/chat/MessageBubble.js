import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useTheme } from '../../hooks/useTheme';
import { formatMessageTime } from '../../utils/formatDate';

function MessageBubble({ message, isMine }) {
  const { colors } = useTheme();
  const timeText = formatMessageTime(message.createdAt);

  if (message.type === 'system') {
    return (
      <View style={styles.systemWrap}>
        <View style={[styles.systemPill, { backgroundColor: colors.surfaceMuted }]}>
          <Text style={[styles.systemText, { color: colors.secondaryText }]}>
            {message.text}
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View
      style={[
        styles.row,
        isMine ? styles.rowRight : styles.rowLeft,
      ]}
    >
      <View
        style={[
          styles.bubble,
          isMine
            ? {
                backgroundColor: colors.primary,
                borderBottomRightRadius: 4,
              }
            : {
                backgroundColor: colors.receivedBubbleBg,
                borderBottomLeftRadius: 4,
              },
        ]}
      >
        <Text
          style={[
            styles.msgText,
            { color: isMine ? '#FFFFFF' : colors.primaryText },
          ]}
        >
          {message.text}
        </Text>

        <View style={styles.metaRow}>
          <Text
            style={[
              styles.timeText,
              { color: isMine ? 'rgba(255,255,255,0.78)' : colors.secondaryText },
            ]}
          >
            {timeText}
          </Text>

          {isMine ? (
            <Icon
              name={
                message.failed
                  ? 'alert-circle-outline'
                  : message.pending
                  ? 'clock-outline'
                  : message.status === 'read'
                  ? 'check-all'
                  : message.status === 'delivered'
                  ? 'check-all'
                  : 'check'
              }
              size={13}
              color={
                message.failed
                  ? '#FCA5A5'
                  : message.status === 'read'
                  ? '#A7F3D0'
                  : 'rgba(255,255,255,0.8)'
              }
            />
          ) : null}
        </View>
      </View>
    </View>
  );
}

export default React.memo(MessageBubble);

const styles = StyleSheet.create({
  row: {
    marginVertical: 4,
    paddingHorizontal: 14,
    flexDirection: 'row',
  },
  rowRight: {
    justifyContent: 'flex-end',
  },
  rowLeft: {
    justifyContent: 'flex-start',
  },
  bubble: {
    maxWidth: '78%',
    borderRadius: 16,
    paddingHorizontal: 13,
    paddingVertical: 9,
  },
  msgText: {
    fontSize: 14,
    lineHeight: 19,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 4,
    marginTop: 4,
  },
  timeText: {
    fontSize: 10.5,
  },
  systemWrap: {
    alignItems: 'center',
    marginVertical: 8,
    paddingHorizontal: 16,
  },
  systemPill: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 999,
  },
  systemText: {
    fontSize: 11.5,
    textAlign: 'center',
  },
});
