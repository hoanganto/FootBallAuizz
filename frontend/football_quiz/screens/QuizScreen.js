import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, StatusBar, 
  ImageBackground, ActivityIndicator, Alert, BackHandler,
  Dimensions, Animated, Image, SafeAreaView, ScrollView, Platform
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { Ionicons } from '@expo/vector-icons';
import { API_URL } from '@env';

const { width, height } = Dimensions.get('window');

export default function QuizScreen({ route, navigation }) {
  const { level } = route.params;
  const [userId, setUserId] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [loading, setLoading] = useState(true);
  const [startTime, setStartTime] = useState(null);
  const [selectedAnswers, setSelectedAnswers] = useState([]);
  const [selectedOption, setSelectedOption] = useState(null);
  const [answerResult, setAnswerResult] = useState(null);
  const progressAnim = new Animated.Value(0);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const id = await AsyncStorage.getItem('user_id');
        if (!id) {
          Alert.alert("Lỗi", "Không tìm thấy người dùng");
          navigation.navigate('Login');
          return;
        }
        setUserId(id);
        const response = await axios.get(`${API_URL}/api/questions?level=${level}`);
        setQuestions(response.data);
        setStartTime(new Date().toISOString());
        setLoading(false);
      } catch (error) {
        console.error('Failed to fetch questions', error);
        Alert.alert("Lỗi", "Không thể tải câu hỏi.");
        setLoading(false);
      }
    };
    fetchData();
  }, [level]);

  useFocusEffect(
    useCallback(() => {
      const onBackPress = () => {
        Alert.alert("Xác nhận", "Bạn có muốn thoát quiz không? Tất cả tiến trình sẽ bị mất.", [
          { text: "Không", style: "cancel" },
          { text: "Thoát", onPress: () => BackHandler.exitApp() }
        ]);
        return true;
      };

      const backHandler = BackHandler.addEventListener('hardwareBackPress', onBackPress);
      return () => backHandler.remove();
    }, [])
  );

  useEffect(() => {
    if (questions.length > 0) {
      Animated.timing(progressAnim, {
        toValue: ((currentQuestionIndex + 1) / questions.length) * 100,
        duration: 500,
        useNativeDriver: false,
      }).start();
    }
  }, [currentQuestionIndex, questions.length]);

  const handleAnswer = (selectedIndex) => {
    if (selectedOption !== null) return;

    const currentQ = questions[currentQuestionIndex];
    const isCorrect = selectedIndex === currentQ.correct_answer;
    const gainedScore = isCorrect ? currentQ.score || 0 : 0;

    setSelectedOption(selectedIndex);
    setAnswerResult(isCorrect ? 'correct' : 'wrong');

    const answer = {
      question_id: currentQ._id,
      selected_answer: selectedIndex,
      is_correct: isCorrect,
      score: gainedScore,
    };

    setScore(prev => prev + gainedScore);
    const updatedAnswers = [...selectedAnswers, answer];
    setSelectedAnswers(updatedAnswers);

    setTimeout(() => {
      if (currentQuestionIndex + 1 < questions.length) {
        setCurrentQuestionIndex(prev => prev + 1);
        setSelectedOption(null);
        setAnswerResult(null);
      } else {
        submitQuiz(updatedAnswers);
      }
    }, 1000);
  };

  const submitQuiz = async (answers) => {
    const endTime = new Date().toISOString();
    const totalScore = answers.reduce((sum, ans) => sum + (ans.score || 0), 0);

    try {
      const response = await axios.post(`${API_URL}/api/quizzes/submit`, {
        user_id: userId,
        level,
        score: totalScore,
        start_time: startTime,
        end_time: endTime,
        details: answers.map(a => ({
          question_id: a.question_id,
          selected_answer: a.selected_answer,
          is_correct: a.is_correct,
        })),
      });

      const quizId = response.data.quizId;
      navigation.navigate('QuizResult', {
        score: totalScore,
        startTime,
        endTime,
        quizId,
        totalQuestions: questions.length
      });

    } catch (error) {
      console.error("Lỗi khi gửi kết quả:", error.response?.data || error.message);
      Alert.alert("Lỗi", "Không thể gửi kết quả quiz.");
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#FFD700" />
        <Text style={styles.loadingText}>Đang tải câu hỏi...</Text>
      </SafeAreaView>
    );
  }

  if (questions.length === 0) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Không có câu hỏi nào</Text>
      </SafeAreaView>
    );
  }

  const currentQuestion = questions[currentQuestionIndex];

  return (
    <SafeAreaView style={styles.safeArea}>
    <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
      <ImageBackground
        source={require('../assets/football-bg.jpg')}
        style={styles.background}
        blurRadius={2}
      >
        <View style={styles.overlay}>
          <View style={styles.header}>
            <View style={styles.progressBarContainer}>
              <Animated.View
                style={[styles.progressBar, {
                  width: progressAnim.interpolate({
                    inputRange: [0, 100],
                    outputRange: ['0%', '100%']
                  })
                }]}
              />
            </View>
            <View style={styles.headerInfo}>
              <Text style={styles.questionCount}>
                Câu {currentQuestionIndex + 1}<Text style={styles.totalQuestions}>/{questions.length}</Text>
              </Text>
              <View style={styles.scoreContainer}>
                <Ionicons name="trophy" size={20} color="#FFD700" />
                <Text style={styles.scoreText}>{score}</Text>
              </View>
            </View>
          </View>

          <ScrollView contentContainerStyle={styles.contentContainer} showsVerticalScrollIndicator={false}>
            <View style={styles.questionContainer}>
              <Text style={styles.questionText}>{currentQuestion.question_text}</Text>
              {currentQuestion.image_url && (
                <Image
                  source={{ uri: currentQuestion.image_url }}
                  style={styles.questionImage}
                  resizeMode="contain"
                />
              )}
            </View>

            <View style={styles.optionsContainer}>
              {currentQuestion.option.map((option, index) => {
                let optionStyle = styles.option;
                let iconName = null;

                if (selectedOption !== null) {
                  if (index === selectedOption) {
                    optionStyle = answerResult === 'correct'
                      ? [styles.option, styles.correctOption]
                      : [styles.option, styles.wrongOption];
                    iconName = answerResult === 'correct'
                      ? 'checkmark-circle'
                      : 'close-circle';
                  } else if (index === currentQuestion.correct_answer && answerResult === 'wrong') {
                    optionStyle = [styles.option, styles.correctOption];
                    iconName = 'checkmark-circle';
                  }
                }

                return (
                  <TouchableOpacity
                    key={index}
                    style={[optionStyle, styles.optionShadow]}
                    onPress={() => handleAnswer(index)}
                    disabled={selectedOption !== null}
                    activeOpacity={0.7}
                  >
                    <Text style={styles.optionText}>
                      {String.fromCharCode(65 + index)}. {option}
                    </Text>
                    {iconName && (
                      <Ionicons
                        name={iconName}
                        size={24}
                        color={answerResult === 'correct' ? '#27ae60' : '#c0392b'}
                        style={styles.optionIcon}
                      />
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>

            {answerResult && (
              <View style={[
                styles.resultBanner,
                answerResult === 'correct' ? styles.correctBanner : styles.wrongBanner
              ]}>
                <Text style={styles.resultText}>
                  {answerResult === 'correct' ? '✅ Chính xác!' : '❌ Sai rồi!'}
                </Text>
              </View>
            )}
          </ScrollView>
        </View>
      </ImageBackground>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#000',
    paddingBottom: Platform.OS === 'android' ? 10 : 0,
  },
  background: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  overlay: {
    flex: 1,
  backgroundColor: 'rgba(0, 0, 0, 0.7)',
  paddingHorizontal: 20,
  paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight + 10 : 20,
  paddingBottom: 20,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#000',
  },
  loadingText: {
    color: '#FFFFFF',
    fontSize: 16,
    marginTop: 15,
    fontFamily: 'Roboto-Medium',
  },
  header: {
    marginBottom: 15,
  },
  progressBarContainer: {
    height: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 3,
    overflow: 'hidden',
    marginBottom: 10,
  },
  progressBar: {
    height: '100%',
    backgroundColor: '#FFD700',
    borderRadius: 3,
  },
  headerInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  questionCount: {
    color: '#FFFFFF',
    fontSize: 22,
    fontFamily: 'Roboto-Bold',
  },
  totalQuestions: {
    color: 'rgba(255, 255, 255, 0.6)',
    fontSize: 18,
  },
  scoreContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 215, 0, 0.2)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 215, 0, 0.5)',
  },
  scoreText: {
    color: '#FFD700',
    fontSize: 18,
    fontFamily: 'Roboto-Bold',
    marginLeft: 5,
  },
  contentContainer: {
    paddingBottom: 30,
  },
  questionContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 12,
    padding: 16,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.15)',
  },
  questionText: {
    color: '#FFFFFF',
    fontSize: 18,
    lineHeight: 26,
    textAlign: 'center',
    fontFamily: 'Roboto-Medium',
  },
  questionImage: {
    width: '100%',
    height: height * 0.2,
    borderRadius: 8,
    marginTop: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  optionsContainer: {
    marginTop: 15,
  },
  option: {
    backgroundColor: 'rgba(41, 128, 185, 0.7)',
    padding: 16,
    borderRadius: 10,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  optionShadow: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 5,
  },
  optionText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontFamily: 'Roboto-Medium',
  },
  optionIcon: {
    position: 'absolute',
    right: 15,
    top: 16,
  },
  correctOption: {
    backgroundColor: 'rgba(39, 174, 96, 0.7)',
    borderColor: 'rgba(39, 174, 96, 0.9)',
  },
  wrongOption: {
    backgroundColor: 'rgba(231, 76, 60, 0.7)',
    borderColor: 'rgba(231, 76, 60, 0.9)',
  },
  resultBanner: {
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
  },
  correctBanner: {
    backgroundColor: 'rgba(46, 204, 113, 0.3)',
    borderWidth: 1,
    borderColor: 'rgba(46, 204, 113, 0.7)',
  },
  wrongBanner: {
    backgroundColor: 'rgba(231, 76, 60, 0.3)',
    borderWidth: 1,
    borderColor: 'rgba(231, 76, 60, 0.7)',
  },
  resultText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontFamily: 'Roboto-Bold',
  },
});
