import React, { useEffect, useState } from 'react';
import {
  View,
  Alert,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  ImageBackground,
  ActivityIndicator,
  Dimensions,
  SafeAreaView
} from 'react-native';
import axios from 'axios';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { API_URL } from '@env';

const { width } = Dimensions.get('window');

export default function QuestionManagerScreen() {
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const navigation = useNavigation();

  const fetchQuestions = async () => {
    try {
      const res = await axios.get(`${API_URL}/api/questions/all`);
      setQuestions(res.data);
    } catch (err) {
      Alert.alert('Lỗi', 'Không thể tải câu hỏi');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', fetchQuestions);
    return unsubscribe;
  }, [navigation]);

  const handleDelete = (id) => {
    Alert.alert('Xác nhận', 'Bạn có chắc muốn xóa câu hỏi này?', [
      {
        text: 'Hủy',
        style: 'cancel',
      },
      {
        text: 'Xóa',
        style: 'destructive',
        onPress: async () => {
          try {
            await axios.delete(`${API_URL}/api/questions/${id}`);
            fetchQuestions();
            Alert.alert('Thành công', 'Đã xóa câu hỏi');
          } catch (err) {
            Alert.alert('Lỗi', 'Không thể xóa câu hỏi');
          }
        },
      },
    ]);
  };

  const handleRefresh = () => {
    setRefreshing(true);
    fetchQuestions();
  };

  const renderItem = ({ item, index }) => (
    <View style={styles.questionCard}>
      <View style={styles.questionHeader}>
        <Text style={styles.questionIndex}>Câu {index + 1}</Text>
        <View style={styles.levelBadge}>
          <Text style={styles.levelText}>Level {item.level}</Text>
        </View>
      </View>
      
      <Text style={styles.questionText}>{item.question_text}</Text>
      
      {item.image_url && (
        <ImageBackground 
          source={{ uri: item.image_url }} 
          style={styles.questionImage}
          resizeMode="contain"
        >
          <View style={styles.imageOverlay} />
        </ImageBackground>
      )}
      
      <View style={styles.actions}>
        <TouchableOpacity 
          style={[styles.actionButton, styles.editButton]}
          onPress={() => navigation.navigate('EditQuestion', { question: item })}
        >
          <Ionicons name="create-outline" size={18} color="#fff" />
          <Text style={styles.actionText}>Sửa</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.actionButton, styles.deleteButton]}
          onPress={() => handleDelete(item._id)}
        >
          <Ionicons name="trash-outline" size={18} color="#fff" />
          <Text style={styles.actionText}>Xóa</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  if (loading) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#FFD700" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ImageBackground 
        source={require('../assets/football-bg.jpg')} 
        style={styles.background}
        blurRadius={3}
      >
        <View style={styles.overlay}>
          <View style={styles.header}>
            <Text style={styles.title}>QUẢN LÝ CÂU HỎI</Text>
            <TouchableOpacity 
              style={styles.addButton}
              onPress={() => navigation.navigate('AddQuestion')}
            >
              <Ionicons name="add" size={24} color="white" />
              <Text style={styles.addButtonText}>Thêm mới</Text>
            </TouchableOpacity>
          </View>

          <FlatList
            data={questions}
            keyExtractor={(item) => item._id}
            renderItem={renderItem}
            contentContainerStyle={styles.list}
            refreshing={refreshing}
            onRefresh={handleRefresh}
            ListEmptyComponent={
              <Text style={styles.emptyText}>Chưa có câu hỏi nào</Text>
            }
          />
        </View>
      </ImageBackground>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#000',
  },
  background: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    padding: 15,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  title: {
    color: '#27ae60',
    fontSize: 22,
    fontWeight: 'bold',
    fontFamily: 'Roboto-Bold',
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#27ae60',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
  },
  addButtonText: {
    color: 'white',
    fontWeight: 'bold',
    marginLeft: 5,
    fontFamily: 'Roboto-Medium',
  },
  list: {
    paddingBottom: 20,
  },
  questionCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 12,
    padding: 15,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: 'rgba(255, 215, 0, 0.3)',
  },
  questionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  questionIndex: {
    color: '#FFD700',
    fontWeight: 'bold',
    fontFamily: 'Roboto-Medium',
  },
  levelBadge: {
    backgroundColor: 'rgba(41, 128, 185, 0.7)',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 10,
  },
  levelText: {
    color: '#fff',
    fontSize: 12,
    fontFamily: 'Roboto-Regular',
  },
  questionText: {
    color: '#fff',
    fontSize: 16,
    lineHeight: 22,
    marginBottom: 10,
    fontFamily: 'Roboto-Regular',
  },
  questionImage: {
    width: '100%',
    height: 150,
    borderRadius: 8,
    marginBottom: 15,
    overflow: 'hidden',
  },
  imageOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 5,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    marginLeft: 10,
  },
  editButton: {
    backgroundColor: '#27ae60',
  },
  deleteButton: {
    backgroundColor: '#e74c3c',
  },
  actionText: {
    color: '#fff',
    marginLeft: 5,
    fontFamily: 'Roboto-Medium',
  },
  emptyText: {
    color: '#fff',
    textAlign: 'center',
    marginTop: 50,
    fontSize: 16,
    fontFamily: 'Roboto-Italic',
  },
});