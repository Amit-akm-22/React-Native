import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { useTheme } from '../../hooks/useTheme';

function DefaultAvatarGraphic({ size }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64">
      <Circle cx="32" cy="32" r="32" fill="#F59E0B" />
      <Circle cx="32" cy="32" r="30" fill="#FBBF24" />
      <Path
        d="M11 54 C14 40 24 36 32 36 C40 36 50 40 53 54 A30 30 0 0 1 11 54 Z"
        fill="#6366F1"
      />
      <Circle cx="32" cy="24" r="10.5" fill="#FDBA74" />
      <Path
        d="M21.5 24 C21.5 17 26 13.5 32 13.5 C38 13.5 42.5 17 42.5 24 C42.5 19.8 38 18 32 18 C26 18 21.5 19.8 21.5 24 Z"
        fill="#F97316"
      />
    </Svg>
  );
}

export default function Avatar({
  uri,
  size = 44,
  isOnline = false,
  showOnlineStatus = false,
  progressPercent = null,
}) {
  const { colors } = useTheme();
  const hasProgress = typeof progressPercent === 'number';
  const outerSize = hasProgress ? size + 8 : size;
  const radius = (outerSize - 3) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = hasProgress ? Math.max(0, Math.min(100, progressPercent)) : 0;
  const strokeDashoffset = circumference * (1 - clamped / 100);

  return (
    <View
      style={[
        styles.wrapper,
        { width: outerSize, height: outerSize },
      ]}
    >
      {hasProgress ? (
        <Svg
          width={outerSize}
          height={outerSize}
          style={StyleSheet.absoluteFill}
        >
          <Circle
            cx={outerSize / 2}
            cy={outerSize / 2}
            r={radius}
            stroke={colors.border}
            strokeWidth={2.5}
            fill="none"
          />
          <Circle
            cx={outerSize / 2}
            cy={outerSize / 2}
            r={radius}
            stroke={colors.successGreen}
            strokeWidth={2.5}
            fill="none"
            strokeDasharray={`${circumference} ${circumference}`}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            transform={`rotate(-90 ${outerSize / 2} ${outerSize / 2})`}
          />
        </Svg>
      ) : null}

      <View
        style={[
          styles.avatarCircle,
          {
            width: size,
            height: size,
            borderRadius: size / 2,
          },
        ]}
      >
        {uri ? (
          <Image
            source={{ uri }}
            style={{ width: size, height: size, borderRadius: size / 2 }}
            resizeMode="cover"
          />
        ) : (
          <DefaultAvatarGraphic size={size} />
        )}
      </View>

      {hasProgress ? (
        <View
          style={[
            styles.percentBadge,
            { backgroundColor: colors.successGreen, borderColor: colors.mainBg },
          ]}
        >
          <Text style={styles.percentText}>{Math.round(clamped)}%</Text>
        </View>
      ) : null}

      {showOnlineStatus && isOnline ? (
        <View
          style={[
            styles.onlineDot,
            {
              backgroundColor: colors.successGreen,
              borderColor: colors.mainBg,
            },
          ]}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarCircle: {
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  percentBadge: {
    position: 'absolute',
    top: -3,
    right: -4,
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 9,
    borderWidth: 1.5,
  },
  percentText: {
    color: '#FFFFFF',
    fontSize: 8.5,
    fontWeight: '800',
  },
  onlineDot: {
    position: 'absolute',
    bottom: 1,
    right: 1,
    width: 11,
    height: 11,
    borderRadius: 5.5,
    borderWidth: 2,
  },
});
