import './App.css';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { LoginPage } from './Components/loginPage';
import { SignupPage } from './Components/signupPage';
import { ForgotPassword } from './Components/forgotPassword';
import { HomePage } from './Components/homePage';
import { PrivateRoute } from './Components/privateRoute';
import { Dashboard } from './Components/dashboard';


function App() {
  return (
    <div className='App'>
      <Router>
        <Routes>
          <Route path="/" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route path="/forgotpassword" element={<ForgotPassword />} />
          <Route path="/home" element={<PrivateRoute><HomePage /></PrivateRoute>} />
          <Route path="/dashboard" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
        </Routes>
      </Router>
    </div>
    
  );

}

export default App;
