import React, { useState } from 'react';
import '../pages/signupPage.css';

export const SignupPage = () => {
  const [formData, setFormData] = useState({
    name: '',
    username: '',
    email: '',
    password: '',
    confirmPassword: ''
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (formData.password !== formData.confirmPassword) {
      alert("Passwords do not match!");
      return;
    }

    try {
      const response = await fetch("http://localhost:8000/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            name: formData.name,
            username: formData.username,
            email: formData.email,
            password: formData.password,
            confirmPassword: formData.confirmPassword,
        }),
      });


      const data = await response.json();

      if (response.ok) {
        alert("Signup successful!");
        console.log(data);
        window.location.href = "/"; // Redirect to login
      } else {
        alert(data.detail || "Signup failed");
      }
    } catch (error) {
      console.error("Error during signup:", error);
      alert("Server error. Please try again.");
    }
  };

  return (
    <div className='signupPage'>
      <div className='signup-container'>
        <div className="signup-header">
          <h1 style={{ fontFamily: 'Orbitron' }}>SENTINEL</h1>
        </div>
        <div className="signup-footer">
          <h1 style={{ fontFamily: 'Orbitron' }}>SIGN UP</h1>
        </div>
        <form className='form-box' onSubmit={handleSubmit}>
          <input type="text" name="name" className='input-field' placeholder='Name' onChange={handleChange} required />
          <input type="text" name="username" className='input-field' placeholder='Username' onChange={handleChange} required />
          <input type="email" name="email" className='input-field' placeholder='Email' onChange={handleChange} required />
          <input type="password" name="password" className='input-field' placeholder='Password' onChange={handleChange} maxLength={72} required />
          <input type="password" name="confirmPassword" className='input-field' placeholder='Confirm Password' onChange={handleChange} required />
          <button type="submit" className='signup-btn'>SIGN UP</button>
        </form>
      </div>
    </div>
  );
};
