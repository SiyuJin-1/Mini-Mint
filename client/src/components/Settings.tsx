import React from 'react'
import { User, Bell, Shield, Palette } from 'lucide-react'

const Settings: React.FC = () => {
  return (
    <div className="settings">
      <h1>Settings</h1>
      
      <div className="settings-grid">
        <div className="card">
          <h2>
            <User className="section-icon" />
            Profile
          </h2>
          <div className="setting-item">
            <label>Name</label>
            <input type="text" defaultValue="John Doe" />
          </div>
          <div className="setting-item">
            <label>Email</label>
            <input type="email" defaultValue="john@example.com" />
          </div>
          <button className="btn">Save Changes</button>
        </div>

        <div className="card">
          <h2>
            <Bell className="section-icon" />
            Notifications
          </h2>
          <div className="setting-item">
            <label>
              <input type="checkbox" defaultChecked />
              Email notifications
            </label>
          </div>
          <div className="setting-item">
            <label>
              <input type="checkbox" />
              SMS notifications
            </label>
          </div>
          <div className="setting-item">
            <label>
              <input type="checkbox" defaultChecked />
              Budget alerts
            </label>
          </div>
        </div>

        <div className="card">
          <h2>
            <Shield className="section-icon" />
            Security
          </h2>
          <div className="setting-item">
            <label>Current Password</label>
            <input type="password" />
          </div>
          <div className="setting-item">
            <label>New Password</label>
            <input type="password" />
          </div>
          <div className="setting-item">
            <label>Confirm Password</label>
            <input type="password" />
          </div>
          <button className="btn">Update Password</button>
        </div>

        <div className="card">
          <h2>
            <Palette className="section-icon" />
            Appearance
          </h2>
          <div className="setting-item">
            <label>Theme</label>
            <select defaultValue="light">
              <option value="light">Light</option>
              <option value="dark">Dark</option>
              <option value="auto">Auto</option>
            </select>
          </div>
          <div className="setting-item">
            <label>Currency</label>
            <select defaultValue="USD">
              <option value="USD">USD ($)</option>
              <option value="EUR">EUR (€)</option>
              <option value="GBP">GBP (£)</option>
            </select>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Settings
