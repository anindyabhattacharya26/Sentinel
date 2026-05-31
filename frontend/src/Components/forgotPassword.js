import React from 'react'
import '../pages/forgotPassword.css' 

export const ForgotPassword = () => {
  return (
    <div>
        <div className='fp-Page'>
            <div className='fp-container'>
                <div className="fp-header">
                    <h1 style={{ fontFamily: 'Orbitron' }}>SENTINEL</h1>
                </div>
                <div className="fp-footer">
                    <h1 style={{ fontFamily: 'Orbitron' }}>PASSWORD RESET</h1>
                </div>
                <div className='form-box'>
                    <input type="email" className='input-field' placeholder='EMAIL' />
                    <button className='next'>NEXT</button>
                </div>
            </div>
        </div>
    </div>
  )
}

