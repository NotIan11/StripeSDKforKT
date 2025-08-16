import React from 'react';
import { StripeProvider } from '@stripe/stripe-react-native';
import { SafeAreaView, StatusBar, StyleSheet } from 'react-native';
import PaymentScreen from './src/components/PaymentScreen';

// Replace these with your actual Stripe publishable key
const STRIPE_PUBLISHABLE_KEY = 'pk_test_your_publishable_key_here';

const App = () => {
  return (
    <StripeProvider publishableKey={STRIPE_PUBLISHABLE_KEY}>
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />
        <PaymentScreen />
      </SafeAreaView>
    </StripeProvider>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
});

export default App;
