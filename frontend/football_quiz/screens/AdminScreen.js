import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  ImageBackground, BackHandler, Alert, SafeAreaView,
  Platform, StatusBar
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { useFocusEffect } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/FontAwesome5';
import { API_URL } from '@env';

export default function AdminScreen({ navigation }) {
  const [fullname, setFullname] = useState('');

  useEffect(() => {
    const fetchAdminInfo = async () => {
      try {
        const token = await AsyncStorage.getItem('token');
        if (!token) return navigation.navigate('Login');

        const response = await axios.get(`${API_URL}/api/users/me`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (response.data.role !== 'admin') {
          navigation.navigate('Home');
        } else {
          setFullname(response.data.fullname);
        }
      } catch (error) {
        console.log('Lỗi xác thực admin:', error?.response?.data || error.message);
        navigation.navigate('Login');
      }
    };

    fetchAdminInfo();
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

  return (
    <ImageBackground
      source={require('../assets/football-bg.jpg')}
      style={styles.background}
      blurRadius={3}
    >
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.container}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.greeting}>Chào mừng,</Text>
            <Text style={styles.username}>{fullname || 'Admin'}</Text>
          </View>

          {/* Nội dung */}
          <View style={styles.content}>
            <Text style={styles.subTitle}>Quản lý hệ thống ⚙️</Text>

            <TouchableOpacity
              style={[styles.menuButton, styles.manageButton]}
              onPress={() => navigation.navigate('QuestionManager')}
            >
              <View style={styles.buttonIconContainer}>
                <Icon name="edit" size={24} color="#fff" />
              </View>
              <Text style={styles.buttonText}>Quản lý câu hỏi</Text>
              <Text style={styles.buttonSubText}>Xem, chỉnh sửa câu hỏi</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.menuButton, styles.leaderboardButton]}
              onPress={() => navigation.navigate('Leaderboard')}
            >
              <View style={styles.buttonIconContainer}>
                <Icon name="trophy" size={24} color="#fff" />
              </View>
              <Text style={styles.buttonText}>Bảng xếp hạng</Text>
              <Text style={styles.buttonSubText}>Thống kê người chơi</Text>
            </TouchableOpacity>
          </View>

          {/* Nút đăng xuất */}
          <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
            <Icon name="sign-out-alt" size={16} color="#fff" />
            <Text style={styles.logoutText}>Đăng xuất</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  background: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  safeArea: {
    flex: 1,
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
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
  subTitle: {
    fontSize: 20,
    color: 'rgba(255,255,255,0.9)',
    textAlign: 'center',
    marginBottom: 40,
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
  manageButton: {
    backgroundColor: 'rgba(41, 128, 185, 0.85)',
    borderWidth: 1,
    borderColor: 'rgba(41, 128, 185, 0.95)',
  },
  leaderboardButton: {
    backgroundColor: 'rgba(155, 89, 182, 0.85)',
    borderWidth: 1,
    borderColor: 'rgba(155, 89, 182, 0.95)',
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
    flex: 1,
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
