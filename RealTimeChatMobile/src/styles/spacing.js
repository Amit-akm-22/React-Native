import { Dimensions } from 'react-native';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const BASE_WIDTH = 390;

/**
 * Proportionally scales spacing/sizes across small, standard, and large Android phones.
 */
export function scale(size) {
  const ratio = Math.min(1.18, Math.max(0.86, SCREEN_WIDTH / BASE_WIDTH));
  return Math.round(size * ratio);
}

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  cardRadius: 16,
  sectionRadius: 22,
  pillRadius: 999,
};
