import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  FlatList,
  Modal,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import AppHeader from '../../components/common/AppHeader';
import Avatar from '../../components/common/Avatar';
import EmptyState from '../../components/common/EmptyState';
import Loading from '../../components/common/Loading';
import ChatFilters from '../../components/dashboard/ChatFilters';
import ChatTabs from '../../components/dashboard/ChatTabs';
import CommunitySearch from '../../components/dashboard/CommunitySearch';
import CommunityStats from '../../components/dashboard/CommunityStats';
import ConversationItem from '../../components/dashboard/ConversationItem';
import QuickActionCards from '../../components/dashboard/QuickActionCards';
import ReferralCard from '../../components/dashboard/ReferralCard';
import BottomNavigation from '../../components/navigation/BottomNavigation';
import { useAuth } from '../../hooks/useAuth';
import { useSocket } from '../../hooks/useSocket';
import { useTheme } from '../../hooks/useTheme';
import { extractErrorMessage } from '../../services/api';
import {
  createOrGetDirectConversation,
  fetchConversations,
  normalizeMessage,
  toggleConversationFavourite,
} from '../../services/chatService';
import {
  fetchDashboardStats,
  fetchUsers,
  searchUsers,
} from '../../services/userService';

export default function ChatDashboardScreen({ navigation }) {
  const { colors } = useTheme();
  const { user, refreshProfile } = useAuth();
  const { socket, connectionStatus, isUserOnline } = useSocket();

  const [stats, setStats] = useState({
    totalUsers: 0,
    joinedTodayCount: 0,
    unreadMessagesCount: 0,
    yourChatsCount: 0,
    referralCount: 0,
    referralChatsCount: 0,
    referralCode: '',
    referralLink: '',
    resetsAt: '12:00 AM',
  });

  const [activeTab, setActiveTab] = useState('your');
  const [activeFilter, setActiveFilter] = useState('all');
  const [sortOrder, setSortOrder] = useState('latest');
  const [filterSearchVisible, setFilterSearchVisible] = useState(false);
  const [filterSearchQuery, setFilterSearchQuery] = useState('');

  const [communityQuery, setCommunityQuery] = useState('');
  const [communityResults, setCommunityResults] = useState([]);
  const [communitySearching, setCommunitySearching] = useState(false);

  const [conversations, setConversations] = useState([]);
  const [todayUsers, setTodayUsers] = useState([]);
  const [loadingList, setLoadingList] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const [sortModalVisible, setSortModalVisible] = useState(false);
  const [referralsModalVisible, setReferralsModalVisible] = useState(false);
  const [referralsData, setReferralsData] = useState({
    loading: false,
    referrals: [],
    referralLink: '',
    referralCode: '',
    unavailable: false,
  });

  const searchDebounceRef = useRef(null);
  const filterDebounceRef = useRef(null);

  const loadDashboard = useCallback(
    async ({ silent = false } = {}) => {
      if (!silent) {
        setLoadingList(true);
      }
      setErrorMsg('');

      try {
        const statsPromise = fetchDashboardStats().catch(() => null);

        if (activeTab === 'today') {
          const [statsRes, usersRes] = await Promise.all([
            statsPromise,
            fetchUsers({ filter: 'today', limit: 50 }),
          ]);
          if (statsRes) setStats(statsRes);
          setTodayUsers(usersRes.users || []);
        } else if (activeTab === 'referral' || activeTab === 'support') {
          const statsRes = await statsPromise;
          if (statsRes) setStats(statsRes);
          setConversations([]);
        } else {
          const [statsRes, convList] = await Promise.all([
            statsPromise,
            fetchConversations({
              filter: activeFilter,
              q: filterSearchQuery,
              sort: sortOrder,
            }),
          ]);
          if (statsRes) setStats(statsRes);
          setConversations(convList);
        }
      } catch (err) {
        setErrorMsg(
          extractErrorMessage(err, 'Unable to load dashboard right now.')
        );
      } finally {
        setLoadingList(false);
        setRefreshing(false);
      }
    },
    [activeTab, activeFilter, filterSearchQuery, sortOrder]
  );

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      loadDashboard({ silent: true });
      refreshProfile();
    });
    return unsubscribe;
  }, [navigation, loadDashboard, refreshProfile]);

  useEffect(() => {
    if (filterDebounceRef.current) {
      clearTimeout(filterDebounceRef.current);
    }
    filterDebounceRef.current = setTimeout(() => {
      loadDashboard();
    }, 180);

    return () => {
      if (filterDebounceRef.current) {
        clearTimeout(filterDebounceRef.current);
      }
    };
  }, [loadDashboard]);

  // Real-time Socket.IO dashboard synchronization
  useEffect(() => {
    if (!socket) return undefined;

    const handleReceiveMessage = ({
      message: rawMsg,
      conversationId: msgConvId,
    } = {}) => {
      if (!msgConvId || !rawMsg) return;
      const msg = normalizeMessage(rawMsg);
      setConversations((prev) => {
        const idx = prev.findIndex((c) => c.id === String(msgConvId));
        if (idx === -1) {
          loadDashboard({ silent: true });
          return prev;
        }
        const next = [...prev];
        const target = next[idx];
        const isMine = String(msg.senderId) === String(user?.id || user?._id);
        next[idx] = {
          ...target,
          lastMessage: {
            text: msg.text,
            sender: msg.senderId,
            createdAt: msg.createdAt,
            type: msg.type,
          },
          lastMessageAt: msg.createdAt,
          unreadCount: isMine ? target.unreadCount : (target.unreadCount || 0) + 1,
        };
        return next.sort(
          (a, b) =>
            new Date(b.lastMessage?.createdAt || b.updatedAt) -
            new Date(a.lastMessage?.createdAt || a.updatedAt)
        );
      });
      fetchDashboardStats()
        .then((s) => s && setStats(s))
        .catch(() => {});
    };

    const handleUserPresence = ({ userId, isOnline }) => {
      if (!userId) return;
      setConversations((prev) =>
        prev.map((c) =>
          c.otherParticipant?.id === String(userId)
            ? {
                ...c,
                otherParticipant: {
                  ...c.otherParticipant,
                  isOnline,
                },
              }
            : c
        )
      );
    };

    const onOnline = ({ userId } = {}) => handleUserPresence({ userId, isOnline: true });
    const onOffline = ({ userId } = {}) => handleUserPresence({ userId, isOnline: false });

    socket.on('receiveMessage', handleReceiveMessage);
    socket.on('userOnline', onOnline);
    socket.on('userOffline', onOffline);

    return () => {
      socket.off('receiveMessage', handleReceiveMessage);
      socket.off('userOnline', onOnline);
      socket.off('userOffline', onOffline);
    };
  }, [socket, user, loadDashboard]);

  // Debounced community user search
  useEffect(() => {
    return () => {
      if (searchDebounceRef.current) {
        clearTimeout(searchDebounceRef.current);
      }
    };
  }, []);

  const handleCommunitySearchChange = useCallback((text) => {
    setCommunityQuery(text);
    if (searchDebounceRef.current) {
      clearTimeout(searchDebounceRef.current);
    }

    const trimmed = text.trim();
    if (!trimmed) {
      setCommunityResults([]);
      setCommunitySearching(false);
      return;
    }

    setCommunitySearching(true);
    searchDebounceRef.current = setTimeout(async () => {
      try {
        const users = await searchUsers(trimmed);
        setCommunityResults(users);
      } catch (err) {
        setCommunityResults([]);
      } finally {
        setCommunitySearching(false);
      }
    }, 320);
  }, []);

  const handleStartDirectChat = useCallback(
    async (targetUser) => {
      try {
        const targetId = targetUser.id || targetUser._id;
        const conv = await createOrGetDirectConversation(targetId);
        setCommunityQuery('');
        setCommunityResults([]);
        navigation.navigate('Conversation', {
          conversationId: conv.id,
          initialConversation: conv,
        });
      } catch (err) {
        Alert.alert(
          'Unable to Open Chat',
          extractErrorMessage(err, 'Could not start conversation.')
        );
      }
    },
    [navigation]
  );

  const handleOpenSupport = useCallback(() => {
    setActiveTab('support');
  }, []);

  const handleInviteMore = useCallback(() => {
    Alert.alert(
      'Referral System Unavailable',
      'Referral invitations are not enabled on this backend server.'
    );
  }, []);

  const handleViewReferrals = useCallback(() => {
    setReferralsModalVisible(true);
    setReferralsData({
      loading: false,
      referrals: [],
      referralLink: '',
      referralCode: '',
      unavailable: true,
    });
  }, []);

  const handleConversationLongPress = useCallback(async (item) => {
    try {
      const res = await toggleConversationFavourite(item.id);
      setConversations((prev) =>
        prev.map((c) =>
          c.id === item.id ? { ...c, isFavourite: res.isFavourite } : c
        )
      );
    } catch (err) {
      // Ignore silent failure
    }
  }, []);

  const handleSelectBottomNav = useCallback(
    (tabKey) => {
      if (tabKey === 'Chat') return;
      navigation.navigate(tabKey);
    },
    [navigation]
  );

  const totalUnreadBadge = useMemo(() => {
    if (typeof stats.unreadMessagesCount === 'number') {
      return stats.unreadMessagesCount;
    }
    return conversations.reduce((sum, c) => sum + (c.unreadCount || 0), 0);
  }, [stats.unreadMessagesCount, conversations]);

  const listData = activeTab === 'today' ? todayUsers : conversations;

  const renderHeader = () => (
    <View style={styles.headerSections}>
      {connectionStatus === 'reconnecting' ? (
        <View
          style={[
            styles.connectionBanner,
            { backgroundColor: colors.goldBg, borderColor: colors.goldBorder },
          ]}
        >
          <Icon name="wifi-alert" size={15} color={colors.orange} />
          <Text style={[styles.connectionText, { color: colors.primaryText }]}>
            Reconnecting to real-time messaging...
          </Text>
        </View>
      ) : null}

      <CommunitySearch
        totalUsers={stats.totalUsers}
        searchQuery={communityQuery}
        onChangeSearch={handleCommunitySearchChange}
        onSubmitSearch={() => handleCommunitySearchChange(communityQuery)}
        searchResults={communityResults}
        searching={communitySearching}
        onPressExploreAll={() => navigation.navigate('Users')}
        onSelectUser={handleStartDirectChat}
        isUserOnline={isUserOnline}
      />

      <CommunityStats
        joinedTodayCount={stats.joinedTodayCount}
        resetsAt={stats.resetsAt || '12:00 AM'}
        onPress={() => setActiveTab('today')}
      />

      <QuickActionCards
        unreadCount={totalUnreadBadge}
        yourChatsCount={stats.yourChatsCount}
        referralCount={stats.referralCount}
        onPressUnread={() => {
          setActiveTab('your');
          setActiveFilter('unread');
        }}
        onPressYourChats={() => {
          setActiveTab('your');
          setActiveFilter('all');
        }}
        onPressReferrals={() => setActiveTab('referral')}
        onPressJoinChat={() => navigation.navigate('Rooms')}
        onPressSupport={handleOpenSupport}
      />

      <ReferralCard
        referralCount={stats.referralCount}
        referralAvailable={false}
        onPressInviteMore={handleInviteMore}
        onPressViewAll={handleViewReferrals}
      />

      <ChatTabs
        activeTab={activeTab}
        onSelectTab={(nextTab) => {
          setActiveTab(nextTab);
          if (nextTab === 'support') {
            // Keep support tab interactive while also listing support chats
          }
        }}
      />

      <View
        style={[
          styles.listTopCard,
          {
            backgroundColor: colors.cardBg,
            borderColor: colors.border,
          },
        ]}
      >
        {activeTab === 'today' ? (
          <View
            style={[
              styles.todayHeader,
              { borderBottomColor: colors.subtleBorder },
            ]}
          >
            <Text style={[styles.todayTitle, { color: colors.primaryText }]}>
              Users Joined Today ({todayUsers.length})
            </Text>
            <Pressable onPress={() => navigation.navigate('Users')}>
              <Text style={[styles.seeAllText, { color: colors.primary }]}>
                Browse All
              </Text>
            </Pressable>
          </View>
        ) : (
          <ChatFilters
            activeFilter={activeFilter}
            onSelectFilter={setActiveFilter}
            unreadCount={totalUnreadBadge}
            searchVisible={filterSearchVisible}
            onToggleSearch={() => setFilterSearchVisible((v) => !v)}
            filterSearchQuery={filterSearchQuery}
            onChangeFilterSearch={setFilterSearchQuery}
            onOpenSortMenu={() => setSortModalVisible(true)}
          />
        )}
      </View>
    </View>
  );

  const renderRow = ({ item }) => {
    if (activeTab === 'today') {
      const uid = item.id || item._id;
      const online = isUserOnline(uid) || item.isOnline;
      return (
        <View
          style={[
            styles.listRowFrame,
            {
              backgroundColor: colors.cardBg,
              borderColor: colors.border,
            },
          ]}
        >
          <Pressable
            onPress={() => handleStartDirectChat(item)}
            style={[
              styles.todayUserRow,
              { borderBottomColor: colors.subtleBorder },
            ]}
          >
            <Avatar
              uri={item.avatar}
              size={44}
              showOnlineStatus
              isOnline={online}
            />
            <View style={styles.todayUserInfo}>
              <Text
                numberOfLines={1}
                style={[styles.todayUserName, { color: colors.primaryText }]}
              >
                {item.fullName}
              </Text>
              <Text
                numberOfLines={1}
                style={[styles.todayUserHandle, { color: colors.secondaryText }]}
              >
                @{item.username} • {online ? 'Online' : 'Joined today'}
              </Text>
            </View>
            <View
              style={[styles.startChatBtn, { backgroundColor: colors.pillBlueBg }]}
            >
              <Text style={[styles.startChatText, { color: colors.primary }]}>
                Message
              </Text>
            </View>
          </Pressable>
        </View>
      );
    }

    const otherId = item.otherParticipant?.id;
    const online = otherId
      ? isUserOnline(otherId) || Boolean(item.otherParticipant?.isOnline)
      : false;

    return (
      <View
        style={[
          styles.listRowFrame,
          {
            backgroundColor: colors.cardBg,
            borderColor: colors.border,
          },
        ]}
      >
        <ConversationItem
          item={item}
          isOnline={online}
          onPress={(conv) =>
            navigation.navigate('Conversation', {
              conversationId: conv.id,
              initialConversation: conv,
            })
          }
          onLongPress={handleConversationLongPress}
        />
      </View>
    );
  };

  const renderFooter = () => (
    <View
      style={[
        styles.listBottomCard,
        {
          backgroundColor: colors.cardBg,
          borderColor: colors.border,
        },
      ]}
    >
      {loadingList ? (
        <Loading message="Loading chats..." />
      ) : errorMsg ? (
        <EmptyState
          icon="cloud-alert"
          title={errorMsg}
          actionLabel="Retry"
          onAction={() => loadDashboard()}
        />
      ) : activeTab === 'support' && listData.length === 0 ? (
        <EmptyState
          icon="headset"
          title="Support chat"
          subtitle="Browse community rooms or start a direct chat from Search."
          actionLabel="Explore Community Users"
          onAction={() => navigation.navigate('Users')}
        />
      ) : activeTab === 'referral' && listData.length === 0 ? (
        <EmptyState
          icon="account-multiple-outline"
          title="Referral chat unavailable"
          subtitle="Referral-based chats are not enabled by the backend."
        />
      ) : (
        <View style={styles.noMoreWrap}>
          <Text style={[styles.noMoreText, { color: colors.secondaryText }]}>
            {activeTab === 'today' && listData.length === 0
              ? 'No users joined today yet'
              : 'No more chats'}
          </Text>
        </View>
      )}
    </View>
  );

  return (
    <SafeAreaView
      edges={['top']}
      style={[styles.safe, { backgroundColor: colors.mainBg }]}
    >
      <AppHeader
        title="Chat"
        user={user}
        onPressPoints={() =>
          Alert.alert(
            'Reward Points',
            `You currently have ${user?.points ?? 100} points. Complete 10 chats each in eligible conversations to unlock +10 Pts.`
          )
        }
        onPressBalance={() =>
          Alert.alert(
            'Wallet Balance',
            `Current display balance: ₹${Number(user?.balance ?? 0).toFixed(2)}.`
          )
        }
        onPressProfile={() => navigation.navigate('Profile')}
      />

      <FlatList
        data={loadingList ? [] : listData}
        keyExtractor={(item, idx) => String(item.id || item._id || idx)}
        renderItem={renderRow}
        ListHeaderComponent={renderHeader}
        ListFooterComponent={renderFooter}
        contentContainerStyle={[
          styles.flatListContent,
          { backgroundColor: colors.mainBg },
        ]}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              loadDashboard({ silent: true });
            }}
            colors={[colors.primary]}
          />
        }
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      />

      <BottomNavigation
        activeTab="Chat"
        onSelectTab={handleSelectBottomNav}
      />

      {/* Sort & Filter Modal */}
      <Modal
        visible={sortModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setSortModalVisible(false)}
      >
        <Pressable
          style={styles.modalOverlay}
          onPress={() => setSortModalVisible(false)}
        >
          <View
            style={[
              styles.modalCard,
              { backgroundColor: colors.cardBg, borderColor: colors.border },
            ]}
          >
            <Text style={[styles.modalTitle, { color: colors.primaryText }]}>
              Sort Conversations
            </Text>
            {[
              { key: 'latest', label: 'Latest Messages First' },
              { key: 'unread', label: 'Unread Count Highest' },
              { key: 'oldest', label: 'Oldest First' },
            ].map((opt) => (
              <Pressable
                key={opt.key}
                onPress={() => {
                  setSortOrder(opt.key);
                  setSortModalVisible(false);
                }}
                style={[
                  styles.sortOption,
                  {
                    backgroundColor:
                      sortOrder === opt.key ? colors.pillBlueBg : 'transparent',
                  },
                ]}
              >
                <Text
                  style={[
                    styles.sortOptionText,
                    {
                      color:
                        sortOrder === opt.key
                          ? colors.primary
                          : colors.primaryText,
                    },
                  ]}
                >
                  {opt.label}
                </Text>
                {sortOrder === opt.key ? (
                  <Icon name="check" size={18} color={colors.primary} />
                ) : null}
              </Pressable>
            ))}
          </View>
        </Pressable>
      </Modal>

      {/* Referral Friends Modal */}
      <Modal
        visible={referralsModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setReferralsModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View
            style={[
              styles.modalCard,
              { backgroundColor: colors.cardBg, borderColor: colors.border },
            ]}
          >
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: colors.primaryText }]}>
                Active Referral Friends
              </Text>
              <Pressable
                onPress={() => setReferralsModalVisible(false)}
                hitSlop={8}
              >
                <Icon name="close" size={20} color={colors.secondaryText} />
              </Pressable>
            </View>

            {referralsData.loading ? (
              <Loading message="Loading referrals..." />
            ) : referralsData.unavailable ? (
              <EmptyState
                icon="account-off-outline"
                title="Referral data is currently unavailable"
                subtitle="Please check your server connection and try again."
              />
            ) : (
              <>
                {referralsData.referralCode ? (
                  <View
                    style={[
                      styles.codeBanner,
                      {
                        backgroundColor: colors.lightBlueBg,
                        borderColor: colors.pillBlueBorder,
                      },
                    ]}
                  >
                    <Text
                      style={[styles.codeLabel, { color: colors.secondaryText }]}
                    >
                      Your Referral Code
                    </Text>
                    <Text style={[styles.codeValue, { color: colors.primary }]}>
                      {referralsData.referralCode}
                    </Text>
                  </View>
                ) : null}

                {referralsData.referrals.length === 0 ? (
                  <EmptyState
                    icon="account-plus-outline"
                    title="No referral friends yet"
                    subtitle="Share your referral code using Invite More."
                    actionLabel="Invite More"
                    onAction={handleInviteMore}
                  />
                ) : (
                  referralsData.referrals.map((refUser) => (
                    <Pressable
                      key={refUser.id}
                      onPress={() => {
                        setReferralsModalVisible(false);
                        handleStartDirectChat(refUser);
                      }}
                      style={[
                        styles.refUserRow,
                        { borderBottomColor: colors.subtleBorder },
                      ]}
                    >
                      <Avatar
                        uri={refUser.avatar}
                        size={38}
                        showOnlineStatus
                        isOnline={isUserOnline(refUser.id) || refUser.isOnline}
                      />
                      <View style={styles.refUserMeta}>
                        <Text
                          style={[
                            styles.refUserName,
                            { color: colors.primaryText },
                          ]}
                        >
                          {refUser.fullName}
                        </Text>
                        <Text
                          style={[
                            styles.refUserHandle,
                            { color: colors.secondaryText },
                          ]}
                        >
                          @{refUser.username}
                        </Text>
                      </View>
                      <Text style={[styles.chatLink, { color: colors.primary }]}>
                        Chat
                      </Text>
                    </Pressable>
                  ))
                )}
              </>
            )}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  flatListContent: {
    paddingHorizontal: 14,
    paddingTop: 12,
    paddingBottom: 32,
  },
  headerSections: {},
  connectionBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    marginBottom: 10,
  },
  connectionText: {
    fontSize: 12,
    fontWeight: '600',
  },
  listTopCard: {
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
    borderWidth: 1,
    borderBottomWidth: 0,
    overflow: 'hidden',
  },
  listRowFrame: {
    borderLeftWidth: 1,
    borderRightWidth: 1,
  },
  listBottomCard: {
    borderBottomLeftRadius: 18,
    borderBottomRightRadius: 18,
    borderWidth: 1,
    borderTopWidth: 0,
    marginBottom: 20,
  },
  noMoreWrap: {
    paddingVertical: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  noMoreText: {
    fontSize: 13.5,
    fontWeight: '500',
  },
  todayHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  todayTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  seeAllText: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  todayUserRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderBottomWidth: 1,
    gap: 12,
  },
  todayUserInfo: {
    flex: 1,
  },
  todayUserName: {
    fontSize: 14.5,
    fontWeight: '700',
  },
  todayUserHandle: {
    fontSize: 12,
    marginTop: 2,
  },
  startChatBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  startChatText: {
    fontSize: 12,
    fontWeight: '700',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
    justifyContent: 'center',
    padding: 20,
  },
  modalCard: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 18,
    maxHeight: '75%',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  modalTitle: {
    fontSize: 16.5,
    fontWeight: '700',
    marginBottom: 8,
  },
  sortOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderRadius: 10,
  },
  sortOptionText: {
    fontSize: 14,
    fontWeight: '600',
  },
  codeBanner: {
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  codeLabel: {
    fontSize: 12.5,
    fontWeight: '600',
  },
  codeValue: {
    fontSize: 14.5,
    fontWeight: '800',
  },
  refUserRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    gap: 10,
  },
  refUserMeta: {
    flex: 1,
  },
  refUserName: {
    fontSize: 14,
    fontWeight: '700',
  },
  refUserHandle: {
    fontSize: 12,
  },
  chatLink: {
    fontSize: 13,
    fontWeight: '700',
  },
});
