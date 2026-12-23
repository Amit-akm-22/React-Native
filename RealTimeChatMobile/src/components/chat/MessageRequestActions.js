import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../../hooks/useTheme';
import Avatar from '../common/Avatar';

export default function MessageRequestActions({
  otherUser,
  isOutgoingRequest = false,
  loading = false,
  onAccept,
  onDelete,
}) {
  const { colors } = useTheme();
  const displayName = otherUser?.username || otherUser?.fullName || 'user';

  return (
    <View
      style={[
        styles.panel,
        {
          backgroundColor: colors.requestPanelBg,
          borderTopColor: colors.border,
        },
      ]}
    >
      <View style={styles.userRow}>
        <Avatar uri={otherUser?.avatar} size={44} />
        <View style={styles.userText}>
          <Text style={[styles.username, { color: colors.primaryText }]}>
            {displayName}
          </Text>
          <Text style={[styles.subtitle, { color: colors.bodyText }]}>
            {isOutgoingRequest
              ? 'Waiting for acceptance before messaging continues'
              : 'Wants to send you a message'}
          </Text>
        </View>
      </View>

      <View style={styles.actionsRow}>
        <Pressable
          onPress={onDelete}
          disabled={loading}
          style={({ pressed }) => [
            styles.btn,
            {
              backgroundColor: colors.deleteBtnBg,
              opacity: pressed || loading ? 0.8 : 1,
            },
          ]}
        >
          {loading ? (
            <ActivityIndicator size="small" color={colors.primaryText} />
          ) : (
            <Text style={[styles.deleteText, { color: colors.primaryText }]}>
              Delete
            </Text>
          )}
        </Pressable>

        {!isOutgoingRequest ? (
          <Pressable
            onPress={onAccept}
            disabled={loading}
            style={({ pressed }) => [
              styles.btn,
              {
                backgroundColor: colors.primary,
                opacity: pressed || loading ? 0.85 : 1,
              },
            ]}
          >
            {loading ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <Text style={styles.acceptText}>Accept</Text>
            )}
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  panel: {
    borderTopWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  userRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 14,
  },
  userText: {
    flex: 1,
  },
  username: {
    fontSize: 15,
    fontWeight: '700',
  },
  subtitle: {
    fontSize: 12.5,
    marginTop: 2,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  btn: {
    flex: 1,
    height: 44,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteText: {
    fontSize: 14.5,
    fontWeight: '700',
  },
  acceptText: {
    color: '#FFFFFF',
    fontSize: 14.5,
    fontWeight: '700',
  },
});
