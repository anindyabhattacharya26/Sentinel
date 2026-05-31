import React, { useState } from 'react';
import '../pages/homePage.css';
import { Link, useNavigate } from 'react-router-dom';
import SidebarChat from './sidebarChat';

export const HomePage = () => {
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarExpanded, setSidebarExpanded] = useState(false);
  const [messages, setMessages] = useState([]);

  const [ip, setIp] = useState("");
  const [scanResult, setScanResult] = useState(null);
  const [scanned, setScanned] = useState(false); // NEW: controls position shift

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('username');
    navigate('/');
  };

  const openSidebar = () => setSidebarOpen(true);
  const closeSidebar = () => {
    setSidebarOpen(false);
    setSidebarExpanded(false);
  };
  const expandSidebar = () => setSidebarExpanded(true);
  const closeExpanded = () => setSidebarExpanded(false);

  const handleScan = async () => {
    if (!ip.trim()) return;
    setScanned(true); // shift the section left
    try {
      const response = await fetch("http://localhost:8000/scan/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ target: ip }),
      });
      const data = await response.json();
      setScanResult(data.data);
    } catch (error) {
      console.error("Error scanning:", error);
    }
  };

  return (
    <div className='home-page'>
      {/* Top Bar */}
      <div className='top-bar'>
        <h1 className='logo'>SENTINEL</h1>
        <div className='user-section'>
          <Link to="/dashboard" className="link">
            <span className='hello-user'>Hello, {localStorage.getItem('username')}</span>
          </Link>
          <button className='logout-btn' onClick={handleLogout}>Logout</button>
        </div>
      </div>

      {/* Main Content */}
      <div className='home-content'>
        {!sidebarOpen && (
          <button className="open-btn" onClick={openSidebar}>☰</button>
        )}

        {sidebarOpen && (
          <div className={`sidebar ${sidebarExpanded ? 'expanded' : ''}`}>
            <div className='sidebar-header'>
              {!sidebarExpanded ? (
                <button onClick={expandSidebar}>⬆️</button>
              ) : (
                <button onClick={closeExpanded}>⬇️</button>
              )}
              <button onClick={closeSidebar}>❌</button>
            </div>
            <div className='sidebar-content'>
              <SidebarChat messages={messages} setMessages={setMessages} />
            </div>
          </div>
        )}

        {sidebarExpanded && <div className="overlay" onClick={closeExpanded}></div>}

        {/* IP Scanner Section */}
        <div className={`ip-scan-section ${scanned ? 'scanned' : ''}`}>
          <label htmlFor="ipAddress">Enter IP Address:</label>
          <input
            type="text"
            id="ipAddress"
            placeholder="e.g. 192.168.1.1"
            className="ip-input"
            value={ip}
            onChange={(e) => setIp(e.target.value)}
          />
          <button className="scan-btn" onClick={handleScan}>Start Scan</button>

          {scanResult && (
            <pre className="scan-output">
              {JSON.stringify(scanResult, null, 2)}
            </pre>
          )}
        </div>
      </div>
    </div>
  );
};
