import React from 'react';
import { StatusBar, StyleSheet, Text, View } from 'react-native';
import { DefaultTheme, DarkTheme, NavigationContainer } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import Loading from '../components/common/Loading';
import { useAuth } from '../hooks/useAuth';
import { useTheme } from '../hooks/useTheme';
import AuthNavigator from './AuthNavigator';
import MainNavigator from './MainNavigator';

export default function AppNavigator() {
  const { isBootstrapping, isAuthenticated } = useAuth();
  const { isDark, colors } = useTheme();

  if (isBootstrapping) {
    return (
      <View style={[styles.splash, { backgroundColor: colors.mainBg }]}>
        <StatusBar
          barStyle={isDark ? 'light-content' : 'dark-content'}
          backgroundColor={colors.mainBg}
        />
        <View style={[styles.logoBox, { backgroundColor: colors.primary }]}>
          <Icon name="chat-processing-outline" size={44} color="#FFFFFF" />
        </View>
        <Text style={[styles.brandTitle, { color: colors.primaryText }]}>
          RealTimeChat
        </Text>
        <Loading message="Restoring secure session..." />
      </View>
    );
  }

  const navTheme = {
    ...(isDark ? DarkTheme : DefaultTheme),
    colors: {
      ...(isDark ? DarkTheme.colors : DefaultTheme.colors),
      background: colors.mainBg,
      card: colors.cardBg,
      text: colors.primaryText,
      border: colors.border,
      primary: colors.primary,
    },
  };

  return (
    <>
      <StatusBar
        barStyle={isDark ? 'light-content' : 'dark-content'}
        backgroundColor={colors.mainBg}
      />
      <NavigationContainer theme={navTheme}>
        {isAuthenticated ? <MainNavigator /> : <AuthNavigator />}
      </NavigationContainer>
    </>
  );
}

const styles = StyleSheet.create({
  splash: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  logoBox: {
    width: 82,
    height: 82,
    borderRadius: 41,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  brandTitle: {
    fontSize: 22,
    fontWeight: '800',
    marginBottom: 8,
  },
});
