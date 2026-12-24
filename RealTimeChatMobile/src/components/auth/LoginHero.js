import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, {
  Circle,
  Defs,
  LinearGradient,
  Path,
  Rect,
  Stop,
} from 'react-native-svg';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

const LOGIN_LOGO = require('../../assets/images/login-logo.png');

export default function LoginHero({
  surfaceBg = '#F3F7FF',
  title = 'PulseChat',
  tagline = 'Connect • Chat • Share',
  compact = false,
  onBack,
}) {
  const insets = useSafeAreaInsets();
  const [heroSize, setHeroSize] = useState({ width: 0, height: 0 });
  const entranceAnim = useRef(new Animated.Value(0)).current;
  const ringAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const entrance = Animated.parallel([
      Animated.timing(entranceAnim, {
        toValue: 1,
        duration: 650,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.spring(ringAnim, {
        toValue: 1,
        speed: 14,
        bounciness: 6,
        useNativeDriver: true,
      }),
    ]);

    entrance.start();

    return () => {
      entrance.stop();
    };
  }, [entranceAnim, ringAnim]);

  const bubbleTranslateY = entranceAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [12, 0],
  });

  const secondaryTranslateY = entranceAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [-10, 0],
  });

  const ringScale = ringAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.88, 1],
  });

  const ringOpacity = entranceAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 0.62],
  });

  const heroW = heroSize.width;
  const heroH = heroSize.height;
  const topPad = Math.max(insets.top + (compact ? 10 : 14), compact ? 22 : 28);

  return (
    <View
      onLayout={(e) => {
        const w = Math.ceil(e.nativeEvent.layout.width);
        const h = Math.ceil(e.nativeEvent.layout.height);
        if (w > 0 && h > 0 && (w !== heroSize.width || h !== heroSize.height)) {
          setHeroSize({ width: w, height: h });
        }
      }}
      style={[
        styles.heroContainer,
        compact && styles.heroCompact,
        {
          paddingTop: topPad,
        },
      ]}
    >
      {heroW > 0 && heroH > 0 ? (
        <View pointerEvents="none" style={StyleSheet.absoluteFill}>
          <Svg
            width={heroW}
            height={heroH}
            viewBox={`0 0 ${heroW} ${heroH}`}
          >
            <Defs>
              <LinearGradient id="heroBgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <Stop offset="0%" stopColor="#0639C9" />
                <Stop offset="55%" stopColor="#0866F5" />
                <Stop offset="100%" stopColor="#19BFFF" />
              </LinearGradient>
              <LinearGradient id="ribbonGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <Stop offset="0%" stopColor="#19BFFF" stopOpacity="0.24" />
                <Stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.06" />
              </LinearGradient>
            </Defs>

            <Rect x="0" y="0" width={heroW} height={heroH} fill="url(#heroBgGrad)" />

            {/* Soft decorative orbs and curved ribbon arcs */}
            <Circle
              cx={heroW * 0.14}
              cy={heroH * 0.24}
              r={heroW * 0.22}
              fill="#19BFFF"
              fillOpacity={0.14}
            />
            <Circle
              cx={heroW * 0.88}
              cy={heroH * 0.3}
              r={heroW * 0.26}
              fill="#FFFFFF"
              fillOpacity={0.08}
            />
            <Path
              d={`M -20 ${heroH * 0.68} Q ${heroW * 0.35} ${heroH * 0.42} ${
                heroW + 20
              } ${heroH * 0.62} L ${heroW + 20} ${heroH} L -20 ${heroH} Z`}
              fill="url(#ribbonGrad)"
            />

            {/* Subtle glowing dots */}
            <Circle cx={heroW * 0.16} cy={topPad + 22} r={3.5} fill="#19BFFF" fillOpacity={0.85} />
            <Circle cx={heroW * 0.22} cy={topPad + 66} r={2} fill="#FFFFFF" fillOpacity={0.65} />
            <Circle cx={heroW * 0.83} cy={topPad + 18} r={4} fill="#FFFFFF" fillOpacity={0.55} />
            <Circle cx={heroW * 0.77} cy={topPad + 72} r={2.5} fill="#19BFFF" fillOpacity={0.9} />

            {/* Bottom smooth curved transition into page surface */}
            <Path
              d={`M 0 ${heroH - 30} Q ${heroW * 0.5} ${heroH + 8} ${heroW} ${
                heroH - 30
              } L ${heroW} ${heroH} L 0 ${heroH} Z`}
              fill={surfaceBg}
            />
          </Svg>
        </View>
      ) : null}

      {/* Floating decorative mini chat bubbles (non-interactive) */}
      <Animated.View
        pointerEvents="none"
        style={[
          styles.floatingBubbleLeft,
          { top: topPad + 28, transform: [{ translateY: bubbleTranslateY }] },
        ]}
      >
        <Svg width={44} height={36} viewBox="0 0 44 36">
          <Path
            d="M8 4 H36 C40 4 42 6 42 10 V22 C42 26 40 28 36 28 H17 L10 34 V28 H8 C4 28 2 26 2 22 V10 C2 6 4 4 8 4 Z"
            fill="#FFFFFF"
            fillOpacity={0.18}
          />
          <Circle cx={15} cy={16} r={2.2} fill="#FFFFFF" fillOpacity={0.75} />
          <Circle cx={22} cy={16} r={2.2} fill="#FFFFFF" fillOpacity={0.75} />
          <Circle cx={29} cy={16} r={2.2} fill="#FFFFFF" fillOpacity={0.75} />
        </Svg>
      </Animated.View>

      <Animated.View
        pointerEvents="none"
        style={[
          styles.floatingBubbleRight,
          { top: topPad + 40, transform: [{ translateY: secondaryTranslateY }] },
        ]}
      >
        <Svg width={38} height={32} viewBox="0 0 38 32">
          <Path
            d="M6 3 H32 C35 3 36 5 36 8 V19 C36 22 35 24 32 24 H28 L30 29 L22 24 H6 C3 24 2 22 2 19 V8 C2 5 3 3 6 3 Z"
            fill="#19BFFF"
            fillOpacity={0.34}
          />
          <Circle cx={14} cy={13.5} r={2} fill="#FFFFFF" fillOpacity={0.85} />
          <Circle cx={24} cy={13.5} r={2} fill="#FFFFFF" fillOpacity={0.85} />
        </Svg>
      </Animated.View>

      {onBack ? (
        <Pressable
          onPress={onBack}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel="Go back"
          style={[styles.backBtn, { top: topPad }]}
        >
          <Icon name="arrow-left" size={20} color="#FFFFFF" />
        </Pressable>
      ) : null}

      {/* Center hero orbit + glossy logo */}
      <View style={styles.brandBlock}>
        <View style={[styles.orbitFrame, compact && styles.orbitFrameCompact]}>
          <Animated.View
            pointerEvents="none"
            style={[
              styles.outerGlowRing,
              compact && styles.outerGlowRingCompact,
              {
                opacity: ringOpacity,
                transform: [{ scale: ringScale }],
              },
            ]}
          />
          <View pointerEvents="none" style={styles.innerOrbitBackdrop}>
            <Svg
              width={compact ? 104 : 132}
              height={compact ? 90 : 114}
              viewBox="0 0 132 114"
            >
              <Circle
                cx={66}
                cy={57}
                r={52}
                stroke="#19BFFF"
                strokeOpacity={0.55}
                strokeWidth={1.5}
                strokeDasharray="6 5"
                fill="#FFFFFF"
                fillOpacity={0.1}
              />
              <Circle cx={116} cy={43} r={3.5} fill="#19BFFF" />
              <Circle cx={18} cy={74} r={2.5} fill="#FFFFFF" fillOpacity={0.9} />
            </Svg>
          </View>
          <Image
            source={LOGIN_LOGO}
            style={[styles.logoImage, compact && styles.logoImageCompact]}
            resizeMode="contain"
            accessibilityLabel="PulseChat logo"
          />
        </View>

        <Text style={[styles.brandTitle, compact && styles.brandTitleCompact]}>
          {title}
        </Text>

        <View style={styles.taglinePill}>
          <Text style={styles.taglineText}>{tagline}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  heroContainer: {
    position: 'relative',
    overflow: 'hidden',
    backgroundColor: '#0639C9',
    paddingBottom: 62,
    paddingHorizontal: 24,
    alignItems: 'center',
  },
  heroCompact: {
    paddingBottom: 50,
  },
  backBtn: {
    position: 'absolute',
    left: 18,
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.28)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 4,
  },
  floatingBubbleLeft: {
    position: 'absolute',
    left: 22,
  },
  floatingBubbleRight: {
    position: 'absolute',
    right: 24,
  },
  brandBlock: {
    alignItems: 'center',
  },
  orbitFrame: {
    width: 132,
    height: 114,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  orbitFrameCompact: {
    width: 104,
    height: 90,
    marginBottom: 4,
  },
  outerGlowRing: {
    position: 'absolute',
    width: 116,
    height: 116,
    borderRadius: 58,
    backgroundColor: 'rgba(25, 191, 255, 0.18)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.34)',
  },
  outerGlowRingCompact: {
    width: 92,
    height: 92,
    borderRadius: 46,
  },
  innerOrbitBackdrop: {
    position: 'absolute',
  },
  logoImage: {
    width: 108,
    height: 85,
  },
  logoImageCompact: {
    width: 84,
    height: 66,
  },
  brandTitle: {
    color: '#FFFFFF',
    fontSize: 30,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  brandTitleCompact: {
    fontSize: 25,
  },
  taglinePill: {
    marginTop: 7,
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.24)',
  },
  taglineText: {
    color: '#EBF4FF',
    fontSize: 12.5,
    fontWeight: '600',
    letterSpacing: 0.6,
  },
});
