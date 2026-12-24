import { useEffect, useState } from 'react';
import { Keyboard, Platform } from 'react-native';

/**
 * Tracks keyboard height on Android 15+ (API 35+) where edge-to-edge mode
 * disables native adjustResize, without using KeyboardAvoidingView padding
 * that conflicts with adjustResize on older Android versions.
 */
export function useKeyboardSpacer() {
  const [keyboardSpacer, setKeyboardSpacer] = useState(0);

  useEffect(() => {
    if (Platform.OS !== 'android' || Number(Platform.Version) < 35) {
      return undefined;
    }
    const showSub = Keyboard.addListener('keyboardDidShow', (e) => {
      setKeyboardSpacer(e?.endCoordinates?.height || 0);
    });
    const hideSub = Keyboard.addListener('keyboardDidHide', () => {
      setKeyboardSpacer(0);
    });
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  return keyboardSpacer;
}
