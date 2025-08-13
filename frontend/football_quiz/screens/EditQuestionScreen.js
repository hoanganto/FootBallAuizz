import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  Image,
  Alert,
  StyleSheet,
  ImageBackground,
  TouchableOpacity,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform
} from 'react-native';
import axios from 'axios';
import { useRoute, useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { API_URL } from '@env';

export default function EditQuestionScreen() {
  const route = useRoute();
  const navigation = useNavigation();
  const { question } = route.params;

  const [questionText, setQuestionText] = useState(question.question_text);
  const [imageUrl, setImageUrl] = useState(question.image_url || '');
  const [options, setOptions] = useState(question.option);
  const [correctAnswer, setCorrectAnswer] = useState(question.correct_answer);
  const [level, setLevel] = useState(question.level);
  const [score, setScore] = useState(question.score);
  const [showLevelDropdown, setShowLevelDropdown] = useState(false);

  const handleUpdate = async () => {
    if (correctAnswer < 0 || correctAnswer > 3) {
      return Alert.alert('Lỗi', 'Chỉ số đáp án đúng phải từ 0 đến 3');
    }

    try {
      await axios.put(`${API_URL}/api/questions/${question._id}`, {
        question_text: questionText,
        image_url: imageUrl,
        option: options,
        correct_answer: correctAnswer,
        level,
        score,
      });

      Alert.alert('Cập nhật thành công');
      navigation.goBack();
    } catch (err) {
      Alert.alert('Lỗi', err.message);
    }
  };

  const levelOptions = ['easy', 'medium', 'hard'];

  return (
    <SafeAreaView style={styles.safeArea}>
      <ImageBackground source={require('../assets/football-bg.jpg')} style={styles.background} blurRadius={3}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.keyboardAvoidingView}>
          <ScrollView contentContainerStyle={styles.container}>
            <View style={styles.card}>
              <Text style={styles.title}>CHỈNH SỬA CÂU HỎI</Text>

              {/* Câu hỏi */}
              <View style={styles.inputContainer}>
                <Ionicons name="help-circle-outline" size={20} color="#27ae60" style={styles.inputIcon} />
                <TextInput
                  value={questionText}
                  onChangeText={setQuestionText}
                  style={styles.input}
                  placeholder="Nhập câu hỏi"
                  placeholderTextColor="#95a5a6"
                  multiline
                />
              </View>

              {/* Hình ảnh */}
              <View style={styles.inputContainer}>
                <Ionicons name="image-outline" size={20} color="#27ae60" style={styles.inputIcon} />
                <TextInput
                  value={imageUrl}
                  onChangeText={setImageUrl}
                  style={styles.input}
                  placeholder="URL hình ảnh (nếu có)"
                  placeholderTextColor="#95a5a6"
                />
              </View>
              {imageUrl ? (
                <Image source={{ uri: imageUrl }} style={styles.image} resizeMode="contain" />
              ) : null}

              {/* Các đáp án */}
              <Text style={styles.sectionTitle}>CÁC ĐÁP ÁN</Text>
              {options.map((opt, index) => (
                <View key={index} style={styles.optionContainer}>
                  <View style={styles.optionHeader}>
                    <Text style={styles.optionLabel}>Đáp án {index + 1}</Text>
                    <TouchableOpacity
                      style={[
                        styles.radioButton,
                        correctAnswer === index && styles.radioButtonSelected
                      ]}
                      onPress={() => setCorrectAnswer(index)}
                    >
                      {correctAnswer === index && <View style={styles.radioButtonInner} />}
                    </TouchableOpacity>
                  </View>
                  <TextInput
                    value={opt}
                    onChangeText={(text) => {
                      const newOptions = [...options];
                      newOptions[index] = text;
                      setOptions(newOptions);
                    }}
                    style={styles.optionInput}
                    placeholder={`Nhập đáp án ${index + 1}`}
                    placeholderTextColor="#95a5a6"
                    multiline
                  />
                </View>
              ))}

              {/* Mức độ và điểm */}
              <View style={styles.row}>
                {/* Mức độ (Dropdown) */}
                <View style={[styles.inputContainer, { flex: 1, marginRight: 10 }]}>
                  <Ionicons name="speedometer-outline" size={20} color="#27ae60" style={styles.inputIcon} />
                  <TouchableOpacity style={{ flex: 1 }} onPress={() => setShowLevelDropdown(!showLevelDropdown)}>
                    <Text style={[styles.input, { paddingVertical: 12 }]}>{level}</Text>
                  </TouchableOpacity>
                </View>
                {/* Điểm */}
                <View style={[styles.inputContainer, { flex: 1 }]}>
                  <Ionicons name="star-outline" size={20} color="#27ae60" style={styles.inputIcon} />
                  <TextInput
                    value={score.toString()}
                    onChangeText={(val) => setScore(Number(val))}
                    keyboardType="numeric"
                    style={styles.input}
                    placeholder="Điểm"
                    placeholderTextColor="#95a5a6"
                  />
                </View>
              </View>

              {/* Dropdown List */}
              {showLevelDropdown && (
                <View style={styles.dropdown}>
                  {levelOptions.map((item) => (
                    <TouchableOpacity
                      key={item}
                      style={styles.dropdownItem}
                      onPress={() => {
                        setLevel(item);
                        setShowLevelDropdown(false);
                      }}
                    >
                      <Text style={styles.dropdownText}>{item}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}

              <TouchableOpacity style={styles.saveButton} onPress={handleUpdate}>
                <Ionicons name="save-outline" size={24} color="#fff" />
                <Text style={styles.saveButtonText}>LƯU THAY ĐỔI</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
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
  keyboardAvoidingView: {
    flex: 1,
  },
  container: {
    padding: 20,
  },
  card: {
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 215, 0, 0.3)',
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#27ae60',
    textAlign: 'center',
    marginBottom: 20,
    fontFamily: 'Roboto-Bold',
  },
  sectionTitle: {
    color: '#27ae60',
    fontSize: 16,
    fontWeight: 'bold',
    marginTop: 15,
    marginBottom: 10,
    fontFamily: 'Roboto-Medium',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 10,
    marginBottom: 15,
    paddingHorizontal: 15,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  inputIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    color: '#fff',
    fontFamily: 'Roboto-Regular',
  },
  image: {
    width: '100%',
    height: 180,
    borderRadius: 8,
    marginBottom: 15,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  optionContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 10,
    padding: 15,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  optionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  optionLabel: {
    color: '#27ae60',
    fontWeight: 'bold',
    fontFamily: 'Roboto-Medium',
  },
  optionInput: {
    color: '#fff',
    fontFamily: 'Roboto-Regular',
  },
  radioButton: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#27ae60',
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioButtonSelected: {
    borderColor: '#27ae60',
  },
  radioButtonInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#27ae60',
  },
  row: {
    flexDirection: 'row',
    marginBottom: 15,
  },
  dropdown: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 10,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  dropdownItem: {
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  dropdownText: {
    color: '#fff',
    fontFamily: 'Roboto-Regular',
  },
  saveButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#27ae60',
    padding: 15,
    borderRadius: 10,
    marginTop: 20,
  },
  saveButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    marginLeft: 10,
    fontFamily: 'Roboto-Bold',
  },
});
