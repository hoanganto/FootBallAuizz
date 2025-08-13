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
  Platform,
  ActivityIndicator
} from 'react-native';
import axios from 'axios';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { API_URL } from '@env';

export default function AddQuestionScreen() {
  const navigation = useNavigation();
  const [question, setQuestion] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [options, setOptions] = useState(['', '', '', '']);
  const [correctAnswer, setCorrectAnswer] = useState(0);
  const [level, setLevel] = useState('easy');
  const [score, setScore] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [showLevelDropdown, setShowLevelDropdown] = useState(false);


  const handleAdd = async () => {
    if (!question.trim()) {
      return Alert.alert('Lỗi', 'Vui lòng nhập nội dung câu hỏi');
    }

    if (options.some(opt => !opt.trim())) {
      return Alert.alert('Lỗi', 'Vui lòng nhập đầy đủ các đáp án');
    }

    if (correctAnswer < 0 || correctAnswer > 3) {
      return Alert.alert('Lỗi', 'Chỉ số đáp án đúng phải từ 0 đến 3');
    }

    setIsLoading(true);
    try {
      await axios.post(`${API_URL}/api/questions`, {
        question_text: question,
        image_url: imageUrl,
        option: options,
        correct_answer: correctAnswer,
        level,
        score
      });
      Alert.alert('Thành công', 'Đã thêm câu hỏi mới');
      navigation.goBack();
    } catch (err) {
      Alert.alert('Lỗi', err.response?.data?.message || 'Có lỗi xảy ra');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ImageBackground
        source={require('../assets/football-bg.jpg')}
        style={styles.background}
        blurRadius={3}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.keyboardAvoidingView}
        >
          <ScrollView contentContainerStyle={styles.container}>
            <View style={styles.card}>
              <Text style={styles.title}>THÊM CÂU HỎI MỚI</Text>

              {/* Câu hỏi */}
              <View style={styles.inputContainer}>
                <Ionicons name="help-circle-outline" size={20} color="#27ae60" style={styles.inputIcon} />
                <TextInput 
                  placeholder="Nhập câu hỏi"
                  placeholderTextColor="#95a5a6"
                  value={question} 
                  onChangeText={setQuestion} 
                  style={styles.input} 
                  multiline
                />
              </View>

              {/* Hình ảnh */}
              <View style={styles.inputContainer}>
                <Ionicons name="image-outline" size={20} color="#27ae60" style={styles.inputIcon} />
                <TextInput 
                  placeholder="URL hình ảnh (nếu có)"
                  placeholderTextColor="#95a5a6"
                  value={imageUrl} 
                  onChangeText={setImageUrl} 
                  style={styles.input} 
                />
              </View>
              {imageUrl ? (
                <Image 
                  source={{ uri: imageUrl }} 
                  style={styles.image} 
                  resizeMode="contain" 
                />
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
                    placeholder={`Nhập đáp án ${index + 1}`}
                    placeholderTextColor="#95a5a6"
                    value={opt}
                    onChangeText={(text) => {
                      const newOptions = [...options];
                      newOptions[index] = text;
                      setOptions(newOptions);
                    }}
                    style={styles.optionInput}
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
                    placeholder="Điểm"
                    placeholderTextColor="#95a5a6"
                    value={score.toString()}
                    onChangeText={(val) => setScore(Number(val) || 0)}
                    keyboardType="numeric"
                    style={styles.input}
                  />
                </View>
              </View>

                {/* Dropdown List */}
                {showLevelDropdown && (
                  <View style={styles.dropdown}>
                    {['easy', 'medium', 'hard'].map((item) => (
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


              {/* Nút thêm */}
              <TouchableOpacity 
                style={styles.addButton}
                onPress={handleAdd}
                disabled={isLoading}
              >
                {isLoading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <>
                    <Ionicons name="add-circle-outline" size={24} color="#fff" />
                    <Text style={styles.addButtonText}>THÊM CÂU HỎI</Text>
                  </>
                )}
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
    borderColor: 'rgba(39, 174, 96, 0.3)', // Green border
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
  row: {
    flexDirection: 'row',
    marginBottom: 15,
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
    paddingVertical: 12,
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
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#27ae60',
  },
  addButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#27ae60',
    paddingVertical: 12,
    borderRadius: 30,
    marginTop: 20,
  },
  addButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    marginLeft: 8,
    fontFamily: 'Roboto-Medium',
  },
  dropdown: {
  backgroundColor: 'rgba(255, 255, 255, 0.1)',
  borderRadius: 10,
  marginTop: -10,
  marginBottom: 15,
  borderWidth: 1,
  borderColor: 'rgba(255, 255, 255, 0.2)',
},
dropdownItem: {
  paddingVertical: 12,
  paddingHorizontal: 15,
  borderBottomWidth: 1,
  borderBottomColor: 'rgba(255, 255, 255, 0.1)',
},
dropdownText: {
  color: '#fff',
  fontFamily: 'Roboto-Regular',
}
});
