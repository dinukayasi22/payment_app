import { initializeApp } from 'firebase/app';
import { get, getDatabase, ref, update } from 'firebase/database';
import { addDoc, collection, getFirestore } from 'firebase/firestore';

// Firebase configuration - Replace with your actual Firebase config
const firebaseConfig = {
  apiKey: "AIzaSyAmxaaJQMT_orMv_UmcV83ZZ0_nsNibCis",
  authDomain: "webapp-d9035.firebaseapp.com",
  projectId: "webapp-d9035",
  storageBucket: "webapp-d9035.firebasestorage.app",
  messagingSenderId: "589836440804",
  appId: "1:589836440804:web:ea0ddd81770a5637b988f1",
  databaseURL: "https://webapp-d9035-default-rtdb.firebaseio.com/" // Realtime Database URL
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const db = getDatabase(app); // Realtime Database
export const firestore = getFirestore(app); // Firestore Database

export interface QRCodeData {
  transactionId: string;
  cartId: string;
  totalAmount: number;
  itemCount: number;
  items: Array<{
    id: string;
    name: string;
    price: number;
    quantity: number;
    totalPrice: number;
  }>;
  timestamp: string;
  status: 'pending' | 'paid' | 'failed';
}

export const updatePaymentStatus = async (
  transactionId: string,
  status: 'paid' | 'failed',
  paymentData?: QRCodeData,
  finalTotal?: number
): Promise<void> => {
  try {
    // Reference to the payment record in Realtime Database
    const paymentRef = ref(db, `payments/${transactionId}`);
    
    // Check if payment record exists
    const snapshot = await get(paymentRef);
    
    if (!snapshot.exists()) {
      throw new Error(`Payment record with transactionId ${transactionId} does not exist`);
    }
    
    // Prepare update data
    const updateData: any = {
      status,
      updatedAt: new Date().toISOString(),
    };
    
    // Only set paidAt if status is 'paid'
    if (status === 'paid') {
      updateData.paidAt = new Date().toISOString();
    }
    
    // Update the payment record in Realtime Database
    await update(paymentRef, updateData);
    
    // If payment is successful, send lock/unlock command to ESP32
    if (status === 'paid' && paymentData) {
      try {
        // Write lock command to Realtime Database for ESP32 to read
        const lockControlRef = ref(db, `lockControl/${paymentData.cartId}`);
        await update(lockControlRef, {
          command: 'unlock',
          transactionId: transactionId,
          timestamp: new Date().toISOString(),
          status: 'pending',
        });
        console.log('Lock command sent to ESP32');
      } catch (lockError) {
        console.error('Error sending lock command:', lockError);
        // Don't fail the payment if lock command fails
      }
    }
    
    // If payment is successful and we have payment data, create a record in Firestore
    if (status === 'paid' && paymentData) {
      try {
        const paymentRecord = {
          paymentId: transactionId,
          cartId: paymentData.cartId,
          transactionId: transactionId,
          items: paymentData.items,
          itemCount: paymentData.itemCount,
          subtotal: paymentData.totalAmount,
          tax: finalTotal ? finalTotal - paymentData.totalAmount : 0,
          totalAmount: finalTotal || paymentData.totalAmount,
          status: 'paid',
          paidAt: new Date().toISOString(),
          createdAt: new Date().toISOString(),
          timestamp: paymentData.timestamp || new Date().toISOString(),
        };
        
        // Add payment record to Firestore
        await addDoc(collection(firestore, 'payments'), paymentRecord);
        console.log('Payment record created in Firestore');
      } catch (firestoreError) {
        // Log Firestore error but don't fail the entire operation
        console.error('Error creating Firestore record:', firestoreError);
      }
    }
  } catch (error) {
    console.error('Error updating payment status:', error);
    throw error;
  }
};

