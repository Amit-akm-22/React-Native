import React, { useEffect, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import ChatDoodleBackground from '../../components/chat/ChatDoodleBackground';
import ChatHeader from '../../components/chat/ChatHeader';
import ConversationSuggestions from '../../components/chat/ConversationSuggestions';
import MessageInput from '../../components/chat/MessageInput';
import MessageList from '../../components/chat/MessageList';
import MessageRequestActions from '../../components/chat/MessageRequestActions';
import RewardProgress from '../../components/chat/RewardProgress';
import Avatar from '../../components/common/Avatar';
import Loading from '../../components/common/Loading';
import { useAuth } from '../../hooks/useAuth';
import { useChat } from '../../hooks/useChat';
import { useSocket } from '../../hooks/useSocket';
import { useTheme } from '../../hooks/useTheme';
import { extractErrorMessage } from '../../services/api';
import { toggleConversationFavourite } from '../../services/chatService';

export default function ConversationScreen({ route, navigation }) {
  const { conversationId, initialConversation = null } = route.params || {};
  const { isDark, colors } = useTheme();
  const { user } = useAuth();
  const canvasBg = isDark ? colors.mainBg : '#F7F9FC';
  const { isUserOnline } = useSocket();

  const {
    conversation,
    setConversation,
    messages,
    loading,
    loadingMore,
    sending,
    actionLoading,
    error,
    setError,
    typingUser,
    hasMore,
    loadOlderMessages,
    sendMessage,
    notifyTyping,
    acceptRequest,
    deleteRequest,
  } = useChat(conversationId, initialConversation);

  const [draftText, setDraftText] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(true);
  const [menuVisible, setMenuVisible] = useState(false);
  const [profileModalVisible, setProfileModalVisible] = useState(false);

  const myId = user?.id || user?._id;
  const other = conversation?.otherParticipant;
  const isPendingRequest = conversation?.requestStatus === 'pending';
  const isRoom = conversation?.type === 'room';
  const isSupport = conversation?.type === 'support';
  const otherOnline = other?.id
    ? isUserOnline(other.id) || Boolean(other.isOnline)
    : false;

  useEffect(() => {
    if (!isPendingRequest && messages.length > 0) {
      // Keep suggestions visible for fresh requests or empty chats; collapse automatically once accepted with history
      if (messages.length > 2) {
        setShowSuggestions(false);
      }
    }
  }, [isPendingRequest, messages.length]);

  const handleSelectSuggestion = (text) => {
    setDraftText(text);
  };

  const handleChangeDraft = (text) => {
    setDraftText(text);
    notifyTyping();
  };

  const handleSend = async () => {
    if (isPendingRequest) {
      Alert.alert(
        'Accept Request First',
        conversation?.isOutgoingRequest
          ? 'Please wait until the recipient accepts your message request.'
          : 'Tap Accept above the composer to unlock messaging.'
      );
      return;
    }

    const toSend = draftText.trim();
    if (!toSend) return;

    const ok = await sendMessage(toSend);
    if (ok) {
      setDraftText('');
      setShowSuggestions(false);
    }
  };

  const handleAccept = async () => {
    const ok = await acceptRequest();
    if (ok) {
      setShowSuggestions(messages.length <= 1);
    }
  };

  const handleDelete = () => {
    Alert.alert(
      'Delete Message Request',
      'Are you sure you want to delete and reject this message request?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            const ok = await deleteRequest();
            if (ok) {
              navigation.goBack();
            }
          },
        },
      ]
    );
  };

  const handleToggleFavourite = async () => {
    setMenuVisible(false);
    try {
      const res = await toggleConversationFavourite(conversationId);
      setConversation((prev) =>
        prev ? { ...prev, isFavourite: res.isFavourite } : prev
      );
    } catch (err) {
      Alert.alert('Error', extractErrorMessage(err));
    }
  };

  const handleBlockUser = () => {
    if (!other?.id) return;
    setMenuVisible(false);
    Alert.alert(
      'Block Unavailable',
      `User blocking is not exposed by the connected backend for @${other.username}.`
    );
  };

  const handleReportUser = () => {
    if (!other?.id) return;
    setMenuVisible(false);
    Alert.alert(
      'Report Unavailable',
      `User reporting is not exposed by the connected backend for @${other.username}.`
    );
  };

  const handleClaimBonus = async () => {
    Alert.alert(
      'Informational Bonus Tracker',
      'Reward claiming is not enabled on this backend server.'
    );
  };

  const showEmptySayHi =
    !loading &&
    messages.length === 0 &&
    !isPendingRequest &&
    !isRoom &&
    !isSupport;

  const renderTopContent = () => (
    <View style={styles.topStack}>
      {!isRoom && !isSupport ? (
        <RewardProgress
          rewardProgress={conversation?.rewardProgress}
          otherUsername={other?.username || 'user'}
          onClaimBonus={handleClaimBonus}
        />
      ) : null}

      {showEmptySayHi ? (
        <View style={styles.sayHiSection}>
          <View
            style={[
              styles.sayHiAvatarRing,
              {
                backgroundColor: colors.cardBg,
                shadowColor: colors.shadow,
              },
            ]}
          >
            <Avatar
              uri={other?.avatar}
              size={64}
              showOnlineStatus
              isOnline={otherOnline}
            />
          </View>
          <Text style={[styles.sayHiTitle, { color: colors.primaryText }]}>
            Say hi! 👋
          </Text>
          <Text style={[styles.sayHiSubtitle, { color: colors.secondaryText }]}>
            Start your conversation.
          </Text>
        </View>
      ) : null}

      {showSuggestions ? (
        <ConversationSuggestions
          onSelectSuggestion={handleSelectSuggestion}
          onClose={() => setShowSuggestions(false)}
        />
      ) : null}

      {error ? (
        <Pressable
          onPress={() => setError(null)}
          style={[styles.errorBanner, { backgroundColor: '#FFF1F4' }]}
        >
          <Text style={[styles.errorBannerText, { color: colors.unreadBadge }]}>
            {error} (Tap to dismiss)
          </Text>
        </Pressable>
      ) : null}
    </View>
  );

  return (
    <SafeAreaView
      edges={['top']}
      style={[styles.safe, { backgroundColor: colors.mainBg }]}
    >
      <ChatHeader
        conversation={conversation}
        isOnline={otherOnline}
        typingUser={typingUser}
        onBack={() => navigation.goBack()}
        onPressInfo={() => setProfileModalVisible(true)}
        onPressMenu={() => setMenuVisible(true)}
      />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={
          Platform.OS === 'ios' ||
          (Platform.OS === 'android' && Number(Platform.Version) >= 35)
            ? 'padding'
            : undefined
        }
      >
        <View style={[styles.flex, { backgroundColor: canvasBg }]}>
          <ChatDoodleBackground isDark={isDark} />
          {loading && messages.length === 0 ? (
            <ScrollView
              style={styles.flex}
              contentContainerStyle={styles.loadingScroll}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
            >
              {renderTopContent()}
              <Loading message="Loading conversation..." />
            </ScrollView>
          ) : (
            <MessageList
              messages={messages}
              currentUserId={myId}
              typingUser={typingUser}
              hasMore={hasMore}
              loadingMore={loadingMore}
              onLoadMore={loadOlderMessages}
              ListHeaderComponent={renderTopContent()}
            />
          )}
        </View>

        {isPendingRequest ? (
          <MessageRequestActions
            otherUser={other}
            isOutgoingRequest={Boolean(conversation?.isOutgoingRequest)}
            loading={actionLoading}
            onAccept={handleAccept}
            onDelete={handleDelete}
          />
        ) : null}

        <MessageInput
          value={draftText}
          onChangeText={handleChangeDraft}
          onSend={handleSend}
          onPressAttach={() =>
            Alert.alert(
              'Attachments',
              'Use conversation suggestions or type a message below. Media uploads can be linked via URL.'
            )
          }
          sending={sending}
          disabled={false}
          placeholder={
            isPendingRequest
              ? 'Type a message'
              : 'Type a message'
          }
        />
      </KeyboardAvoidingView>

      {/* Three-dot options modal */}
      <Modal
        visible={menuVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setMenuVisible(false)}
      >
        <Pressable
          style={styles.modalOverlay}
          onPress={() => setMenuVisible(false)}
        >
          <View
            style={[
              styles.menuCard,
              { backgroundColor: colors.cardBg, borderColor: colors.border },
            ]}
          >
            {!isRoom ? (
              <Pressable
                onPress={() => {
                  setMenuVisible(false);
                  setProfileModalVisible(true);
                }}
                style={styles.menuItem}
              >
                <Icon
                  name="account-outline"
                  size={20}
                  color={colors.primaryText}
                />
                <Text style={[styles.menuText, { color: colors.primaryText }]}>
                  View Profile
                </Text>
              </Pressable>
            ) : null}

            <Pressable onPress={handleToggleFavourite} style={styles.menuItem}>
              <Icon
                name={conversation?.isFavourite ? 'star' : 'star-outline'}
                size={20}
                color={colors.rewardGold}
              />
              <Text style={[styles.menuText, { color: colors.primaryText }]}>
                {conversation?.isFavourite
                  ? 'Remove from Favourites'
                  : 'Add to Favourites'}
              </Text>
            </Pressable>

            {!isRoom && !isSupport ? (
              <>
                <Pressable onPress={handleBlockUser} style={styles.menuItem}>
                  <Icon
                    name="account-cancel-outline"
                    size={20}
                    color={colors.unreadBadge}
                  />
                  <Text style={[styles.menuText, { color: colors.unreadBadge }]}>
                    Block User
                  </Text>
                </Pressable>

                <Pressable onPress={handleReportUser} style={styles.menuItem}>
                  <Icon
                    name="flag-outline"
                    size={20}
                    color={colors.unreadBadge}
                  />
                  <Text style={[styles.menuText, { color: colors.unreadBadge }]}>
                    Report User
                  </Text>
                </Pressable>
              </>
            ) : null}
          </View>
        </Pressable>
      </Modal>

      {/* View Profile Modal */}
      <Modal
        visible={profileModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setProfileModalVisible(false)}
      >
        <View style={styles.modalOverlayCenter}>
          <View
            style={[
              styles.profileCard,
              { backgroundColor: colors.cardBg, borderColor: colors.border },
            ]}
          >
            <View style={styles.profileTop}>
              <Avatar
                uri={other?.avatar}
                size={68}
                showOnlineStatus={!isRoom}
                isOnline={otherOnline}
              />
              <Text style={[styles.profileName, { color: colors.primaryText }]}>
                {isRoom ? conversation?.name : other?.fullName || 'Community User'}
              </Text>
              {!isRoom && other?.username ? (
                <Text
                  style={[styles.profileHandle, { color: colors.secondaryText }]}
                >
                  @{other.username}
                </Text>
              ) : null}
              <Text style={[styles.profileBio, { color: colors.bodyText }]}>
                {isRoom
                  ? conversation?.description || 'Community chat room'
                  : other?.bio || 'Member of the RealTimeChat community.'}
              </Text>
            </View>

            <Pressable
              onPress={() => setProfileModalVisible(false)}
              style={[styles.closeBtn, { backgroundColor: colors.primary }]}
            >
              <Text style={styles.closeBtnText}>Close</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  flex: { flex: 1 },
  topStack: {
    paddingBottom: 6,
  },
  loadingScroll: {
    flexGrow: 1,
    paddingBottom: 16,
  },
  sayHiSection: {
    alignItems: 'center',
    paddingTop: 18,
    paddingBottom: 10,
    paddingHorizontal: 20,
  },
  sayHiAvatarRing: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 3,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
  },
  sayHiTitle: {
    fontSize: 20,
    fontWeight: '800',
    marginTop: 10,
  },
  sayHiSubtitle: {
    fontSize: 13.5,
    marginTop: 3,
  },
  errorBanner: {
    marginHorizontal: 16,
    marginTop: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },
  errorBannerText: {
    fontSize: 12.5,
    fontWeight: '600',
    textAlign: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.35)',
    justifyContent: 'flex-start',
    alignItems: 'flex-end',
    paddingTop: 58,
    paddingRight: 14,
  },
  menuCard: {
    width: 220,
    borderRadius: 14,
    borderWidth: 1,
    paddingVertical: 6,
    elevation: 6,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  menuText: {
    fontSize: 14,
    fontWeight: '600',
  },
  modalOverlayCenter: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
    justifyContent: 'center',
    padding: 24,
  },
  profileCard: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 20,
    alignItems: 'center',
  },
  profileTop: {
    alignItems: 'center',
    marginBottom: 18,
  },
  profileName: {
    fontSize: 18,
    fontWeight: '800',
    marginTop: 12,
  },
  profileHandle: {
    fontSize: 13,
    marginTop: 2,
  },
  profileBio: {
    fontSize: 13.5,
    marginTop: 10,
    textAlign: 'center',
    lineHeight: 19,
  },
  closeBtn: {
    width: '100%',
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeBtnText: {
    color: '#FFFFFF',
    fontSize: 14.5,
    fontWeight: '700',
  },
});
