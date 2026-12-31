import { Ionicons } from '@expo/vector-icons';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import HomeScreen from '../screens/HomeScreen';
import FeedbackListScreen from '../screens/FeedbackListScreen';
import ProfileScreen from '../screens/ProfileScreen';
import CustomerStack from './CustomerStack';
import ViewingStack from './ViewingStack';
import { colors } from '../theme/colors';
import { font } from '../theme/spacing';

const Tab = createBottomTabNavigator();

// Icon có sẵn trong Expo, không cần cài thêm. [icon khi chọn, icon khi không chọn]
const ICONS = {
  Home: ['home', 'home-outline'],
  Customers: ['people', 'people-outline'],
  Viewings: ['calendar', 'calendar-outline'],
  Feedback: ['chatbubbles', 'chatbubbles-outline'],
  Profile: ['person-circle', 'person-circle-outline'],
};

export default function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.spruce,
        tabBarInactiveTintColor: colors.inkSoft,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.line,
          height: 64,
          paddingTop: 6,
          paddingBottom: 8,
        },
        tabBarLabelStyle: { fontFamily: font.medium, fontSize: 11.5 },
        tabBarIcon: ({ color, focused }) => {
          const [chon, khongChon] = ICONS[route.name];
          return <Ionicons name={focused ? chon : khongChon} size={22} color={color} />;
        },
      })}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{ title: 'Tổng quan', tabBarLabel: 'Tổng quan' }}
      />
      <Tab.Screen
        name="Customers"
        component={CustomerStack}
        options={{ title: 'Khách hàng', tabBarLabel: 'Khách' }}
      />
      <Tab.Screen
        name="Viewings"
        component={ViewingStack}
        options={{ title: 'Lịch xem', tabBarLabel: 'Lịch xem' }}
      />
      <Tab.Screen
        name="Feedback"
        component={FeedbackListScreen}
        options={{
          title: 'Phản hồi',
          tabBarLabel: 'Phản hồi',
          headerShown: true,
          headerTitle: 'Nhật ký phản hồi',
          headerStyle: { backgroundColor: colors.surface },
          headerTintColor: colors.ink,
          headerTitleStyle: { fontFamily: font.bold },
        }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{ title: 'Cá nhân', tabBarLabel: 'Cá nhân' }}
      />
    </Tab.Navigator>
  );
}