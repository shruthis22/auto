import { Drawer } from 'expo-router/drawer';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { Ionicons } from '@expo/vector-icons';
import { DrawerContentScrollView, DrawerItemList } from '@react-navigation/drawer';
import { Image, StyleSheet, Text, View } from 'react-native';

// ─── Custom Drawer Content ────────────────────────────────────────────────────
function CustomDrawerContent(props: any) {
  return (
    <View style={{ flex: 1 }}>
      <DrawerContentScrollView {...props} contentContainerStyle={{ flexGrow: 1 }}>
        {/* Logo / Header */}
        <View style={drawerStyles.drawerHeader}>
          <Image
            source={require('../../assets/tharani-logo.png')}
            style={drawerStyles.drawerLogo}
            resizeMode="contain"
          />
          <Text style={drawerStyles.drawerTitle}>Tharani Cabs</Text>
          <Text style={drawerStyles.drawerSubtitle}>Invoice Manager</Text>
        </View>

        {/* Menu Items */}
        <DrawerItemList {...props} />
      </DrawerContentScrollView>

      {/* Powered by Isaii footer */}
      <View style={drawerStyles.footer}>
        <Text style={drawerStyles.poweredText}>Powered by</Text>
        <Image
          source={require('../../assets/logo-isaii.png')}
          style={drawerStyles.isaiLogo}
          resizeMode="contain"
        />
      </View>
    </View>
  );
}

const drawerStyles = StyleSheet.create({
  drawerHeader: {
    alignItems: 'center',
    paddingVertical: 24,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
    marginBottom: 8,
  },
  drawerLogo: {
    width: 80,
    height: 80,
    marginBottom: 10,
  },
  drawerTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#1F2937',
  },
  drawerSubtitle: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 2,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 24,
    paddingHorizontal: 20,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    gap: 12,
  },
  poweredText: {
    fontSize: 16,
    color: '#6B7280',
    fontWeight: '600',
  },
  isaiLogo: {
    width: 100,
    height: 40,
  },
});

// ─── Layout ───────────────────────────────────────────────────────────────────
export default function Layout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <Drawer
        drawerContent={(props) => <CustomDrawerContent {...props} />}
        screenOptions={{
          headerShown: false,
          drawerActiveTintColor: '#3B82F6',
          drawerInactiveTintColor: '#333',
          drawerLabelStyle: {
            marginLeft: -5,
            fontSize: 15,
          },
          drawerStyle: {
            width: 300,
          },
        }}
      >
        <Drawer.Screen
          name="home"
          options={{
            drawerLabel: 'Billing Home',
            title: 'Billing',
            drawerIcon: ({ color, size }) => (
              <Ionicons name="receipt-outline" size={size} color={color} />
            ),
          }}
        />

        <Drawer.Screen
          name="history"
          options={{
            drawerLabel: 'History',
            title: 'History',
            drawerIcon: ({ color, size }) => (
              <Ionicons name="archive-outline" size={size} color={color} />
            ),
            // @ts-ignore
            unmountOnBlur: true,
          }}
        />

        <Drawer.Screen
          name="upcoming-services"
          options={{ drawerItemStyle: { display: 'none' } }}
        />

        <Drawer.Screen
          name="pending-payments"
          options={{
            drawerLabel: 'Pending Payments',
            title: 'Pending Payments',
            drawerIcon: ({ color, size }) => (
              <Ionicons name="wallet-outline" size={size} color={color} />
            ),
          }}
        />

        <Drawer.Screen
          name="add"
          options={{ drawerItemStyle: { display: 'none' } }}
        />
      </Drawer>
    </GestureHandlerRootView>
  );
}