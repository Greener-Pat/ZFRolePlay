import React, { useState } from "react";
import "./ApiSettings.css";

const ApiSettings = ({ apiConfig, onSave, onClose }) => {
  const [model, setModel] = useState(apiConfig.model || "");
  const [apiUrl, setApiUrl] = useState(apiConfig.apiUrl || "");
  const [apiKey, setApiKey] = useState(apiConfig.apiKey || "");

  const handleSave = () => {
    onSave({ model, apiUrl, apiKey });
  };

  return (
    <div className="api-settings-overlay">
      <div className="api-settings-card">
        <h2>API 管理</h2>
        <div className="api-settings">
          <label>模型名称</label>
          <input value={model} onChange={(e) => setModel(e.target.value)} />
          <label>API URL</label>
          <input value={apiUrl} onChange={(e) => setApiUrl(e.target.value)} />
          <label>API Key</label>
          <input value={apiKey} onChange={(e) => setApiKey(e.target.value)} />
        </div>
        <div className="api-settings-buttons">
          <button onClick={handleSave}>保存</button>
          <button onClick={onClose}>取消</button>
        </div>
      </div>
    </div>
  );
};


export default ApiSettings;
