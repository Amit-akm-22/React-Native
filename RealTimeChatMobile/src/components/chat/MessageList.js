import React, { useRef } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useTheme } from '../../hooks/useTheme';
import MessageBubble from './MessageBubble';
import TypingIndicator from './TypingIndicator';

export default function MessageList({
  messages = [],
  currentUserId,
  typingUser,
  hasMore = false,
  loadingMore = false,
  onLoadMore,
  ListHeaderComponent,
}) {
  const { colors } = useTheme();
  const flatListRef = useRef(null);

  const renderHeader = () => (
    <View>
      {ListHeaderComponent}
      {hasMore ? (
        <View style={styles.loadMoreWrap}>
          <Pressable
            onPress={onLoadMore}
            disabled={loadingMore}
            style={[
              styles.loadMoreBtn,
              {
                backgroundColor: colors.pillBlueBg,
                borderColor: colors.pillBlueBorder,
              },
            ]}
          >
            {loadingMore ? (
              <ActivityIndicator size="small" color={colors.primary} />
            ) : (
              <Text style={[styles.loadMoreText, { color: colors.primary }]}>
                Load previous messages
              </Text>
            )}
          </Pressable>
        </View>
      ) : null}
    </View>
  );

  return (
    <FlatList
      ref={flatListRef}
      data={messages}
      keyExtractor={(item, index) => String(item.id || item.clientTempId || index)}
      renderItem={({ item }) => (
        <MessageBubble
          message={item}
          isMine={String(item.senderId || item.sender?.id) === String(currentUserId)}
        />
      )}
      ListHeaderComponent={renderHeader}
      ListFooterComponent={<TypingIndicator username={typingUser} />}
      contentContainerStyle={styles.listContent}
      onContentSizeChange={() => {
        if (messages.length > 0) {
          flatListRef.current?.scrollToEnd({ animated: true });
        }
      }}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    />
  );
}

const styles = StyleSheet.create({
  listContent: {
    paddingTop: 6,
    paddingBottom: 14,
    flexGrow: 1,
  },
  loadMoreWrap: {
    alignItems: 'center',
    paddingVertical: 10,
  },
  loadMoreBtn: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  loadMoreText: {
    fontSize: 12,
    fontWeight: '700',
  },
});
