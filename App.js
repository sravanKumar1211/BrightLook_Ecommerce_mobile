import React, { useEffect } from 'react';
import { View, Text } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Provider, useDispatch, useSelector } from 'react-redux';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { store } from './src/store';
import { wakeServer } from './src/api';
import { hydrate } from './src/store/slices';
import { C } from './src/theme';
import { Toast, Loader } from './src/components/ui';
import { HomeScreen, CategoriesScreen, ListingScreen } from './src/screens/Browse';
import ProductScreen from './src/screens/Product';
import { CartScreen, CheckoutScreen } from './src/screens/Cart';
import { LoginScreen, AccountScreen, OrdersScreen, OrderDetailScreen, AddressesScreen, AddressFormScreen, WalletScreen } from './src/screens/Account';
import { PageScreen, FaqScreen, CalculatorScreen } from './src/screens/Info';
import {
  AdminLoginScreen, AdminHomeScreen, AdminOrdersScreen, AdminOrderDetailScreen, AdminProductsScreen, AdminInventoryScreen,
  AdminCustomersScreen, AdminCustomerDetailScreen, AdminReturnsScreen, AdminTicketsScreen, AdminCouponsScreen,
} from './src/screens/Admin';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const icon = (e) => ({ focused }) => <Text style={{ fontSize: 20, opacity: focused ? 1 : 0.55 }}>{e}</Text>;

function Tabs() {
  const count = useSelector((s) => s.cart.items.reduce((n, i) => n + i.qty, 0));
  return (
    <Tab.Navigator screenOptions={{ tabBarActiveTintColor: C.brand, tabBarInactiveTintColor: '#6b7780', tabBarStyle: { height: 62, paddingBottom: 8, paddingTop: 6, borderTopColor: C.line }, tabBarLabelStyle: { fontSize: 11, fontWeight: '600' }, headerStyle: { backgroundColor: C.nav }, headerTintColor: '#fff', headerTitleStyle: { fontWeight: '700' } }}>
      <Tab.Screen name="Home" component={HomeScreen} options={{ headerShown: false, tabBarIcon: icon('🏠'), tabBarButtonTestID: 'tab-home' }} />
      <Tab.Screen name="Categories" component={CategoriesScreen} options={{ tabBarIcon: icon('🗂️'), tabBarButtonTestID: 'tab-categories' }} />
      <Tab.Screen name="Cart" component={CartScreen} options={{ tabBarIcon: icon('🛒'), tabBarBadge: count || undefined, tabBarButtonTestID: 'tab-cart' }} />
      <Tab.Screen name="Account" component={AccountScreen} options={{ tabBarIcon: icon('👤'), tabBarButtonTestID: 'tab-account' }} />
    </Tab.Navigator>
  );
}

function Root() {
  const dispatch = useDispatch();
  const ready = useSelector((s) => s.auth.ready);
  useEffect(() => { wakeServer(); dispatch(hydrate()); }, [dispatch]);
  if (!ready) return <View style={{ flex: 1, justifyContent: 'center' }}><Loader /></View>;
  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerStyle: { backgroundColor: C.nav2 }, headerTintColor: '#fff', headerTitleStyle: { fontWeight: '700' }, contentStyle: { backgroundColor: C.bg } }}>
        <Stack.Screen name="Tabs" component={Tabs} options={{ headerShown: false }} />
        <Stack.Screen name="Collection" component={ListingScreen} options={{ title: 'Products' }} />
        <Stack.Screen name="Search" component={ListingScreen} options={{ title: 'Search' }} />
        <Stack.Screen name="Product" component={ProductScreen} options={{ title: 'Product' }} />
        <Stack.Screen name="Checkout" component={CheckoutScreen} />
        <Stack.Screen name="Login" component={LoginScreen} options={{ title: 'Login' }} />
        <Stack.Screen name="Orders" component={OrdersScreen} options={{ title: 'My Orders' }} />
        <Stack.Screen name="OrderDetail" component={OrderDetailScreen} options={{ title: 'Order' }} />
        <Stack.Screen name="Addresses" component={AddressesScreen} options={{ title: 'Saved Addresses' }} />
        <Stack.Screen name="AddressForm" component={AddressFormScreen} options={{ title: 'Address' }} />
        <Stack.Screen name="Wallet" component={WalletScreen} options={{ title: 'Wallet' }} />
        <Stack.Screen name="Calculator" component={CalculatorScreen} options={{ title: 'Cost Calculator' }} />
        <Stack.Screen name="Faq" component={FaqScreen} options={{ title: 'FAQ' }} />
        <Stack.Screen name="Page" component={PageScreen} />
        <Stack.Screen name="AdminLogin" component={AdminLoginScreen} options={{ title: 'Admin login' }} />
        <Stack.Screen name="AdminHome" component={AdminHomeScreen} options={{ title: 'Admin Panel' }} />
        <Stack.Screen name="AdminOrders" component={AdminOrdersScreen} options={{ title: 'Orders' }} />
        <Stack.Screen name="AdminOrderDetail" component={AdminOrderDetailScreen} options={{ title: 'Order' }} />
        <Stack.Screen name="AdminProducts" component={AdminProductsScreen} options={{ title: 'Products' }} />
        <Stack.Screen name="AdminInventory" component={AdminInventoryScreen} options={{ title: 'Inventory' }} />
        <Stack.Screen name="AdminCustomers" component={AdminCustomersScreen} options={{ title: 'Customers' }} />
        <Stack.Screen name="AdminCustomerDetail" component={AdminCustomerDetailScreen} options={{ title: 'Customer' }} />
        <Stack.Screen name="AdminReturns" component={AdminReturnsScreen} options={{ title: 'Returns & Refunds' }} />
        <Stack.Screen name="AdminTickets" component={AdminTicketsScreen} options={{ title: 'Support Tickets' }} />
        <Stack.Screen name="AdminCoupons" component={AdminCouponsScreen} options={{ title: 'Coupons' }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <Provider store={store}>
      <SafeAreaProvider>
        <StatusBar style="light" />
        <Root />
        <Toast />
      </SafeAreaProvider>
    </Provider>
  );
}
