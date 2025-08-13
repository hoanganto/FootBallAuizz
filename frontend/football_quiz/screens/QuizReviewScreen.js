import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  ActivityIndicator,
  StyleSheet,
  Image,
  TouchableOpacity,
  ImageBackground,
  Dimensions,
  ScrollView
} from 'react-native';
import axios from 'axios';
import { API_URL } from '@env';

export default function QuizReviewScreen({ route }) {
  const { quizId } = route.params;
  const [details, setDetails] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedQuestion, setSelectedQuestion] = useState(null);

  useEffect(() => {
    const fetchDetails = async () => {
      try {
        const res = await axios.get(`${API_URL}/api/quizzes/quiz/${quizId}/details`);
        setDetails(res.data);
        setSelectedQuestion(res.data[0]); // default to first question
      } catch (error) {
        console.error('Fetch quiz details failed:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchDetails();
  }, [quizId]);

  const renderItem = ({ item, index }) => {
    const question = item.question_id;
    const selectedOption = item.selected_answer;
    const correctAnswerIndex = question.correct_answer;
    const isCorrect = selectedOption === correctAnswerIndex;
    const borderColor = isCorrect ? '#4CAF50' : '#F44336';
    const bgColor = selectedQuestion?.question_id._id === question._id ? 'rgba(255,255,255,0.2)' : 'transparent';

    return (
      <TouchableOpacity
        style={[styles.questionBox, { borderColor, backgroundColor: bgColor }]}
        onPress={() => setSelectedQuestion(item)}
      >
        <Text style={[styles.questionIndex, { color: isCorrect ? '#4CAF50' : '#F44336' }]}>
          {index + 1}
        </Text>
      </TouchableOpacity>
    );
  };

  const renderQuestionDetail = () => {
    if (!selectedQuestion) return null;

    const { question_id: question, selected_answer } = selectedQuestion;
    const correctAnswerIndex = question.correct_answer;

    return (
      <ScrollView style={styles.questionDetailContainer}>
        <Text style={styles.detailTitle}>Câu hỏi {details.findIndex(item => item.question_id._id === question._id) + 1}</Text>
        <Text style={styles.questionText}>{question.question_text}</Text>

        {question.image_url && (
          <Image 
            source={{ uri: question.image_url }} 
            style={styles.questionImage} 
            resizeMode="contain" 
          />
        )}

        <View style={styles.optionsContainer}>
          {question.option.map((opt, idx) => {
            const isCorrect = idx === correctAnswerIndex;
            const isSelected = idx === selected_answer;
            const textColor = isCorrect ? '#4CAF50' : isSelected ? '#F44336' : '#E0E0E0';
            const prefix = isCorrect ? '✓ ' : isSelected ? '✗ ' : `${String.fromCharCode(65 + idx)}. `;

            return (
              <View 
                key={idx} 
                style={[
                  styles.optionItem,
                  isCorrect && styles.correctOption,
                  isSelected && !isCorrect && styles.incorrectOption
                ]}
              >
                <Text style={[styles.optionText, { color: textColor }]}>
                  {prefix}{opt}
                </Text>
              </View>
            );
          })}
        </View>

        {/* <View style={styles.resultContainer}>
          <Text style={[
            styles.resultText,
            selected_answer === correctAnswerIndex ? styles.correctResult : styles.incorrectResult
          ]}>
            {selected_answer === correctAnswerIndex 
              ? 'Chính xác! Bạn đã chọn đúng đáp án.' 
              : 'Sai rồi! Đáp án đúng là: ' + question.option[correctAnswerIndex]}
          </Text>
        </View> */}
      </ScrollView>
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#FFFFFF" />
      </View>
    );
  }

  return (
    <ImageBackground 
      source={require('../assets/football-bg.jpg')} 
      style={styles.background}
      blurRadius={3}
    >
      <View style={styles.overlay}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Xem lại bài kiểm tra</Text>
        </View>
        
        <View style={styles.questionListContainer}>
          <Text style={styles.questionListTitle}>Danh sách câu hỏi</Text>
          <FlatList
            data={details}
            horizontal
            keyExtractor={(item, index) => index.toString()}
            renderItem={renderItem}
            contentContainerStyle={styles.questionList}
            showsHorizontalScrollIndicator={false}
          />
        </View>

        <View style={styles.detailWrapper}>
          {renderQuestionDetail()}
        </View>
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
    backgroundColor: 'rgba(0,0,0,0.7)',
    padding: 16,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.7)',
  },
  header: {
    marginBottom: 20,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
    textAlign: 'center',
  },
  questionListContainer: {
    marginBottom: 20,
  },
  questionListTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    marginBottom: 10,
    fontWeight: '600',
  },
  questionList: {
    paddingVertical: 5,
  },
  questionBox: {
    width: 50,
    height: 50,
    borderWidth: 2,
    borderRadius: 10,
    marginRight: 10,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'transparent',
  },
  questionIndex: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  detailWrapper: {
    flex: 1,
    padding: 16,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  questionDetailContainer: {
    flex: 1,
  },
  detailTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.3)',
    paddingBottom: 8,
  },
  questionText: {
    fontSize: 18,
    marginBottom: 16,
    color: '#FFFFFF',
    lineHeight: 24,
  },
  questionImage: {
    width: '100%',
    height: 200,
    borderRadius: 8,
    marginBottom: 20,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  optionsContainer: {
    marginBottom: 20,
  },
  optionItem: {
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  correctOption: {
    backgroundColor: 'rgba(76, 175, 80, 0.2)',
    borderColor: 'rgba(76, 175, 80, 0.5)',
  },
  incorrectOption: {
    backgroundColor: 'rgba(244, 67, 54, 0.2)',
    borderColor: 'rgba(244, 67, 54, 0.5)',
  },
  optionText: {
    fontSize: 16,
    lineHeight: 22,
  },
  resultContainer: {
    marginTop: 20,
    padding: 16,
    borderRadius: 8,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  resultText: {
    fontSize: 16,
    fontWeight: '600',
    lineHeight: 22,
  },
  correctResult: {
    color: '#4CAF50',
  },
  incorrectResult: {
    color: '#F44336',
  },
});