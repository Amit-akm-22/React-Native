import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, {
  Circle,
  Defs,
  LinearGradient,
  Path,
  Stop,
} from 'react-native-svg';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

export default function LoginDecorativeFooter({ isDark = false }) {
  const shieldColor = isDark ? '#19BFFF' : '#0866F5';
  const textColor = isDark ? '#94A3B8' : '#667391';
  const pillBg = isDark ? '#141E30' : '#FFFFFF';
  const pillBorder = isDark ? '#253248' : '#DCE7FA';
  const bubbleColor = isDark ? '#1E3254' : '#DCE9FF';
  const secondaryBubbleColor = isDark ? '#172947' : '#E7F0FF';
  const dotPathColor = isDark ? '#3876C4' : '#85B6FA';

  return (
    <View style={styles.container}>
      <View pointerEvents="none" style={styles.illustrationWrap}>
        <Svg width={290} height={74} viewBox="0 0 290 74">
          <Defs>
            <LinearGradient id="planeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <Stop offset="0%" stopColor="#19BFFF" />
              <Stop offset="100%" stopColor="#0866F5" />
            </LinearGradient>
          </Defs>

          {/* Left pale floating chat bubble */}
          <Path
            d="M16 24 H54 C58 24 60 26 60 30 V44 C60 48 58 50 54 50 H30 L22 57 V50 H16 C12 50 10 48 10 44 V30 C10 26 12 24 16 24 Z"
            fill={bubbleColor}
          />
          <Circle cx={26} cy={37} r={2.3} fill="#0866F5" fillOpacity={0.5} />
          <Circle cx={35} cy={37} r={2.3} fill="#0866F5" fillOpacity={0.5} />
          <Circle cx={44} cy={37} r={2.3} fill="#0866F5" fillOpacity={0.5} />

          {/* Small center pale bubble */}
          <Path
            d="M134 46 H162 C165 46 167 48 167 51 V61 C167 64 165 66 162 66 H144 L139 71 V66 H134 C131 66 129 64 129 61 V51 C129 48 131 46 134 46 Z"
            fill={secondaryBubbleColor}
          />
          <Circle cx={143} cy={56} r={1.8} fill="#19BFFF" fillOpacity={0.65} />
          <Circle cx={153} cy={56} r={1.8} fill="#19BFFF" fillOpacity={0.65} />

          {/* Dotted curved flight path leading to paper airplane */}
          <Path
            d="M66 42 C 110 56, 165 18, 224 27"
            fill="none"
            stroke={dotPathColor}
            strokeWidth={2}
            strokeLinecap="round"
            strokeDasharray="3 6"
          />

          {/* Paper airplane illustration */}
          <Path
            d="M230 26 L268 12 L252 44 L242 32 Z"
            fill="url(#planeGrad)"
          />
          <Path
            d="M242 32 L268 12 L246 37 L244 45 Z"
            fill="#0639C9"
            fillOpacity={0.75}
          />
          <Circle cx={275} cy={18} r={2.5} fill="#19BFFF" fillOpacity={0.7} />
        </Svg>
      </View>

      <View
        style={[
          styles.securityBadge,
          { backgroundColor: pillBg, borderColor: pillBorder },
        ]}
      >
        <Icon name="shield-check-outline" size={16} color={shieldColor} />
        <Text style={[styles.securityText, { color: textColor }]}>
          Secure & Encrypted
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 8,
  },
  illustrationWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  securityBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
    marginTop: -4,
  },
  securityText: {
    fontSize: 12.5,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
});
