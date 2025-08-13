import React, { useCallback } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  ImageBackground, 
  BackHandler, 
  Alert,
  Dimensions
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons, MaterialIcons, FontAwesome } from '@expo/vector-icons';


const { width, height } = Dimensions.get('window');

export default function QuizResultScreen({ route, navigation }) {
  const { score, startTime, endTime, quizId } = route.params;

  useFocusEffect(
    useCallback(() => {
      const onBackPress = () => {
        Alert.alert("Xác nhận", "Bạn có muốn trở về trang chủ không?", [
          { text: "Không", style: "cancel" },
          { text: "Có", onPress: () => navigation.navigate('Home') }
        ]);
        return true;
      };

      const backHandler = BackHandler.addEventListener('hardwareBackPress', onBackPress);
      return () => backHandler.remove();
    }, [navigation])
  );

  const durationInSeconds = Math.floor((new Date(endTime) - new Date(startTime)) / 1000);
  const minutes = Math.floor(durationInSeconds / 60);
  const seconds = durationInSeconds % 60;

  // Xác định loại kết quả dựa trên điểm số
  const getResultType = () => {
    if (score >= 80) return 'excellent';
    if (score >= 50) return 'good';
    return 'try-again';
  };

  const resultType = getResultType();
  const resultData = {
    'excellent': {
      title: 'Xuất sắc!',
      message: 'Bạn thực sự hiểu biết về bóng đá!',
      icon: 'trophy',
      iconColor: '#FFD700',
      iconSet: Ionicons
    },
    'good': {
      title: 'Khá tốt!',
      message: 'Kiến thức bóng đá của bạn khá ổn đấy!',
      icon: 'thumbs-up',
      iconColor: '#4CAF50',
      iconSet: FontAwesome
    },
    'try-again': {
      title: 'Cố gắng hơn nhé!',
      message: 'Ôn tập thêm để cải thiện kết quả!',
      icon: 'refresh',
      iconColor: '#F44336',
      iconSet: MaterialIcons
    }
  };

  const { title, message, icon, iconColor, iconSet: IconComponent } = resultData[resultType];

  return (
    <ImageBackground 
      source={require('../assets/football-bg.jpg')} 
      style={styles.background}
      blurRadius={3}
    >
      <View style={styles.overlay}>
        <View style={styles.resultCard}>
          {/* Phần header với icon và tiêu đề */}
          <View style={styles.resultHeader}>
            <View style={[styles.iconContainer, { backgroundColor: `${iconColor}20` }]}>
              <IconComponent name={icon} size={40} color={iconColor} />
            </View>
            <Text style={styles.resultTitle}>{title}</Text>
            <Text style={styles.resultMessage}>{message}</Text>
          </View>

          {/* Phần hiển thị điểm số */}
          <View style={styles.scoreContainer}>
            <Text style={styles.scoreLabel}>ĐIỂM SỐ CỦA BẠN</Text>
            <View style={[styles.scoreCircle, { borderColor: iconColor }]}>
              <Text style={[styles.scoreValue, { color: iconColor }]}>{score}</Text>
            </View>
          </View>

          {/* Thông tin thời gian */}
          <View style={styles.timeContainer}>
            <Ionicons name="time-outline" size={20} color="#FFFFFF" />
            <Text style={styles.timeText}>
              Hoàn thành trong: {minutes > 0 ? `${minutes} phút ` : ''}{seconds} giây
            </Text>
          </View>

          {/* Các nút hành động */}
          <View style={styles.actionsContainer}>
            <TouchableOpacity
              style={[styles.actionButton, styles.reviewButton]}
              onPress={() => navigation.navigate('QuizReview', { quizId })}
            >
              <Ionicons name="search" size={20} color="#FFFFFF" />
              <Text style={styles.buttonText}> Xem lại đáp án</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.actionButton, styles.retryButton]}
              onPress={() => navigation.navigate('Quiz', { level: 'easy' })}
            >
              <MaterialIcons name="replay" size={20} color="#FFFFFF" />
              <Text style={styles.buttonText}> Chơi lại</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.actionButton, styles.homeButton]}
              onPress={() => navigation.navigate('Home')}
            >
              <Ionicons name="home" size={20} color="#FFFFFF" />
              <Text style={styles.buttonText}> Về trang chủ</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  background: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  resultCard: {
    width: '100%',
    maxWidth: 400,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 20,
    padding: 25,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
  },
  resultHeader: {
    alignItems: 'center',
    marginBottom: 25,
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
  },
  resultTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 5,
    textAlign: 'center',
  },
  resultMessage: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.8)',
    textAlign: 'center',
    lineHeight: 22,
  },
  scoreContainer: {
    alignItems: 'center',
    marginBottom: 25,
  },
  scoreLabel: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 10,
    letterSpacing: 1,
  },
  scoreCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderWidth: 3,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scoreValue: {
    fontSize: 42,
    fontWeight: 'bold',
  },
  timeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 30,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    paddingVertical: 10,
    borderRadius: 10,
  },
  timeText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '500',
    marginLeft: 10,
  },
  actionsContainer: {
    width: '100%',
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 15,
    borderRadius: 10,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 5,
  },
  reviewButton: {
    backgroundColor: 'rgba(52, 152, 219, 0.8)',
    borderWidth: 1,
    borderColor: 'rgba(52, 152, 219, 0.9)',
  },
  retryButton: {
    backgroundColor: 'rgba(46, 204, 113, 0.8)',
    borderWidth: 1,
    borderColor: 'rgba(46, 204, 113, 0.9)',
  },
  homeButton: {
    backgroundColor: 'rgba(155, 89, 182, 0.8)',
    borderWidth: 1,
    borderColor: 'rgba(155, 89, 182, 0.9)',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 5,
  },
});