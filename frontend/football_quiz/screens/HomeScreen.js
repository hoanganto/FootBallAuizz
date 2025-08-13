import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet,
  ImageBackground, BackHandler, Alert, SafeAreaView,
  Dimensions, Platform, StatusBar
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { API_URL } from '@env';

const { width, height } = Dimensions.get('window');

export default function HomeScreen({ navigation }) {
  const [fullname, setFullname] = useState('');

  useEffect(() => {
    const fetchUserInfo = async () => {
      try {
        const storedToken = await AsyncStorage.getItem('token');
        if (storedToken) {
          const response = await axios.get(`${API_URL}/api/users/me`, {
            headers: { Authorization: `Bearer ${storedToken}` },
          });
          setFullname(response.data.fullname);
        } else {
          navigation.navigate('Login');
        }
      } catch (error) {
        navigation.navigate('Login');
      }
    };

    fetchUserInfo();
  }, []);

  useFocusEffect(
    useCallback(() => {
      const onBackPress = () => {
        Alert.alert("Xác nhận", "Bạn có muốn thoát ứng dụng không?", [
          { text: "Không", style: "cancel" },
          { text: "Thoát", onPress: () => BackHandler.exitApp() }
        ]);
        return true;
      };

      const backHandler = BackHandler.addEventListener('hardwareBackPress', onBackPress);
      return () => backHandler.remove();
    }, [])
  );

  const handleLogout = async () => {
    await AsyncStorage.removeItem('token');
    navigation.navigate('Login');
  };

  const handleStartQuiz = (level) => {
    navigation.navigate('Quiz', { level });
  };

  return (
    <View style={styles.wrapper}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
      <ImageBackground
        source={require('../assets/football-bg.jpg')}
        style={styles.background}
        blurRadius={3}
      >
        <SafeAreaView style={styles.safeArea}>
          <View style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
              <Text style={styles.greeting}>Xin chào,</Text>
              <Text style={styles.username}>{fullname || 'Người chơi'}</Text>
            </View>

            {/* Nội dung chính */}
            <View style={styles.content}>
              <Text style={styles.welcomeText}>Sẵn sàng kiểm tra kiến thức bóng đá? ⚽️</Text>

              <View style={styles.menuContainer}>
                <TouchableOpacity
                  style={[styles.menuButton, styles.easyButton]}
                  onPress={() => handleStartQuiz('easy')}
                >
                  <View style={styles.buttonIconContainer}>
                    <Ionicons name="happy-outline" size={28} color="#fff" />
                  </View>
                  <View>
                    <Text style={styles.buttonText}>Dễ</Text>
                    <Text style={styles.buttonSubText}>Bắt đầu làm quen</Text>
                  </View>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.menuButton, styles.mediumButton]}
                  onPress={() => handleStartQuiz('medium')}
                >
                  <View style={styles.buttonIconContainer}>
                    <Ionicons name="extension-puzzle-outline" size={28} color="#fff" />
                  </View>
                  <View>
                    <Text style={styles.buttonText}>Trung bình</Text>
                    <Text style={styles.buttonSubText}>Thử thách vừa phải</Text>
                  </View>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.menuButton, styles.hardButton]}
                  onPress={() => handleStartQuiz('hard')}
                >
                  <View style={styles.buttonIconContainer}>
                    <Ionicons name="flame-outline" size={28} color="#fff" />
                  </View>
                  <View>
                    <Text style={styles.buttonText}>Khó</Text>
                    <Text style={styles.buttonSubText}>Dành cho chuyên gia</Text>
                  </View>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.menuButton, styles.leaderboardButton]}
                  onPress={() => navigation.navigate('Leaderboard')}
                >
                  <View style={styles.buttonIconContainer}>
                    <Ionicons name="trophy-outline" size={28} color="#fff" />
                  </View>
                  <View>
                    <Text style={styles.buttonText}>Bảng xếp hạng</Text>
                    <Text style={styles.buttonSubText}>Xem vị trí của bạn</Text>
                  </View>
                </TouchableOpacity>
              </View>
            </View>

            {/* Nút đăng xuất */}
            <TouchableOpacity
              style={styles.logoutButton}
              onPress={handleLogout}
            >
              <Ionicons name="log-out-outline" size={20} color="#fff" />
              <Text style={styles.logoutText}>Đăng xuất</Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </ImageBackground>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    backgroundColor: '#000',
  },
  background: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  safeArea: {
    flex: 1,
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight + 10 : 0,
  },
  container: {
    flex: 1,
    paddingHorizontal: 20,
    paddingBottom: 20,
    justifyContent: 'space-between',
  },
  header: {
    marginTop: 20,
    marginBottom: 30,
  },
  greeting: {
    fontSize: 22,
    color: 'rgba(255,255,255,0.8)',
    fontFamily: 'Roboto-Light',
  },
  username: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    marginTop: 5,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
  },
  welcomeText: {
    fontSize: 20,
    color: 'rgba(255,255,255,0.9)',
    textAlign: 'center',
    marginBottom: 40,
    fontFamily: 'Roboto-Medium',
  },
  menuContainer: {
    width: '100%',
    alignItems: 'center',
  },
  menuButton: {
    width: '100%',
    padding: 20,
    borderRadius: 15,
    marginBottom: 15,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 6,
  },
  easyButton: {
    backgroundColor: 'rgba(46, 204, 113, 0.8)',
    borderWidth: 1,
    borderColor: 'rgba(46, 204, 113, 0.9)',
  },
  mediumButton: {
    backgroundColor: 'rgba(52, 152, 219, 0.8)',
    borderWidth: 1,
    borderColor: 'rgba(52, 152, 219, 0.9)',
  },
  hardButton: {
    backgroundColor: 'rgba(231, 76, 60, 0.8)',
    borderWidth: 1,
    borderColor: 'rgba(231, 76, 60, 0.9)',
  },
  leaderboardButton: {
    backgroundColor: 'rgba(155, 89, 182, 0.8)',
    borderWidth: 1,
    borderColor: 'rgba(155, 89, 182, 0.9)',
  },
  buttonIconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  buttonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  buttonSubText: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 14,
    marginTop: 3,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 25,
    backgroundColor: 'rgba(192, 57, 43, 0.8)',
    borderWidth: 1,
    borderColor: 'rgba(192, 57, 43, 0.9)',
  },
  logoutText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
  },
});
