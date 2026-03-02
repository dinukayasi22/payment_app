import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function SuccessScreen() {
  const params = useLocalSearchParams();
  const transactionId = params.transactionId as string;
  const totalAmount = params.totalAmount as string;
  const timestamp = params.timestamp as string;

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString("en-US", {
      month: "2-digit",
      day: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <View style={styles.successIcon}>
          <Ionicons name="checkmark" size={60} color="white" />
        </View>
        <Text style={styles.title}>Payment Successful!</Text>
        <Text style={styles.subtitle}>Your transaction has been completed</Text>

        <View style={styles.detailsCard}>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Transaction ID</Text>
            <Text style={styles.detailValue}>#{transactionId || "N/A"}</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Amount Paid</Text>
            <Text style={styles.detailValue}>LKR {parseFloat(totalAmount || "0").toFixed(2)}</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Merchant</Text>
            <Text style={styles.detailValue}>Premarathna Stores</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Date & Time</Text>
            <Text style={styles.detailValue}>
              {timestamp ? formatDate(timestamp) : "N/A"}
            </Text>
          </View>
        </View>

        <TouchableOpacity
          style={styles.backHomeButton}
          onPress={() => router.push("/welcome")}
        >
          <Ionicons name="home-outline" size={20} color="rgba(255, 255, 255, 0.7)" />
          <Text style={styles.backHomeText}>Back to Home</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.footerText}>Thank you for using Neuro Pay</Text>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#28A745",
  },
  content: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
  },
  successIcon: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 24,
  },
  title: {
    fontSize: 32,
    fontWeight: "bold",
    color: "white",
    marginBottom: 8,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 16,
    color: "rgba(255, 255, 255, 0.9)",
    marginBottom: 40,
    textAlign: "center",
  },
  detailsCard: {
    backgroundColor: "rgba(255, 255, 255, 0.15)",
    borderRadius: 16,
    padding: 20,
    width: "100%",
    marginBottom: 24,
  },
  detailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  detailLabel: {
    fontSize: 14,
    color: "rgba(255, 255, 255, 0.8)",
  },
  detailValue: {
    fontSize: 14,
    fontWeight: "600",
    color: "white",
    textAlign: "right",
  },
  viewReceiptButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "white",
    padding: 16,
    borderRadius: 12,
    width: "100%",
    justifyContent: "center",
    marginBottom: 12,
    gap: 8,
    borderWidth: 2,
    borderColor: "#28A745",
  },
  receiptIcon: {
    width: 24,
    height: 24,
    borderRadius: 4,
    backgroundColor: "rgba(40, 167, 69, 0.1)",
    justifyContent: "center",
    alignItems: "center",
  },
  viewReceiptText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#28A745",
  },
  backHomeButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    padding: 16,
    borderRadius: 12,
    width: "100%",
    justifyContent: "center",
    gap: 8,
  },
  backHomeText: {
    fontSize: 16,
    fontWeight: "500",
    color: "rgba(255, 255, 255, 0.7)",
  },
  footerText: {
    fontSize: 14,
    color: "rgba(255, 255, 255, 0.8)",
    textAlign: "center",
    marginBottom: 40,
  },
});

