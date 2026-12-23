import React, { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  FlatList,
  Modal,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import AppButton from '../../components/common/AppButton';
import EmptyState from '../../components/common/EmptyState';
import Loading from '../../components/common/Loading';
import { useTheme } from '../../hooks/useTheme';
import { extractErrorMessage } from '../../services/api';
import { createRoom, fetchRooms, joinRoom } from '../../services/roomService';

export default function RoomsScreen({ navigation }) {
  const { colors } = useTheme();
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [createVisible, setCreateVisible] = useState(false);
  const [roomName, setRoomName] = useState('');
  const [roomDesc, setRoomDesc] = useState('');
  const [creating, setCreating] = useState(false);

  const loadRooms = useCallback(async () => {
    try {
      const list = await fetchRooms();
      setRooms(list);
    } catch (err) {
      setRooms([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadRooms();
  }, [loadRooms]);

  const handleJoinAndOpen = async (room) => {
    try {
      const joined = await joinRoom(room.id);
      navigation.navigate('Conversation', {
        conversationId: joined.id,
        initialConversation: joined,
      });
    } catch (err) {
      Alert.alert('Error', extractErrorMessage(err));
    }
  };

  const handleCreateRoom = async () => {
    if (roomName.trim().length < 2) {
      Alert.alert('Validation', 'Room name must be at least 2 characters.');
      return;
    }
    setCreating(true);
    try {
      const created = await createRoom({
        name: roomName.trim(),
        description: roomDesc.trim(),
      });
      setCreateVisible(false);
      setRoomName('');
      setRoomDesc('');
      setRooms((prev) => [created, ...prev]);
      navigation.navigate('Conversation', {
        conversationId: created.id,
        initialConversation: created,
      });
    } catch (err) {
      Alert.alert('Error', extractErrorMessage(err));
    } finally {
      setCreating(false);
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
          Community Rooms
        </Text>
        <Pressable
          onPress={() => setCreateVisible(true)}
          style={[styles.newBtn, { backgroundColor: colors.pillBlueBg }]}
        >
          <Icon name="plus" size={18} color={colors.primary} />
          <Text style={[styles.newBtnText, { color: colors.primary }]}>New</Text>
        </Pressable>
      </View>

      {loading ? (
        <Loading message="Loading community rooms..." />
      ) : (
        <FlatList
          data={rooms}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listPad}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => {
                setRefreshing(true);
                loadRooms();
              }}
              colors={[colors.primary]}
            />
          }
          renderItem={({ item }) => (
            <Pressable
              onPress={() => handleJoinAndOpen(item)}
              style={[
                styles.roomCard,
                {
                  backgroundColor: colors.cardBg,
                  borderColor: colors.border,
                },
              ]}
            >
              <View
                style={[styles.roomIcon, { backgroundColor: colors.pillBlueBg }]}
              >
                <Icon
                  name="account-group-outline"
                  size={24}
                  color={colors.primary}
                />
              </View>
              <View style={styles.roomBody}>
                <Text style={[styles.roomName, { color: colors.primaryText }]}>
                  {item.name}
                </Text>
                <Text
                  numberOfLines={2}
                  style={[styles.roomDesc, { color: colors.secondaryText }]}
                >
                  {item.description || 'Open community room'}
                </Text>
                <Text style={[styles.membersText, { color: colors.primary }]}>
                  {item.participants?.length || 1} members • Tap to join & chat
                </Text>
              </View>
              <Icon name="chevron-right" size={20} color={colors.secondaryText} />
            </Pressable>
          )}
          ListEmptyComponent={
            <EmptyState
              icon="forum-outline"
              title="No community rooms yet"
              subtitle="Create the first room to chat with everyone."
              actionLabel="Create Room"
              onAction={() => setCreateVisible(true)}
            />
          }
        />
      )}

      <Modal
        visible={createVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setCreateVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View
            style={[
              styles.modalCard,
              { backgroundColor: colors.cardBg, borderColor: colors.border },
            ]}
          >
            <Text style={[styles.modalTitle, { color: colors.primaryText }]}>
              Create Chat Room
            </Text>
            <TextInput
              value={roomName}
              onChangeText={setRoomName}
              placeholder="Room name"
              placeholderTextColor={colors.secondaryText}
              style={[
                styles.modalInput,
                {
                  color: colors.primaryText,
                  borderColor: colors.border,
                  backgroundColor: colors.inputBg,
                },
              ]}
            />
            <TextInput
              value={roomDesc}
              onChangeText={setRoomDesc}
              placeholder="Short description (optional)"
              placeholderTextColor={colors.secondaryText}
              style={[
                styles.modalInput,
                {
                  color: colors.primaryText,
                  borderColor: colors.border,
                  backgroundColor: colors.inputBg,
                },
              ]}
            />
            <View style={styles.modalActions}>
              <AppButton
                title="Cancel"
                variant="secondary"
                onPress={() => setCreateVisible(false)}
                style={styles.modalBtn}
              />
              <AppButton
                title="Create"
                loading={creating}
                onPress={handleCreateRoom}
                style={styles.modalBtn}
              />
            </View>
          </View>
        </View>
      </Modal>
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
  newBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  newBtnText: { fontSize: 12.5, fontWeight: '700' },
  listPad: { padding: 14, gap: 12 },
  roomCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    gap: 12,
  },
  roomIcon: {
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: 'center',
    justifyContent: 'center',
  },
  roomBody: { flex: 1 },
  roomName: { fontSize: 15, fontWeight: '700' },
  roomDesc: { fontSize: 12.5, marginTop: 2 },
  membersText: { fontSize: 11.5, fontWeight: '700', marginTop: 6 },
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
  },
  modalTitle: { fontSize: 17, fontWeight: '700', marginBottom: 14 },
  modalInput: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 46,
    fontSize: 14,
    marginBottom: 12,
  },
  modalActions: { flexDirection: 'row', gap: 10, marginTop: 4 },
  modalBtn: { flex: 1 },
});
