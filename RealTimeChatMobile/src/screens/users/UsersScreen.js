import React, { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import Avatar from '../../components/common/Avatar';
import EmptyState from '../../components/common/EmptyState';
import Loading from '../../components/common/Loading';
import { useSocket } from '../../hooks/useSocket';
import { useTheme } from '../../hooks/useTheme';
import { extractErrorMessage } from '../../services/api';
import { createOrGetDirectConversation } from '../../services/chatService';
import { fetchOnlineUsers, fetchUsers } from '../../services/userService';

export default function UsersScreen({ navigation }) {
  const { colors } = useTheme();
  const { isUserOnline } = useSocket();

  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [filterMode, setFilterMode] = useState('all'); // 'all' | 'online' | 'today'
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      if (filterMode === 'online') {
        const online = await fetchOnlineUsers();
        const q = search.trim().toLowerCase();
        setUsers(
          q
            ? online.filter(
                (u) =>
                  u.fullName.toLowerCase().includes(q) ||
                  u.username.toLowerCase().includes(q)
              )
            : online
        );
      } else {
        const res = await fetchUsers({
          filter: filterMode === 'today' ? 'today' : undefined,
          search: search.trim() || undefined,
          limit: 40,
        });
        setUsers(res.users || []);
      }
    } catch (err) {
      setUsers([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [filterMode, search]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadUsers();
    }, 220);
    return () => clearTimeout(timer);
  }, [loadUsers]);

  const handleOpenChat = async (targetUser) => {
    try {
      const conv = await createOrGetDirectConversation(targetUser.id || targetUser._id);
      navigation.navigate('Conversation', {
        conversationId: conv.id,
        initialConversation: conv,
      });
    } catch (err) {
      Alert.alert('Error', extractErrorMessage(err));
    }
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.mainBg }]}>
      <View
        style={[
          styles.header,
          { backgroundColor: colors.mainBg, borderBottomColor: colors.border },
        ]}
      >
        <Pressable onPress={() => navigation.goBack()} hitSlop={8}>
          <Icon name="arrow-left" size={22} color={colors.primaryText} />
        </Pressable>
        <Text style={[styles.title, { color: colors.primaryText }]}>
          Community Users
        </Text>
        <View style={styles.placeholder} />
      </View>

      <View style={styles.controls}>
        <View
          style={[
            styles.searchBar,
            { backgroundColor: colors.surfaceMuted, borderColor: colors.border },
          ]}
        >
          <Icon name="magnify" size={19} color={colors.secondaryText} />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search by name or username..."
            placeholderTextColor={colors.secondaryText}
            autoCapitalize="none"
            style={[styles.searchInput, { color: colors.primaryText }]}
          />
          {search ? (
            <Pressable onPress={() => setSearch('')} hitSlop={8}>
              <Icon name="close-circle" size={17} color={colors.secondaryText} />
            </Pressable>
          ) : null}
        </View>

        <View style={styles.filterRow}>
          {[
            { key: 'all', label: 'All Users' },
            { key: 'online', label: 'Online Now' },
            { key: 'today', label: 'Joined Today' },
          ].map((tab) => {
            const active = filterMode === tab.key;
            return (
              <Pressable
                key={tab.key}
                onPress={() => setFilterMode(tab.key)}
                style={[
                  styles.filterPill,
                  {
                    backgroundColor: active
                      ? colors.pillBlueBg
                      : colors.surfaceMuted,
                    borderColor: active ? colors.pillBlueBorder : 'transparent',
                    borderWidth: 1,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.filterLabel,
                    { color: active ? colors.primary : colors.bodyText },
                  ]}
                >
                  {tab.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {loading ? (
        <Loading message="Loading users..." />
      ) : (
        <FlatList
          data={users}
          keyExtractor={(item) => String(item.id || item._id)}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => {
                setRefreshing(true);
                loadUsers();
              }}
              colors={[colors.primary]}
            />
          }
          renderItem={({ item }) => {
            const uid = item.id || item._id;
            const online = isUserOnline(uid) || Boolean(item.isOnline);
            return (
              <Pressable
                onPress={() => handleOpenChat(item)}
                style={[
                  styles.userRow,
                  { borderBottomColor: colors.subtleBorder },
                ]}
              >
                <Avatar
                  uri={item.avatar}
                  size={44}
                  showOnlineStatus
                  isOnline={online}
                />
                <View style={styles.userInfo}>
                  <Text
                    numberOfLines={1}
                    style={[styles.userName, { color: colors.primaryText }]}
                  >
                    {item.fullName}
                  </Text>
                  <Text
                    numberOfLines={1}
                    style={[styles.userMeta, { color: colors.secondaryText }]}
                  >
                    @{item.username} • {online ? 'Online' : 'Offline'}
                  </Text>
                </View>
                <View
                  style={[styles.chatBtn, { backgroundColor: colors.primary }]}
                >
                  <Text style={styles.chatBtnText}>Chat</Text>
                </View>
              </Pressable>
            );
          }}
          ListEmptyComponent={
            <EmptyState
              icon="account-search-outline"
              title={
                filterMode === 'online'
                  ? 'No online users right now'
                  : 'No matching users found'
              }
            />
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  header: {
    height: 54,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
  },
  title: { fontSize: 18, fontWeight: '700' },
  placeholder: { width: 22 },
  controls: {
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 10,
  },
  searchBar: {
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  searchInput: { flex: 1, fontSize: 14, paddingVertical: 0 },
  filterRow: { flexDirection: 'row', gap: 8 },
  filterPill: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
  },
  filterLabel: { fontSize: 12.5, fontWeight: '700' },
  userRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    gap: 12,
  },
  userInfo: { flex: 1 },
  userName: { fontSize: 15, fontWeight: '700' },
  userMeta: { fontSize: 12, marginTop: 2 },
  chatBtn: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 999,
  },
  chatBtnText: { color: '#FFFFFF', fontSize: 12.5, fontWeight: '700' },
});
