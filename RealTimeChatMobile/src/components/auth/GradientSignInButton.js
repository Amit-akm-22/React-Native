import React, { useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

export default function GradientSignInButton({
  title = 'Sign In',
  onPress,
  loading = false,
  disabled = false,
  style,
}) {
  const [btnSize, setBtnSize] = useState({ width: 0, height: 0 });
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const isDisabled = disabled || loading;

  const animatePress = (toValue) => {
    Animated.spring(scaleAnim, {
      toValue,
      useNativeDriver: true,
      speed: 28,
      bounciness: 4,
    }).start();
  };

  return (
    <Animated.View
      style={[
        styles.shadowWrap,
        { transform: [{ scale: scaleAnim }] },
        style,
      ]}
    >
      <Pressable
        onPress={onPress}
        onPressIn={() => {
          if (!isDisabled) animatePress(0.975);
        }}
        onPressOut={() => animatePress(1)}
        disabled={isDisabled}
        onLayout={(e) => {
          const w = Math.ceil(e.nativeEvent.layout.width);
          const h = Math.ceil(e.nativeEvent.layout.height);
          if (w > 0 && h > 0 && (w !== btnSize.width || h !== btnSize.height)) {
            setBtnSize({ width: w, height: h });
          }
        }}
        accessibilityRole="button"
        accessibilityLabel={title}
        style={[
          styles.buttonSurface,
          isDisabled && styles.disabledOpacity,
        ]}
      >
        {btnSize.width > 0 && btnSize.height > 0 ? (
          <View pointerEvents="none" style={StyleSheet.absoluteFill}>
            <Svg
              width={btnSize.width}
              height={btnSize.height}
              viewBox={`0 0 ${btnSize.width} ${btnSize.height}`}
            >
              <Defs>
                <LinearGradient id="signInGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <Stop offset="0%" stopColor="#0866F5" />
                  <Stop offset="55%" stopColor="#0639C9" />
                  <Stop offset="100%" stopColor="#0866F5" />
                </LinearGradient>
                <LinearGradient id="signInSheen" x1="0%" y1="0%" x2="0%" y2="100%">
                  <Stop offset="0%" stopColor="#19BFFF" stopOpacity="0.34" />
                  <Stop offset="100%" stopColor="#0639C9" stopOpacity="0" />
                </LinearGradient>
              </Defs>
              <Rect
                x="0"
                y="0"
                width={btnSize.width}
                height={btnSize.height}
                fill="url(#signInGrad)"
              />
              <Rect
                x="0"
                y="0"
                width={btnSize.width}
                height={btnSize.height * 0.55}
                fill="url(#signInSheen)"
              />
            </Svg>
          </View>
        ) : null}

        <View style={styles.contentRow}>
          {loading ? (
            <ActivityIndicator size="small" color="#FFFFFF" />
          ) : (
            <>
              <Text style={styles.label}>{title}</Text>
              <Icon name="arrow-right" size={20} color="#FFFFFF" />
            </>
          )}
        </View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  shadowWrap: {
    borderRadius: 18,
    shadowColor: '#0866F5',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 14,
    elevation: 6,
  },
  buttonSurface: {
    width: '100%',
    height: 60,
    borderRadius: 18,
    backgroundColor: '#0866F5',
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabledOpacity: {
    opacity: 0.78,
  },
  contentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  label: {
    color: '#FFFFFF',
    fontSize: 16.5,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
});
