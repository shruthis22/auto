import { useEffect, useState } from 'react';
import { View, ActivityIndicator } from 'react-native';
import { useRouter, useRootNavigationState } from 'expo-router';
import { useSelector } from 'react-redux';

export default function Index() {
  const router = useRouter();
  const rootNavigationState = useRootNavigationState();
  const isAuthenticated = useSelector((state: any) => state.auth.isAuthenticated);

  useEffect(() => {
    if (!rootNavigationState?.key) return;

    // A small timeout ensures the router is fully mounted and ready to replace
    const timer = setTimeout(() => {
      if (isAuthenticated) {
        router.replace('/(drawer)/home');
      } else {
        router.replace('/Login');
      }
    }, 100);

    return () => clearTimeout(timer);
  }, [isAuthenticated, rootNavigationState?.key]);

  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
      <ActivityIndicator size="large" color="#3B82F6" />
    </View>
  );
}