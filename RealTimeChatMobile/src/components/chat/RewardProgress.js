import React, { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useTheme } from '../../hooks/useTheme';

export default function RewardProgress({
  rewardProgress,
  otherUsername = 'user',
  onClaimBonus,
}) {
  const { colors } = useTheme();
  const [bannerSize, setBannerSize] = useState({ width: 0, height: 0 });
  const target = rewardProgress?.targetPerUser || 10;
  const youCount = Math.min(target, rewardProgress?.youCount || 0);
  const otherCount = Math.min(
    target,
    typeof rewardProgress?.otherCount === 'number'
      ? rewardProgress.otherCount
      : 0
  );
  const remaining =
    typeof rewardProgress?.remainingChats === 'number'
      ? rewardProgress.remainingChats
      : Math.max(0, target - youCount) + Math.max(0, target - otherCount);
  const bonusPoints = rewardProgress?.bonusPoints || 10;
  const isEligible = Boolean(rewardProgress?.isEligible);
  const isClaimed = Boolean(rewardProgress?.isClaimed);

  const youPct = Math.round((youCount / target) * 100);
  const otherPct = Math.round((otherCount / target) * 100);

  const bannerHeadline = isClaimed
    ? `Earned +${bonusPoints} Pts bonus!`
    : isEligible
    ? `Ready to claim +${bonusPoints} Pts!`
    : `${remaining} more chats to earn ${bonusPoints} Pts`;

  const handlePressBonus = () => {
    if (isClaimed) {
      Alert.alert('Bonus Claimed', 'You have already claimed this chat bonus.');
      return;
    }
    if (!isEligible) {
      Alert.alert(
        'Reward Progress',
        `Send and receive at least ${target} messages each in this conversation to unlock +${bonusPoints} Pts.`
      );
      return;
    }
    onClaimBonus?.();
  };

  return (
    <View
      style={[
        styles.wrapper,
        {
          backgroundColor: colors.cardBg,
          borderColor: colors.border,
          shadowColor: colors.shadow,
        },
      ]}
    >
      <View
        onLayout={(e) => {
          const { width, height } = e.nativeEvent.layout;
          const roundedW = Math.ceil(width);
          const roundedH = Math.ceil(height);
          if (
            roundedW > 0 &&
            roundedH > 0 &&
            (bannerSize.width !== roundedW || bannerSize.height !== roundedH)
          ) {
            setBannerSize({ width: roundedW, height: roundedH });
          }
        }}
        style={[
          styles.banner,
          { backgroundColor: colors.bannerDarkBlue },
        ]}
      >
        {bannerSize.width > 0 && bannerSize.height > 0 ? (
          <View pointerEvents="none" style={styles.svgWrap}>
            <Svg
              width={bannerSize.width + 4}
              height={bannerSize.height + 4}
              viewBox={`0 0 ${bannerSize.width + 4} ${bannerSize.height + 4}`}
            >
              <Defs>
                <LinearGradient id="rewardGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <Stop offset="0%" stopColor={colors.bannerDarkBlue} />
                  <Stop offset="100%" stopColor={colors.bannerBrightBlue} />
                </LinearGradient>
              </Defs>
              <Rect
                x="0"
                y="0"
                width={bannerSize.width + 4}
                height={bannerSize.height + 4}
                fill="url(#rewardGrad)"
              />
            </Svg>
          </View>
        ) : null}

        <View style={styles.bannerContent}>
          <View style={[styles.goldCoin, { backgroundColor: colors.rewardGold }]}>
            <Icon name="star" size={18} color="#92400E" />
          </View>

          <View style={styles.bannerTextWrap}>
            <Text numberOfLines={1} style={styles.bannerTitle}>
              {bannerHeadline}
            </Text>
            <Text numberOfLines={2} style={styles.bannerSubtitle}>
              Complete {target} chats each to unlock bonus
            </Text>
          </View>

          <Pressable
            onPress={handlePressBonus}
            style={[
              styles.bonusPill,
              {
                backgroundColor: isClaimed
                  ? '#475569'
                  : colors.successGreen,
                opacity: isEligible || isClaimed ? 1 : 0.92,
              },
            ]}
          >
            <Text style={styles.bonusPillText}>
              {isClaimed ? 'Claimed' : `+${bonusPoints} Pts`}
            </Text>
          </Pressable>
        </View>
      </View>

      <View
        style={[
          styles.progressRow,
          { backgroundColor: colors.cardBg },
        ]}
      >
        <View style={styles.progressCol}>
          <View style={styles.progressLabelRow}>
            <Text style={[styles.colLabel, { color: colors.primaryText }]}>
              You
            </Text>
            <Text style={[styles.colCount, { color: colors.bannerDarkBlue }]}>
              {youCount}/{target}
            </Text>
          </View>
          <View style={[styles.track, { backgroundColor: colors.border }]}>
            <View
              style={[
                styles.fill,
                {
                  width: `${youPct}%`,
                  backgroundColor: colors.primary,
                },
              ]}
            />
          </View>
        </View>

        <View style={styles.progressCol}>
          <View style={styles.progressLabelRow}>
            <Text
              numberOfLines={1}
              style={[styles.colLabel, { color: colors.primaryText }]}
            >
              @{otherUsername}
            </Text>
            <Text style={[styles.colCount, { color: colors.successGreen }]}>
              {otherCount}/{target}
            </Text>
          </View>
          <View style={[styles.track, { backgroundColor: colors.border }]}>
            <View
              style={[
                styles.fill,
                {
                  width: `${otherPct}%`,
                  backgroundColor: colors.successGreen,
                },
              ]}
            />
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginHorizontal: 14,
    marginTop: 10,
    borderRadius: 16,
    borderWidth: 1,
    overflow: 'hidden',
    elevation: 3,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 5,
  },
  banner: {
    position: 'relative',
  },
  svgWrap: {
    position: 'absolute',
    top: -2,
    left: -2,
    right: -2,
    bottom: -2,
  },
  bannerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 13,
    paddingVertical: 13,
    gap: 10,
  },
  goldCoin: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 2,
    borderColor: '#FDE68A',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bannerTextWrap: {
    flex: 1,
    minWidth: 0,
  },
  bannerTitle: {
    color: '#FFFFFF',
    fontSize: 13.5,
    fontWeight: '800',
    lineHeight: 18,
  },
  bannerSubtitle: {
    color: '#DCEAFF',
    fontSize: 11,
    lineHeight: 15,
    marginTop: 2,
  },
  bonusPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  bonusPillText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },
  progressRow: {
    flexDirection: 'row',
    paddingHorizontal: 14,
    paddingVertical: 10,
    gap: 16,
  },
  progressCol: {
    flex: 1,
  },
  progressLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 5,
    gap: 4,
  },
  colLabel: {
    fontSize: 12,
    fontWeight: '700',
    flexShrink: 1,
  },
  colCount: {
    fontSize: 12,
    fontWeight: '800',
  },
  track: {
    height: 4,
    borderRadius: 2,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 2,
  },
});
