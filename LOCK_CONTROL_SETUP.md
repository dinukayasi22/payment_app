# Lock Control System Setup Guide

This guide explains how to set up the automatic lock/unlock system for your shopping cart wheels using ESP32 and Firebase.

## System Overview

1. **Payment App**: User scans QR code and completes payment
2. **Firebase Realtime Database**: Payment status changes to "paid"
3. **Cloud Function**: Automatically triggers and writes unlock command
4. **ESP32**: Listens to Firebase and controls 4 servo motors
5. **Wheels**: Unlock when payment is completed

## Architecture

```
Payment App → Firebase Realtime DB → Cloud Function → Firebase Realtime DB → ESP32 → Servo Motors → Wheels
```

## Setup Steps

### Step 1: Deploy Firebase Cloud Functions

1. **Install Firebase CLI**:
   ```bash
   npm install -g firebase-tools
   ```

2. **Login to Firebase**:
   ```bash
   firebase login
   ```

3. **Navigate to functions directory**:
   ```bash
   cd functions
   npm install
   ```

4. **Deploy functions**:
   ```bash
   firebase deploy --only functions
   ```

### Step 2: Configure Firebase Database Rules

1. Go to Firebase Console > Realtime Database > Rules
2. Update rules with the content from `database.rules.json`
3. Or deploy rules using:
   ```bash
   firebase deploy --only database
   ```

### Step 3: Setup ESP32

1. **Install Arduino IDE** and ESP32 board support
2. **Install required libraries**:
   - Firebase ESP32 Client (by Mobizt)
   - ESP32Servo (by Kevin Harrington)

3. **Configure ESP32 code**:
   - Edit `esp32/lock_control.ino`
   - Update WiFi credentials
   - Update Firebase Auth (Database Secret)
   - Adjust servo pins and angles

4. **Upload to ESP32**:
   - Select ESP32 board
   - Select COM port
   - Upload code

### Step 4: Test the System

1. **Make a test payment** in the app
2. **Check Firebase Console**:
   - Realtime Database > `payments/{transactionId}` > status should be "paid"
   - Realtime Database > `lockControl/{cartId}` > command should be "unlock"
3. **Check ESP32 Serial Monitor**:
   - Should show "Received command: unlock"
   - Servos should move to unlock position
4. **Verify wheels are unlocked**

## Firebase Database Structure

### Payments
```
payments/
  {transactionId}/
    status: "pending" | "paid" | "failed"
    cartId: "cart-id-123"
    totalAmount: 500
    ...
```

### Lock Control
```
lockControl/
  {cartId}/
    command: "unlock" | "lock"
    transactionId: "transaction-id"
    timestamp: "2025-01-09T10:35:17.851Z"
    status: "pending" | "completed"
    executed: true | false
    executedAt: "2025-01-09T10:35:18.000Z"
```

## Flow Diagram

```
1. User scans QR code
   ↓
2. Payment completed in app
   ↓
3. App updates: payments/{transactionId}/status = "paid"
   ↓
4. Cloud Function triggers (onPaymentStatusChange)
   ↓
5. Cloud Function reads cartId from payment record
   ↓
6. Cloud Function writes: lockControl/{cartId}/command = "unlock"
   ↓
7. ESP32 receives command via Firebase stream
   ↓
8. ESP32 moves servos to unlock position
   ↓
9. ESP32 updates: lockControl/{cartId}/executed = true
   ↓
10. Cloud Function updates status to "completed"
```

## Troubleshooting

### Cloud Function not triggering
- Check Firebase Console > Functions > Logs
- Verify database rules allow writes
- Check function deployment status

### ESP32 not receiving commands
- Verify WiFi connection
- Check Firebase Auth (Database Secret)
- Verify database rules allow reads
- Check ESP32 serial monitor for errors

### Servos not moving
- Check wiring and pin assignments
- Verify servo power supply
- Adjust servo angles in code
- Test servos independently

### Payment not updating lock
- Verify payment status is being updated to "paid"
- Check Cloud Function logs
- Verify cartId is present in payment record
- Check database path matches in all components

## Advanced Features

### Auto-Lock After Delay

To automatically lock wheels after a period of time, uncomment the setTimeout code in `functions/src/index.ts`:

```typescript
setTimeout(async () => {
  await lockControlRef.update({
    command: "lock",
    timestamp: admin.database.ServerValue.TIMESTAMP,
    status: "pending",
    executed: false,
  });
}, 300000); // Lock after 5 minutes (adjust as needed)
```

### Multiple Carts

If you have multiple carts, the system automatically handles them using the `cartId` from the payment record. Each cart can have its own ESP32, or one ESP32 can listen to multiple carts by modifying the Firebase path.

### Manual Lock/Unlock

Use the `controlLock` HTTP callable function for manual control:

```javascript
const controlLock = firebase.functions().httpsCallable('controlLock');
await controlLock({
  cartId: 'your-cart-id',
  command: 'lock' // or 'unlock'
});
```

## Security Considerations

1. **Database Rules**: Restrict read/write access appropriately
2. **Firebase Auth**: Use service account or secure authentication
3. **Network Security**: Use HTTPS and secure WiFi
4. **Physical Security**: Protect ESP32 and servo wiring

## Monitoring

### Firebase Console
- Realtime Database: Monitor lock commands in real-time
- Functions: View execution logs and errors
- Analytics: Track payment and lock events

### ESP32 Serial Monitor
- Monitor WiFi connection status
- View received commands
- Debug servo movements
- Track execution confirmations

## Support

For issues or questions:
1. Check Firebase Console logs
2. Check ESP32 serial monitor
3. Verify database rules
4. Test individual components
5. Review Cloud Function logs

