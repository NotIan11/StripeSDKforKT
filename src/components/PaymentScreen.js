import {
  useStripe
} from '@stripe/stripe-react-native';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

const PaymentScreen = () => {
  const { initPaymentSheet, presentPaymentSheet } = useStripe();
  const [loading, setLoading] = useState(false);
  const [selectedAmount, setSelectedAmount] = useState(50);
  const [customAmount, setCustomAmount] = useState('');

  const presetAmounts = [10, 25, 50, 100];

  // Format input to dollars and cents
  const formatCurrency = (text) => {
    // Remove all non-numeric characters
    const numericValue = text.replace(/[^0-9]/g, '');
    
    if (numericValue === '') return '';
    
    // Convert to number and divide by 100 to get dollars
    const dollars = parseInt(numericValue) / 100;
    
    // Format to 2 decimal places
    return dollars.toFixed(2);
  };

  // Parse the formatted amount back to a number
  const parseAmount = (formattedText) => {
    if (!formattedText) return 0;
    return parseFloat(formattedText);
  };

  // This function would typically call your backend to create a payment intent
  const createPaymentIntent = async (amount) => {
    try {
      // Replace this URL with your actual backend endpoint
      const response = await fetch('https://your-backend.com/create-payment-intent', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount: Math.round(amount * 100), // Convert to cents
          currency: 'usd',
        }),
      });

      const { clientSecret } = await response.json();
      return clientSecret;
    } catch (error) {
      console.error('Error creating payment intent:', error);
      throw error;
    }
  };

  const handlePayment = async () => {
    const amount = customAmount ? parseAmount(customAmount) : selectedAmount;
    
    if (!amount || amount <= 0) {
      Alert.alert('Error', 'Please enter a valid amount');
      return;
    }

    setLoading(true);
    try {
      // Get the client secret from your backend
      const clientSecret = await createPaymentIntent(amount);

      // Initialize the payment sheet
      const { error: initError } = await initPaymentSheet({
        merchantDisplayName: 'Your App Name', // Replace with your app name
        paymentIntentClientSecret: clientSecret,
        returnURL: 'your-app-scheme://stripe-redirect', // Replace with your app scheme
      });

      if (initError) {
        Alert.alert('Error', initError.message);
        return;
      }

      // Present the payment sheet
      const { error: presentError } = await presentPaymentSheet();

      if (presentError) {
        Alert.alert('Error', presentError.message);
      } else {
        Alert.alert('Success', 'Payment completed successfully!');
      }
    } catch (error) {
      Alert.alert('Error', 'Something went wrong. Please try again.');
      console.error('Payment error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAmountSelect = (amount) => {
    setSelectedAmount(amount);
    setCustomAmount(''); // Clear custom amount when preset is selected
  };

  const handleCustomAmountChange = (text) => {
    const formatted = formatCurrency(text);
    setCustomAmount(formatted);
    setSelectedAmount(0); // Clear preset selection
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Add Funds to Wallet</Text>
        
        {/* Select Amount Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Select Amount</Text>
          <View style={styles.amountGrid}>
            {presetAmounts.map((amount) => (
              <TouchableOpacity
                key={amount}
                style={[
                  styles.amountButton,
                  selectedAmount === amount && styles.amountButtonSelected
                ]}
                onPress={() => handleAmountSelect(amount)}
              >
                <Text style={[
                  styles.amountButtonText,
                  selectedAmount === amount && styles.amountButtonTextSelected
                ]}>
                  ${amount}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
          
          {/* Custom Amount Input */}
          <View style={styles.customAmountContainer}>
            <Text style={styles.customAmountLabel}>$ Custom amount</Text>
            <TextInput
              style={styles.customAmountInput}
              value={customAmount}
              onChangeText={handleCustomAmountChange}
              placeholder="0.00"
              keyboardType="numeric"
              editable={!loading}
            />
          </View>
        </View>

        {/* Add Funds Button */}
        <TouchableOpacity
          style={[styles.addFundsButton, loading && styles.addFundsButtonDisabled]}
          onPress={handlePayment}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#ffffff" />
          ) : (
            <>
              <Text style={styles.addFundsButtonText}>Add Funds</Text>
            </>
          )}
        </TouchableOpacity>

        <Text style={styles.disclaimer}>
          This is a demo app. Replace the placeholder values with your actual Stripe configuration.
        </Text>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  content: {
    flex: 1,
    padding: 20,
    paddingTop: 40,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 40,
    color: '#333333',
  },
  section: {
    marginBottom: 40,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 20,
    color: '#333333',
  },
  amountGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  amountButton: {
    width: '48%',
    backgroundColor: '#ffffff',
    borderWidth: 2,
    borderColor: '#e1e5e9',
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    marginBottom: 12,
  },
  amountButtonSelected: {
    backgroundColor: '#FA4616', // UF Orange
    borderColor: '#FA4616',
  },
  amountButtonText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333333',
  },
  amountButtonTextSelected: {
    color: '#ffffff',
  },
  customAmountContainer: {
    marginTop: 10,
  },
  customAmountLabel: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 10,
    color: '#333333',
  },
  customAmountInput: {
    borderWidth: 2,
    borderColor: '#e1e5e9',
    borderRadius: 12,
    padding: 15,
    fontSize: 18,
    backgroundColor: '#ffffff',
  },
  addFundsButton: {
    backgroundColor: '#0021A5', // UF Blue
    padding: 20,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  addFundsButtonDisabled: {
    backgroundColor: '#cccccc',
  },
  addFundsButtonText: {
    color: '#ffffff',
    fontSize: 20,
    fontWeight: '700',
  },
  disclaimer: {
    fontSize: 12,
    color: '#666666',
    textAlign: 'center',
    lineHeight: 18,
  },
});

export default PaymentScreen;
