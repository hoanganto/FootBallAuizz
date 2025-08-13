import { createStackNavigator } from '@react-navigation/stack';
import { NavigationContainer } from '@react-navigation/native';
import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';
import HomeScreen from '../screens/HomeScreen';
import AdminScreen from '../screens/AdminScreen';
import QuizScreen from '../screens/QuizScreen';  // Thêm màn hình Quiz
import QuizResultScreen from '../screens/QuizResultScreen';
import LeaderboardScreen from '../screens/LeaderboardScreen';
import QuestionManager from '../screens/QuestionManagerScreen'
import AddQuestionScreen from '../screens/AddQuestionScreen';
import EditQuestionScreen from '../screens/EditQuestionScreen';
import QuizReviewScreen from '../screens/QuizReviewScreen';

const Stack = createStackNavigator();

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Login">
        <Stack.Screen 
          name="Login" 
          component={LoginScreen} 
          options={{ headerShown: false }}
        />
        <Stack.Screen 
          name="Register" 
          component={RegisterScreen} 
          options={{ 
            title: '',
            headerStyle: { backgroundColor: 'black' },
            headerTintColor: 'white'
          }} 
        />
        <Stack.Screen 
          name="Home" 
          component={HomeScreen} 
          options={{ 
            headerShown: false
          }} 
        />
        <Stack.Screen 
          name="Admin" 
          component={AdminScreen} 
          options={{ 
            headerShown: false
          }} 
        />
        <Stack.Screen 
          name="Quiz" 
          component={QuizScreen}  // Thêm màn hình Quiz
          options={{ 
            title: '',
            headerShown: false
          }} 
        />
        <Stack.Screen 
          name="QuizResult"    // Đảm bảo tên này khớp với tên bạn sử dụng khi điều hướng
          component={QuizResultScreen} 
          options={{ 
            title: '',
            headerShown: false
          }} 
        />
        <Stack.Screen name="Leaderboard" component={LeaderboardScreen}
        options={{ 
            title: '',
            headerStyle: { backgroundColor: 'black' },
            headerTintColor: 'white'
          }} 
         />
          <Stack.Screen name="QuestionManager" component={QuestionManager}
          options={{ 
            title: '',
            headerStyle: { backgroundColor: 'black' },
            headerTintColor: 'white'
          }} 
         />
          <Stack.Screen name="AddQuestion" component={AddQuestionScreen}
           options={{ 
            title: '',
            headerStyle: { backgroundColor: 'black' },
            headerTintColor: 'white'
          }}  
           />
          <Stack.Screen name="EditQuestion" component={EditQuestionScreen}
           options={{ 
            title: '',
            headerStyle: { backgroundColor: 'black' },
            headerTintColor: 'white'
          }} 
           />
           <Stack.Screen name="QuizReview" component={QuizReviewScreen}
           options={{ 
            title: '',
            headerStyle: { backgroundColor: 'black' },
            headerTintColor: 'white'
          }} 
            />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
