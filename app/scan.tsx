import { CameraView, useCameraPermissions } from "expo-camera";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useState } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { QRCodeData } from "@/services/firebase";

export default function ScanScreen() {
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);

  if (!permission) {
    return <View />;
  }

  if (!permission.granted) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color="white" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Scan QR Code</Text>
          <View style={{ width: 24 }} />
        </View>
        <View style={styles.permissionContainer}>
          <Text style={styles.permissionText}>
            We need your permission to show the camera
          </Text>
          <TouchableOpacity
            style={styles.permissionButton}
            onPress={requestPermission}
          >
            <Text style={styles.permissionButtonText}>Grant Permission</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const handleBarCodeScanned = (result: { data: string }) => {
    if (scanned) return;
    
    setScanned(true);
    try {
      const qrData: QRCodeData = JSON.parse(result.data);
      
      // Validate QR data structure
      if (
        qrData.transactionId &&
        qrData.cartId &&
        qrData.totalAmount &&
        qrData.items &&
        Array.isArray(qrData.items)
      ) {
        // Navigate to order summary with QR data
        router.push({
          pathname: "/order",
          params: {
            qrData: JSON.stringify(qrData),
          },
        });
      } else {
        alert("Invalid QR code. Please scan a valid payment QR code.");
        setScanned(false);
      }
    } catch (error) {
      alert("Failed to parse QR code data. Please try again.");
      setScanned(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="white" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Scan QR Code</Text>
        <View style={{ width: 24 }} />
      </View>

      <View style={styles.scanContainer}>
        <View style={styles.cameraCard}>
          {!scanned && (
            <View style={styles.scanLine} />
          )}
          <CameraView
            style={styles.camera}
            facing="back"
            onBarcodeScanned={scanned ? undefined : handleBarCodeScanned}
            barcodeScannerSettings={{
              barcodeTypes: ["qr"],
            }}
          />
          <View style={styles.scanFrame}>
            <View style={styles.scanFrameInner} />
          </View>
        </View>

        <View style={styles.statusButton}>
          <Ionicons name="camera" size={20} color="white" />
          <Text style={styles.statusText}>Camera Active</Text>
        </View>

        <Text style={styles.instructionTitle}>Point at QR code</Text>
        <Text style={styles.instructionSubtitle}>
          Position the QR code within the frame above
        </Text>

        {/* <View style={styles.connectionStatus}>
          <View style={styles.connectionDot} />
          <Text style={styles.connectionText}>Secure connection</Text>
        </View> */}
      </View>

      {scanned && (
        <TouchableOpacity
          style={styles.scanAgainButton}
          onPress={() => setScanned(false)}
        >
          <Text style={styles.scanAgainText}>Scan Again</Text>
        </TouchableOpacity>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#1a1a2e",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: "#16213e",
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "600",
    color: "white",
  },
  permissionContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
  },
  permissionText: {
    fontSize: 16,
    color: "white",
    textAlign: "center",
    marginBottom: 20,
  },
  permissionButton: {
    backgroundColor: "#007AFF",
    padding: 16,
    borderRadius: 12,
  },
  permissionButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "600",
  },
  scanContainer: {
    flex: 1,
    padding: 20,
  },
  cameraCard: {
    flex: 1,
    backgroundColor: "#0f3460",
    borderRadius: 16,
    overflow: "hidden",
    marginBottom: 16,
    position: "relative",
  },
  camera: {
    flex: 1,
  },
  scanLine: {
    position: "absolute",
    top: "30%",
    left: "15%",
    right: "15%",
    height: 3,
    backgroundColor: "#007AFF",
    zIndex: 1,
  },
  scanFrame: {
    position: "absolute",
    top: "25%",
    left: "20%",
    right: "20%",
    bottom: "25%",
    borderWidth: 2,
    borderColor: "white",
    borderStyle: "dashed",
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    zIndex: 1,
  },
  scanFrameInner: {
    width: "60%",
    height: "60%",
    backgroundColor: "rgba(255, 255, 255, 0.1)",
    borderRadius: 8,
  },
  statusButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#0f3460",
    padding: 12,
    borderRadius: 12,
    marginBottom: 16,
    gap: 8,
  },
  statusText: {
    color: "white",
    fontSize: 14,
    fontWeight: "500",
  },
  instructionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "white",
    textAlign: "center",
    marginBottom: 8,
  },
  instructionSubtitle: {
    fontSize: 14,
    color: "rgba(255, 255, 255, 0.7)",
    textAlign: "center",
    marginBottom: 20,
  },
  connectionStatus: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#0f3460",
    padding: 12,
    borderRadius: 12,
    gap: 8,
  },
  connectionDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#28A745",
  },
  connectionText: {
    color: "white",
    fontSize: 14,
  },
  scanAgainButton: {
    backgroundColor: "#007AFF",
    padding: 16,
    margin: 20,
    borderRadius: 12,
    alignItems: "center",
  },
  scanAgainText: {
    color: "white",
    fontSize: 16,
    fontWeight: "600",
  },
});

