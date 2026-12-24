import React, { forwardRef, useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useTheme } from '../../hooks/useTheme';

const AuthInputField = forwardRef(function AuthInputField(
  {
    label,
    icon,
    error,
    rightIcon,
    onRightPress,
    rightAccessibilityLabel,
    containerStyle,
    onFocus,
    onBlur,
    ...inputProps
  },
  ref
) {
  const { isDark, colors } = useTheme();
  const [focused, setFocused] = useState(false);

  const labelColor = isDark ? colors.primaryText : '#101D3A';
  const subtitleColor = isDark ? colors.secondaryText : '#667391';
  const accentBlue = isDark ? colors.primary : '#0866F5';
  const errorColor = '#E53952';
  const inputBgDefault = isDark ? colors.inputBg : '#F7FAFF';
  const inputBgFocused = isDark ? colors.cardBg : '#FFFFFF';
  const inputBorderDefault = isDark ? colors.border : '#DCE5F5';
  const placeholderColor = isDark ? colors.secondaryText : '#8996B2';

  const borderColor = error
    ? errorColor
    : focused
    ? accentBlue
    : inputBorderDefault;

  const iconColor = error
    ? errorColor
    : focused
    ? accentBlue
    : subtitleColor;

  return (
    <View style={[styles.fieldGroup, containerStyle]}>
      <Text style={[styles.label, { color: labelColor }]}>{label}</Text>
      <View
        style={[
          styles.inputBox,
          {
            backgroundColor: focused ? inputBgFocused : inputBgDefault,
            borderColor,
          },
          focused && !error && styles.inputFocused,
        ]}
      >
        <Icon name={icon} size={20} color={iconColor} />
        <TextInput
          ref={ref}
          placeholderTextColor={placeholderColor}
          autoCorrect={false}
          onFocus={(e) => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            onBlur?.(e);
          }}
          style={[styles.input, { color: labelColor }]}
          {...inputProps}
        />
        {rightIcon ? (
          <Pressable
            onPress={onRightPress}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel={rightAccessibilityLabel || label}
          >
            <Icon
              name={rightIcon}
              size={20}
              color={focused ? accentBlue : subtitleColor}
            />
          </Pressable>
        ) : null}
      </View>
      {error ? <Text style={styles.errorText}>{error}</Text> : null}
    </View>
  );
});

export default AuthInputField;

const styles = StyleSheet.create({
  fieldGroup: {
    marginBottom: 14,
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 7,
  },
  inputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.2,
    borderRadius: 16,
    paddingHorizontal: 14,
    height: 54,
    gap: 10,
  },
  inputFocused: {
    borderWidth: 1.6,
    shadowColor: '#0866F5',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 2,
  },
  input: {
    flex: 1,
    fontSize: 14.5,
    paddingVertical: 0,
  },
  errorText: {
    color: '#E53952',
    fontSize: 12,
    marginTop: 5,
    fontWeight: '600',
  },
});
