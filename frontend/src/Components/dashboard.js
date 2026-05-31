import React, { useState } from "react";
import '../pages/dashboard.css';
import { useNavigate } from 'react-router-dom';


export const Dashboard = () => {
    const navigate = useNavigate();
    const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('username');
    navigate('/');
    };
    const handleHome = () => {
    navigate('/home');
    };
    const [activeTab, setActiveTab] = useState("details");
    return (
        <div className='dashboard'>
            {/* Top Bar */}
            <div className='top-bar'>
                <h1 className='logo'>SENTINEL</h1>
                <div className='user-section'>
                    <button className='home-btn' onClick={handleHome}>Home</button>
                    <button className='logout-btn' onClick={handleLogout}>Logout</button>
                </div>
            </div>
            <div className='dashboard-content'>
                <h2 className='username'>{localStorage.getItem('username')}</h2>
                <p>This is where you can manage your settings and view your activity.</p>
            </div>
             <div className="tabs">
                <button
                className={activeTab === "details" ? "tab active" : "tab"}
                onClick={() => setActiveTab("details")}
                >
                Account Details
                </button>
                <button
                className={activeTab === "reports" ? "tab active" : "tab"}
                onClick={() => setActiveTab("reports")}
                >
                Your Reports
                </button>
                <button
                className={activeTab === "history" ? "tab active" : "tab"}
                onClick={() => setActiveTab("history")}
                >
                Scan History
                </button>
            </div>

            <hr className="divider" />

            <div className="tab-content">
                {activeTab === "details" && (
                <div className="details">
                    <p><strong>Email:</strong> {localStorage.getItem('email')}</p>
                    <p><strong>Account Created:</strong> Jan 10, 2025</p>
                    <p><strong>Plan:</strong> Free Tier</p>
                </div>
                )}

                {activeTab === "reports" && (
                <div className="reports">
                    <p>Scan-Report1.pdf</p>
                    <p>Scan-Report2.pdf</p>
                </div>
                )}

                {activeTab === "history" && (
                <div className="history">
                    <p>Last Scan: October 15, 2025</p>
                    <p>Vulnerabilities Found: 3</p>
                    <p>Status: Secured</p>
                </div>
                )}
            </div>
        </div>
    )
}

