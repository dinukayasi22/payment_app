import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function WelcomeScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        {/* App Branding */}
        <View style={styles.brandingSection}>
          <View style={styles.iconContainer}>
            <Ionicons name="card-outline" size={60} color="white" />
          </View>
          <Text style={styles.appName}>Neuro Pay</Text>
          <Text style={styles.tagline}>Fast, secure, and contactless payments</Text>
        </View>
        <View style={styles.functionalitySection}>
          <View style={styles.scanIconContainer}>
            <View style={styles.scanFrame}>
              <View style={styles.scanInner} />
            </View>
          </View>
          <Text style={styles.scanTitle}>Scan to Pay</Text>
          <Text style={styles.scanDescription}>
            Point your camera at any QR code to make instant payments.
          </Text>
        </View>

        <View style={styles.featuresSection}>
          <View style={styles.featureCard}>
            <Ionicons name="flash-outline" size={24} color="white" />
            <Text style={styles.featureText}>Instant transactions</Text>
          </View>
        </View>
      </View>

      {/* Call to Action */}
      <View style={styles.bottomSection}>
        <TouchableOpacity
          style={styles.getStartedButton}
          onPress={() => router.push("/scan")}
        >
          <Text style={styles.getStartedText}>Get Started</Text>
          <Ionicons name="arrow-forward" size={20} color="#007AFF" />
        </TouchableOpacity>
        {/* <View style={styles.pagination}>
          <View style={[styles.dot, styles.dotInactive]} />
          <View style={[styles.dot, styles.dotActive]} />
          <View style={[styles.dot, styles.dotInactive]} />
        </View> */}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#007AFF",
  },
  content: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
  },
  brandingSection: {
    alignItems: "center",
    marginBottom: 40,
  },
  iconContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 2,
    borderColor: "white",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
  },
  appName: {
    fontSize: 32,
    fontWeight: "bold",
    color: "white",
    marginBottom: 8,
  },
  tagline: {
    fontSize: 16,
    color: "rgba(255, 255, 255, 0.9)",
  },
  functionalitySection: {
    alignItems: "center",
    marginBottom: 40,
  },
  scanIconContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 2,
    borderColor: "white",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
  },
  scanFrame: {
    width: 60,
    height: 60,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: "white",
    borderStyle: "dashed",
    justifyContent: "center",
    alignItems: "center",
  },
  scanInner: {
    width: 30,
    height: 30,
    backgroundColor: "rgba(255, 255, 255, 0.3)",
    borderRadius: 4,
  },
  scanTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: "white",
    marginBottom: 12,
  },
  scanDescription: {
    fontSize: 14,
    color: "rgba(255, 255, 255, 0.9)",
    textAlign: "center",
    paddingHorizontal: 20,
  },
  featuresSection: {
    width: "100%",
    gap: 12,
  },
  featureCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255, 255, 255, 0.1)",
    padding: 16,
    borderRadius: 12,
    gap: 12,
  },
  featureText: {
    fontSize: 16,
    color: "white",
  },
  bottomSection: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  getStartedButton: {
    backgroundColor: "white",
    padding: 18,
    borderRadius: 12,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
    marginBottom: 20,
  },
  getStartedText: {
    fontSize: 18,
    fontWeight: "600",
    color: "#007AFF",
  },
  pagination: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 8,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  dotActive: {
    backgroundColor: "rgba(255, 255, 255, 0.6)",
  },
  dotInactive: {
    backgroundColor: "white",
    opacity: 0.3,
  },
});

