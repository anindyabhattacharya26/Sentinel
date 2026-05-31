import React, { useState } from 'react';
import '../pages/loginPage.css'; 
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';

export const LoginPage = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = async () => {
    try {
      const response = await axios.post('http://127.0.0.1:8000/auth/login', {
        username,
        password
      });
      
      // Save a simple token to localStorage
      localStorage.setItem('token', 'true');
      localStorage.setItem('username', username);

      // Redirect to home
      navigate('/home');
    } catch (err) {
      setError(err.response?.data?.detail || 'Login failed');
    }
  };

  return (
    <div className="login-page">
      <div className="login-container">
        <div className="login-header">
          <h1 style={{ fontFamily: 'Orbitron' }}>SENTINEL</h1>
        </div>
        <div className="login-footer">
          <h1 style={{ fontFamily: 'Orbitron' }}>LOGIN</h1>
        </div>
        <div className='form-box'>
          <input type="text" className='input-field' placeholder='Username' value={username} onChange={(e) => setUsername(e.target.value)} />
          <input type="password" className='input-field' placeholder='Password' value={password} onChange={(e) => setPassword(e.target.value)}/>
          <button className='login-btn' onClick={handleLogin}>LOGIN</button>
          <div className='form-links'>
            <Link to="/forgotpassword" className="link">Forgot Password?</Link>
            <Link to="/signup" className="link">Sign Up</Link>
          </div>
          {error && <p className="error">{error}</p>}
        </div>
      </div>
    </div>
  )
}
