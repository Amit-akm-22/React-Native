import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Keyboard,
  Platform,
  Pressable,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useTheme } from '../../hooks/useTheme';

export default function MessageInput({
  value,
  onChangeText,
  onSend,
  onPressAttach,
  sending = false,
  disabled = false,
  placeholder = 'Type a message',
}) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const [keyboardVisible, setKeyboardVisible] = useState(false);
  const canSend = Boolean((value || '').trim()) && !sending && !disabled;

  useEffect(() => {
    const showEvent =
      Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent =
      Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';
    const showSub = Keyboard.addListener(showEvent, () =>
      setKeyboardVisible(true)
    );
    const hideSub = Keyboard.addListener(hideEvent, () =>
      setKeyboardVisible(false)
    );
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.cardBg,
          borderTopColor: colors.border,
          paddingBottom: keyboardVisible ? 8 : Math.max(insets.bottom, 10),
        },
      ]}
    >
      <Pressable
        onPress={onPressAttach}
        hitSlop={8}
        style={styles.attachBtn}
        accessibilityRole="button"
        accessibilityLabel="Attach"
      >
        <Icon name="paperclip" size={22} color={colors.primaryText} />
      </Pressable>

      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.secondaryText}
        multiline
        maxLength={4000}
        editable={!disabled}
        style={[
          styles.input,
          {
            backgroundColor: colors.inputBg,
            borderColor: colors.border,
            color: colors.primaryText,
          },
        ]}
      />

      <Pressable
        onPress={onSend}
        disabled={!canSend}
        style={[
          styles.sendBtn,
          {
            backgroundColor: canSend ? colors.primary : colors.disabledSendBg,
          },
        ]}
        accessibilityRole="button"
        accessibilityLabel="Send message"
      >
        {sending ? (
          <ActivityIndicator size="small" color="#FFFFFF" />
        ) : (
          <Icon
            name="send"
            size={18}
            color={canSend ? '#FFFFFF' : '#FFFFFF'}
          />
        )}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    borderTopWidth: 1,
    paddingHorizontal: 12,
    paddingTop: 10,
    gap: 10,
  },
  attachBtn: {
    height: 42,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 2,
  },
  input: {
    flex: 1,
    minHeight: 42,
    maxHeight: 112,
    borderRadius: 22,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 9,
    fontSize: 14,
  },
  sendBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
