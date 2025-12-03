import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Platform,
  RefreshControl,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  User,
} from "firebase/auth";
import { collection, getDocs } from "firebase/firestore";

import { auth, db } from "../firebaseConfig";

interface Mahasiswa {
  id: string;
  nama: string;
  nim: string;
  jurusan: string;
  angkatan: string;
}

export default function App() {
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [isRegisterMode, setIsRegisterMode] = useState<boolean>(false);
  const [mahasiswa, setMahasiswa] = useState<Mahasiswa[]>([]);

  const [refreshing, setRefreshing] = useState<boolean>(false);

  useEffect(() => {
    const checkLoginStatus = async () => {
      try {
        const jsonValue = await AsyncStorage.getItem("@user_session");
        if (jsonValue != null) {
          setUser(JSON.parse(jsonValue));
        }
      } catch (e) {
        console.error("Gagal memuat sesi login", e);
      } finally {
        setLoading(false);
      }
    };

    checkLoginStatus();

    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (currentUser) {
        setUser(currentUser);
        saveUserSession(currentUser);
      } else {
        setUser(null);
      }
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (user) {
      fetchDataMahasiswa();
    } else {
      setMahasiswa([]);
    }
  }, [user]);

  const saveUserSession = async (value: User) => {
    try {
      const jsonValue = JSON.stringify(value);
      await AsyncStorage.setItem("@user_session", jsonValue);
    } catch (e) {
      console.error("Storage Error", e);
    }
  };

  const removeUserSession = async () => {
    try {
      await AsyncStorage.removeItem("@user_session");
    } catch (e) {
      console.error("Storage Error", e);
    }
  };

  const handleAuthAction = async () => {
    if (!email || !password) {
      Alert.alert("Error", "Email dan Password wajib diisi");
      return;
    }

    try {
      if (isRegisterMode) {
        await createUserWithEmailAndPassword(auth, email, password);
        await signOut(auth);
        Alert.alert(
          "Sukses",
          "Akun berhasil dibuat! Silakan login menggunakan akun baru anda."
        );
        setIsRegisterMode(false);
        setEmail("");
        setPassword("");
      } else {
        await signInWithEmailAndPassword(auth, email, password);
      }
    } catch (error: any) {
      let errorMessage = error.message;
      if (error.code === "auth/email-already-in-use")
        errorMessage = "Email sudah terdaftar.";
      else if (error.code === "auth/invalid-email")
        errorMessage = "Format email salah.";
      else if (error.code === "auth/weak-password")
        errorMessage = "Password terlalu lemah (min 6 karakter).";
      else if (error.code === "auth/invalid-credential")
        errorMessage = "Email atau password salah.";

      Alert.alert(
        isRegisterMode ? "Registrasi Gagal" : "Login Gagal",
        errorMessage
      );
    }
  };

  const switchMode = () => {
    setIsRegisterMode(!isRegisterMode);
    setEmail("");
    setPassword("");
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      await removeUserSession();
      setUser(null);
      setMahasiswa([]);
      setEmail("");
      setPassword("");
    } catch (error) {
      console.error(error);
    }
  };

  const fetchDataMahasiswa = async () => {
    try {
      const querySnapshot = await getDocs(collection(db, "mahasiswa"));
      const dataList: Mahasiswa[] = querySnapshot.docs.map((doc) => {
        const data = doc.data();
        return {
          id: doc.id,
          nama: data.nama || "-",
          nim: data.nim || "-",
          jurusan: data.jurusan || "-",
          angkatan: data.angkatan || "-",
        };
      });
      setMahasiswa(dataList);
    } catch (error: any) {
      Alert.alert("Gagal Fetch Data", error.message);
    }
  };

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchDataMahasiswa();
    setRefreshing(false);
  }, []);

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#0000ff" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#F2F2F7" />

      {user ? (
        // --- HALAMAN UTAMA ---
        <View style={styles.contentContainer}>
          <View style={styles.headerContainer}>
            <Text style={styles.title}>Selamat Datang</Text>
            <Text style={styles.subtitle}>{user.email}</Text>
          </View>

          <FlatList
            data={mahasiswa}
            keyExtractor={(item) => item.id}
            style={styles.list}
            contentContainerStyle={{ paddingBottom: 20 }}
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
            }
            renderItem={({ item }) => (
              <View style={styles.card}>
                <Text style={styles.cardTitle}>{item.nama}</Text>
                <View style={styles.cardRow}>
                  <Text style={styles.cardLabel}>NIM:</Text>
                  <Text style={styles.cardValue}>{item.nim}</Text>
                </View>
                <View style={styles.cardRow}>
                  <Text style={styles.cardLabel}>Jurusan:</Text>
                  <Text style={styles.cardValue}>{item.jurusan}</Text>
                </View>
                <View style={styles.cardRow}>
                  <Text style={styles.cardLabel}>Angkatan:</Text>
                  <Text style={styles.cardValue}>{item.angkatan}</Text>
                </View>
              </View>
            )}
            ListEmptyComponent={
              <Text style={styles.emptyText}>
                Tidak ada data.{"\n"}Tarik ke bawah untuk refresh.
              </Text>
            }
          />

          <TouchableOpacity
            style={[styles.button, styles.logoutButton]}
            onPress={handleLogout}
          >
            <Text style={styles.buttonText}>Logout</Text>
          </TouchableOpacity>
        </View>
      ) : (
        // --- HALAMAN LOGIN / REGISTER ---
        <View style={styles.centerContainer}>
          <Text style={styles.header}>
            {isRegisterMode ? "Daftar Akun Baru" : "Portal Mahasiswa"}
          </Text>
          <Text style={styles.subHeader}>
            {isRegisterMode
              ? "Silakan isi data diri anda"
              : "Silakan login untuk melanjutkan"}
          </Text>

          <TextInput
            style={styles.input}
            placeholder="Email"
            placeholderTextColor="#999"
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
          />
          <TextInput
            style={styles.input}
            placeholder="Password"
            placeholderTextColor="#999"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />

          <TouchableOpacity style={styles.button} onPress={handleAuthAction}>
            <Text style={styles.buttonText}>
              {isRegisterMode ? "Daftar Sekarang" : "Masuk"}
            </Text>
          </TouchableOpacity>

          <View style={styles.switchContainer}>
            <Text style={styles.switchLabel}>
              {isRegisterMode ? "Sudah punya akun?" : "Belum punya akun?"}
            </Text>
            <TouchableOpacity style={styles.outlineButton} onPress={switchMode}>
              <Text style={styles.outlineButtonText}>
                {isRegisterMode ? "Login di sini" : "Daftar Akun Baru"}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F2F2F7",
    paddingTop: Platform.OS === "android" ? StatusBar.currentHeight : 0,
  },
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  contentContainer: {
    flex: 1,
    padding: 20,
    alignItems: "center",
  },
  headerContainer: {
    alignItems: "center",
    marginBottom: 20,
    marginTop: 10,
  },
  header: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 8,
    textAlign: "center",
  },
  subHeader: {
    fontSize: 16,
    color: "#666",
    marginBottom: 32,
    textAlign: "center",
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#333",
  },
  subtitle: {
    fontSize: 16,
    color: "#666",
    marginTop: 4,
  },
  input: {
    width: "100%",
    height: 50,
    backgroundColor: "white",
    borderRadius: 12,
    paddingHorizontal: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#E5E5EA",
    fontSize: 16,
  },
  button: {
    width: "100%",
    height: 50,
    backgroundColor: "#007AFF",
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 8,
    shadowColor: "#007AFF",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  buttonText: {
    color: "white",
    fontWeight: "600",
    fontSize: 16,
  },
  switchContainer: {
    marginTop: 24,
    alignItems: "center",
    width: "100%",
  },
  switchLabel: {
    fontSize: 14,
    color: "#666",
    marginBottom: 8,
  },
  outlineButton: {
    width: "100%",
    height: 50,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: "#007AFF",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "transparent",
  },
  outlineButtonText: {
    color: "#007AFF",
    fontWeight: "bold",
    fontSize: 16,
  },
  logoutButton: {
    backgroundColor: "#FF3B30",
    marginTop: 10,
    marginBottom: 20,
    shadowColor: "#FF3B30",
  },
  list: {
    width: "100%",
    marginTop: 10,
    flex: 1,
  },
  card: {
    backgroundColor: "white",
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
    paddingBottom: 4,
  },
  cardRow: {
    flexDirection: "row",
    marginBottom: 4,
  },
  cardLabel: {
    width: 80,
    fontSize: 14,
    color: "#666",
    fontWeight: "600",
  },
  cardValue: {
    flex: 1,
    fontSize: 14,
    color: "#333",
  },
  emptyText: {
    textAlign: "center",
    marginTop: 50,
    color: "#999",
  },
});
