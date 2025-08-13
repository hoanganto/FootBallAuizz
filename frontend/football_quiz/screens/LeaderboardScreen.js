import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, FlatList, ActivityIndicator,
  TouchableOpacity, Alert, ImageBackground
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import axios from 'axios';
import { API_URL } from '@env';

export default function LeaderboardScreen() {
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);
  const [level, setLevel] = useState('easy');

  useEffect(() => {
    fetchLeaderboard();
  }, [level]);

  const fetchLeaderboard = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_URL}/api/leaderboard?level=${level}`);
      setLeaderboard(res.data);
    } catch (err) {
      Alert.alert('Lỗi', 'Không thể tải bảng xếp hạng. Vui lòng thử lại sau.');
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (start, end) => {
    if (!start || !end) return 'N/A';
    const startTime = new Date(start);
    const endTime = new Date(end);
    const diff = Math.floor((endTime - startTime) / 1000);
    const minutes = Math.floor(diff / 60);
    const seconds = diff % 60;
    return `${minutes} phút ${seconds} giây`;
  };

  const renderItem = ({ item, index }) => (
    <View style={styles.item}>
      <View style={styles.rankContainer}>
        <Text style={[
          styles.rank,
          index === 0 ? styles.goldRank : index === 1 ? styles.silverRank : index === 2 ? styles.bronzeRank : {}
        ]}>
          {index + 1}
        </Text>
      </View>
      <View style={styles.infoContainer}>
        <Text style={styles.name}>{item.user_fullname || 'Người chơi không xác định'}</Text>
        <Text style={styles.score}>{item.score} điểm</Text>
        <Text style={styles.time}>{formatTime(item.start_time, item.end_time)}</Text>
      </View>
    </View>
  );

  const refreshLeaderboard = () => {
    fetchLeaderboard();
  };

  return (
    <ImageBackground source={require('../assets/football-bg.jpg')} style={styles.background}>
      <View style={styles.overlay}>
        <Text style={styles.title}>Bảng Xếp Hạng</Text>

        <View style={styles.pickerContainer}>
          <Text style={styles.levelLabel}>Cấp độ:</Text>
          <Picker
            selectedValue={level}
            style={styles.picker}
            dropdownIconColor="#fff"
            onValueChange={(itemValue) => setLevel(itemValue)}
          >
            <Picker.Item label="Dễ" value="easy" />
            <Picker.Item label="Trung bình" value="medium" />
            <Picker.Item label="Khó" value="hard" />
          </Picker>
        </View>

        <TouchableOpacity
          style={styles.refreshButton}
          onPress={refreshLeaderboard}
        >
          <Text style={styles.refreshButtonText}>Làm mới bảng xếp hạng</Text>
        </TouchableOpacity>

        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#fff" />
            <Text style={styles.loadingText}>Đang tải dữ liệu...</Text>
          </View>
        ) : leaderboard.length > 0 ? (
          <FlatList
            data={leaderboard}
            keyExtractor={(item, index) => `${item._id || ''}-${index}`}
            renderItem={renderItem}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.listContainer}
          />
        ) : (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>Chưa có dữ liệu cho cấp độ này</Text>
          </View>
        )}
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  background: {
    flex: 1,
    resizeMode: 'cover',
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
    marginBottom: 20,
    marginTop: 10,
  },
  levelLabel: {
    color: '#fff',
    fontSize: 16,
    marginBottom: 5,
  },
  pickerContainer: {
    marginBottom: 15,
  },
  picker: {
    height: 50,
    width: '100%',
    color: '#fff',
    backgroundColor: '#2c3e50',
    borderRadius: 8,
  },
  refreshButton: {
    backgroundColor: '#3498db',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 15,
  },
  refreshButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  item: {
    backgroundColor: '#2c3e50',
    padding: 15,
    borderRadius: 12,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
  },
  rankContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#34495e',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  rank: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  goldRank: {
    color: '#FFD700',
  },
  silverRank: {
    color: '#C0C0C0',
  },
  bronzeRank: {
    color: '#CD7F32',
  },
  infoContainer: {
    flex: 1,
  },
  name: {
    color: '#ecf0f1',
    fontSize: 16,
    fontWeight: 'bold',
  },
  score: {
    color: '#1abc9c',
    marginTop: 5,
    fontSize: 15,
  },
  time: {
    color: '#bdc3c7',
    marginTop: 3,
    fontSize: 14,
  },
  listContainer: {
    paddingBottom: 20,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: '#fff',
    marginTop: 10,
    fontSize: 16,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    color: '#fff',
    fontSize: 16,
    textAlign: 'center',
  },
});
