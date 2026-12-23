import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import ChatDashboardScreen from '../screens/dashboard/ChatDashboardScreen';
import ConversationScreen from '../screens/chat/ConversationScreen';
import UsersScreen from '../screens/users/UsersScreen';
import RoomsScreen from '../screens/rooms/RoomsScreen';
import ProfileScreen from '../screens/profile/ProfileScreen';
import { createInfoTabScreen } from '../screens/tabs/InfoTabScreens';

const Stack = createNativeStackNavigator();

const HomeTabScreen = createInfoTabScreen('Home');
const TasksTabScreen = createInfoTabScreen('Tasks');
const PromoteTabScreen = createInfoTabScreen('Promote');
const SocialTabScreen = createInfoTabScreen('Social');
const LeaderBoardTabScreen = createInfoTabScreen('LeaderBoard');

export default function MainNavigator() {
  return (
    <Stack.Navigator
      initialRouteName="Chat"
      screenOptions={{ headerShown: false, animation: 'fade' }}
    >
      <Stack.Screen name="Chat" component={ChatDashboardScreen} />
      <Stack.Screen name="Home" component={HomeTabScreen} />
      <Stack.Screen name="Tasks" component={TasksTabScreen} />
      <Stack.Screen name="Promote" component={PromoteTabScreen} />
      <Stack.Screen name="Social" component={SocialTabScreen} />
      <Stack.Screen name="LeaderBoard" component={LeaderBoardTabScreen} />
      <Stack.Screen
        name="Conversation"
        component={ConversationScreen}
        options={{ animation: 'slide_from_right' }}
      />
      <Stack.Screen
        name="Users"
        component={UsersScreen}
        options={{ animation: 'slide_from_right' }}
      />
      <Stack.Screen
        name="Rooms"
        component={RoomsScreen}
        options={{ animation: 'slide_from_right' }}
      />
      <Stack.Screen
        name="Profile"
        component={ProfileScreen}
        options={{ animation: 'slide_from_right' }}
      />
    </Stack.Navigator>
  );
}
