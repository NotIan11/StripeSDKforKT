# Stripe Payment Demo App

A React Native mobile app with Stripe payment integration, built using Expo.

##  Quick Start

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Start the development server**
   ```bash
   npx expo start
   ```

3. **Run on device/simulator**
   - Press `i` for iOS simulator
   - Press `a` for Android emulator
   - Scan QR code with Expo Go app on your phone

##  Stripe Integration Guide

### Prerequisites
- Stripe account (create one at [stripe.com](https://stripe.com))
- Backend server (Node.js/Express recommended)
- Domain for webhook endpoints (ngrok for development)

---

## 🖥️ Backend Setup (Required)

### Step 1: Create Backend Directory
```bash
mkdir stripe-backend
cd stripe-backend
npm init -y
npm install express stripe cors dotenv
```

### Step 2: Create Environment File
Create `.env` file in your backend directory:
```env
STRIPE_SECRET_KEY=sk_test_your_secret_key_here
STRIPE_PUBLISHABLE_KEY=pk_test_your_publishable_key_here
WEBHOOK_SECRET=whsec_your_webhook_secret_here
PORT=3000
```

### Step 3: Create Express Server
Create `server.js` in your backend directory:

```javascript
const express = require('express');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const cors = require('cors');
require('dotenv').config();

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Create Payment Intent
app.post('/create-payment-intent', async (req, res) => {
  try {
    const { amount, currency = 'usd' } = req.body;

    if (!amount || amount <= 0) {
      return res.status(400).json({ error: 'Invalid amount' });
    }

    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(amount * 100), // Convert to cents
      currency: currency,
      automatic_payment_methods: {
        enabled: true,
      },
    });

    res.json({
      clientSecret: paymentIntent.client_secret,
    });
  } catch (error) {
    console.error('Error creating payment intent:', error);
    res.status(500).json({ error: error.message });
  }
});

// Webhook endpoint for payment confirmation
app.post('/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
  const sig = req.headers['stripe-signature'];
  let event;

  try {
    event = stripe.webhooks.constructEvent(req.body, sig, process.env.WEBHOOK_SECRET);
  } catch (err) {
    console.error('Webhook signature verification failed:', err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  if (event.type === 'payment_intent.succeeded') {
    const paymentIntent = event.data.object;
    console.log('Payment succeeded:', paymentIntent.id);
    // Handle successful payment (e.g., update database, send confirmation email)
  }

  res.json({ received: true });
});

app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
```

### Step 4: Start Backend Server
```bash
node server.js
```

---

## 🔑 Stripe Configuration

### Step 1: Get Your API Keys
1. Go to [Stripe Dashboard](https://dashboard.stripe.com)
2. Navigate to **Developers** → **API keys**
3. Copy your **Publishable key** (starts with `pk_test_`)
4. Copy your **Secret key** (starts with `sk_test_`)

### Step 2: Update Frontend Configuration
In `src/components/PaymentScreen.js`, update these values:

```javascript
// Line 47: Update the backend URL
const response = await fetch('http://localhost:3000/create-payment-intent', {

// Line 58: Update your app name
merchantDisplayName: 'Your Company Name',

// Line 60: Update your app scheme (optional)
returnURL: 'yourapp://stripe-redirect',
```

### Step 3: Update App.js
In `App.js`, replace the placeholder key:

```javascript
// Line 8: Replace with your actual Stripe publishable key
const STRIPE_PUBLISHABLE_KEY = 'pk_test_your_actual_key_here';
```

---

## 🌐 Webhook Setup (Production)

### Step 1: Install Stripe CLI
```bash
# macOS
brew install stripe/stripe-cli/stripe

# Windows
# Download from https://github.com/stripe/stripe-cli/releases
```

### Step 2: Login to Stripe
```bash
stripe login
```

### Step 3: Forward Webhooks (Development)
```bash
stripe listen --forward-to localhost:3000/webhook
```

This will give you a webhook secret starting with `whsec_`. Add it to your `.env` file.

### Step 4: Production Webhook (When Deploying)
1. Deploy your backend to a server with HTTPS
2. In Stripe Dashboard, go to **Developers** → **Webhooks**
3. Add endpoint: `https://yourserver.com/webhook`
4. Select events: `payment_intent.succeeded`, `payment_intent.payment_failed`
5. Copy the webhook secret to your production environment

---

## 📱 Mobile App Configuration

### Step 1: Update App Scheme
In `app.json`, update the scheme:
```json
{
  "expo": {
    "scheme": "yourappname"
  }
}
```

### Step 2: Update Return URL
In `PaymentScreen.js`, update the return URL:
```javascript
returnURL: 'yourappname://stripe-redirect',
```

---

## 🧪 Testing

### Test Cards
Use these test card numbers in Stripe's test mode:
- **Success**: `4242 4242 4242 4242`
- **Decline**: `4000 0000 0000 0002`
- **3D Secure**: `4000 0025 0000 3155`

### Test the Flow
1. Start your backend server
2. Start the Expo app
3. Select an amount or enter custom amount
4. Press "Add Funds"
5. Use test card details
6. Complete payment in Stripe's checkout

---

## 🚨 Common Issues & Solutions

### "Network Request Failed" Error
- Ensure backend server is running
- Check backend URL in PaymentScreen.js
- Verify CORS is enabled on backend

### "Invalid API Key" Error
- Check your Stripe publishable key in App.js
- Ensure you're using test keys for development
- Verify key format (starts with `pk_test_`)

### Webhook Not Working
- Check webhook secret in .env file
- Ensure webhook endpoint is accessible
- Verify Stripe CLI is forwarding correctly

---

## 📚 Additional Resources

- [Stripe React Native Documentation](https://stripe.com/docs/stripe-react-native)
- [Stripe API Reference](https://stripe.com/docs/api)
- [Expo Documentation](https://docs.expo.dev)
- [React Native Documentation](https://reactnative.dev)

---

## 🔒 Security Notes

- **Never commit API keys to version control**
- **Use environment variables for sensitive data**
- **Always verify webhook signatures in production**
- **Test thoroughly in Stripe's test mode before going live**

---

## 📞 Support

If you encounter issues:
1. Check Stripe Dashboard for error logs
2. Verify all configuration values are correct
3. Test with Stripe's test mode first
4. Check browser console and backend logs for errors

Your fellow developer should be able to follow this README step-by-step to get Stripe fully integrated and working! 🎉
