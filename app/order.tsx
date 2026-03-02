import { deductCredits, getCredits } from "@/services/creditService";
import { QRCodeData, updatePaymentStatus } from "@/services/firebase";
import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function OrderScreen() {
  const params = useLocalSearchParams();
  const [qrData, setQrData] = useState<QRCodeData | null>(null);
  const [loading, setLoading] = useState(false);
  const [credits, setCredits] = useState<number>(0);
  const [tax, setTax] = useState<number>(0);
  const [total, setTotal] = useState<number>(0);

  useEffect(() => {
    // Parse QR data from params
    if (params.qrData) {
      try {
        const data: QRCodeData = JSON.parse(params.qrData as string);
        setQrData(data);
        
        // Calculate tax (assuming 5% tax rate)
        const calculatedTax = data.totalAmount * 0.05;
        setTax(calculatedTax);
        setTotal(data.totalAmount + calculatedTax);
      } catch (error) {
        console.error("Error parsing QR data:", error);
        alert("Invalid order data");
        router.back();
      }
    }

    // Load user credits
    loadCredits();
  }, [params.qrData]);

  const loadCredits = async () => {
    const userCredits = await getCredits();
    setCredits(userCredits);
  };

  const handlePayment = async () => {
    if (!qrData) return;

    if (credits < total) {
      alert("Insufficient credits. Please add more credits to your account.");
      return;
    }

    setLoading(true);
    try {
      // Deduct credits
      const success = await deductCredits(total);
      if (!success) {
        alert("Payment failed. Insufficient credits.");
        setLoading(false);
        return;
      }

      // Update payment status in Firebase Realtime Database and create Firestore record
      await updatePaymentStatus(qrData.transactionId, "paid", qrData, total);

      // Navigate to success screen
      router.push({
        pathname: "/success",
        params: {
          transactionId: qrData.transactionId,
          totalAmount: total.toString(),
          timestamp: new Date().toISOString(),
        },
      });
    } catch (error) {
      console.error("Payment error:", error);
      alert("Payment failed. Please try again.");
      setLoading(false);
    }
  };

  if (!qrData) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#007AFF" />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="white" />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>Coffee Corner</Text>
          <Text style={styles.headerSubtitle}>123 Main St</Text>
        </View>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.sectionTitle}>Your Order</Text>

        {qrData.items.map((item, index) => (
          <View key={item.id || index} style={styles.itemCard}>
            <View style={styles.itemIcon}>
              <Ionicons name="cube-outline" size={24} color="#007AFF" />
            </View>
            <View style={styles.itemInfo}>
              <Text style={styles.itemName}>{item.name}</Text>
              <Text style={styles.itemPrice}>
                LKR {item.price.toFixed(2)} each
              </Text>
            </View>
            <View style={styles.itemQuantity}>
              <Text style={styles.quantityText}>{item.quantity}</Text>
            </View>
            <Text style={styles.itemTotal}>
              LKR {item.totalPrice.toFixed(2)}
            </Text>
          </View>
        ))}

        <Text style={styles.sectionTitle}>Order Summary</Text>
        <View style={styles.summaryCard}>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Subtotal</Text>
            <Text style={styles.summaryValue}>
              LKR {qrData.totalAmount.toFixed(2)}
            </Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Tax</Text>
            <Text style={styles.summaryValue}>LKR {tax.toFixed(2)}</Text>
          </View>
          <View style={[styles.summaryRow, styles.summaryRowTotal]}>
            <Text style={styles.summaryLabelTotal}>Total</Text>
            <Text style={styles.summaryValueTotal}>LKR {total.toFixed(2)}</Text>
          </View>
        </View>

        <View style={styles.paymentMethodCard}>
          <View style={styles.paymentMethodIcon}>
            <Ionicons name="card" size={24} color="#007AFF" />
          </View>
          <View style={styles.paymentMethodInfo}>
            <Text style={styles.paymentMethodText}>•••• •••• •••• 4242</Text>
            <Text style={styles.paymentMethodSubtext}>Default payment</Text>
          </View>
          <Ionicons name="shield-checkmark" size={24} color="#28A745" />
        </View>

        <View style={styles.creditsInfo}>
          <Text style={styles.creditsLabel}>Available Credits:</Text>
          <Text style={styles.creditsAmount}>LKR {credits.toFixed(2)}</Text>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.payButton, loading && styles.payButtonDisabled]}
          onPress={handlePayment}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text style={styles.payButtonText}>Pay LKR {total.toFixed(2)}</Text>
          )}
        </TouchableOpacity>
        <View style={styles.securityInfo}>
          <Ionicons name="lock-closed" size={12} color="rgba(255, 255, 255, 0.6)" />
          <Text style={styles.securityText}>
            Secured by bank-level encryption
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#1a1a2e",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: "#16213e",
  },
  headerCenter: {
    alignItems: "center",
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "white",
  },
  headerSubtitle: {
    fontSize: 14,
    color: "rgba(255, 255, 255, 0.7)",
    marginTop: 4,
  },
  content: {
    flex: 1,
    padding: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "white",
    marginTop: 20,
    marginBottom: 16,
  },
  itemCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#0f3460",
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  itemIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "rgba(0, 122, 255, 0.2)",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  itemInfo: {
    flex: 1,
  },
  itemName: {
    fontSize: 16,
    fontWeight: "600",
    color: "white",
    marginBottom: 4,
  },
  itemPrice: {
    fontSize: 14,
    color: "rgba(255, 255, 255, 0.7)",
  },
  itemQuantity: {
    width: 80,
    alignItems: "center",
  },
  quantityText: {
    fontSize: 16,
    fontWeight: "600",
    color: "white",
  },
  itemTotal: {
    fontSize: 16,
    fontWeight: "600",
    color: "white",
    minWidth: 80,
    textAlign: "right",
  },
  summaryCard: {
    backgroundColor: "#0f3460",
    padding: 16,
    borderRadius: 12,
    marginBottom: 20,
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  summaryRowTotal: {
    borderTopWidth: 1,
    borderTopColor: "rgba(255, 255, 255, 0.2)",
    paddingTop: 12,
    marginTop: 8,
    marginBottom: 0,
  },
  summaryLabel: {
    fontSize: 16,
    color: "rgba(255, 255, 255, 0.7)",
  },
  summaryValue: {
    fontSize: 16,
    color: "white",
  },
  summaryLabelTotal: {
    fontSize: 18,
    fontWeight: "bold",
    color: "white",
  },
  summaryValueTotal: {
    fontSize: 18,
    fontWeight: "bold",
    color: "white",
  },
  paymentMethodCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#0f3460",
    padding: 16,
    borderRadius: 12,
    marginBottom: 20,
  },
  paymentMethodIcon: {
    width: 48,
    height: 48,
    borderRadius: 8,
    backgroundColor: "rgba(0, 122, 255, 0.2)",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  paymentMethodInfo: {
    flex: 1,
  },
  paymentMethodText: {
    fontSize: 16,
    fontWeight: "600",
    color: "white",
    marginBottom: 4,
  },
  paymentMethodSubtext: {
    fontSize: 14,
    color: "rgba(255, 255, 255, 0.7)",
  },
  creditsInfo: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#0f3460",
    padding: 16,
    borderRadius: 12,
    marginBottom: 20,
  },
  creditsLabel: {
    fontSize: 16,
    color: "rgba(255, 255, 255, 0.7)",
  },
  creditsAmount: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#28A745",
  },
  footer: {
    padding: 20,
    backgroundColor: "#16213e",
    borderTopWidth: 1,
    borderTopColor: "rgba(255, 255, 255, 0.1)",
  },
  payButton: {
    backgroundColor: "#28A745",
    padding: 18,
    borderRadius: 12,
    alignItems: "center",
    marginBottom: 12,
  },
  payButtonDisabled: {
    opacity: 0.6,
  },
  payButtonText: {
    fontSize: 18,
    fontWeight: "bold",
    color: "white",
  },
  securityInfo: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  securityText: {
    fontSize: 12,
    color: "rgba(255, 255, 255, 0.6)",
  },
});

