import React, { useState, useEffect } from "react";
import Sidebar from "./components/Sidebar";
import CharacterPlaza from "./CharacterPlaza";
import CharacterChat from "./CharacterChat";
import CreateCharacter from "./CreateCharacter";
import Login from "./components/Login";
import "./App.css";

function App() {
  // ✅ 登录状态
  const [isLoggedIn, setIsLoggedIn] = useState(() => {
    return !!localStorage.getItem("user");
  });

  // ✅ 页面状态
  const [page, setPage] = useState("plaza");

  // ✅ 当前选中角色
  const [currentCharacter, setCurrentCharacter] = useState(null);

  // ✅ API 配置状态
  const [apiConfig, setApiConfig] = useState({
    model: "",
    apiUrl: "",
    apiKey: ""
  });

  // 从 localStorage 恢复 API 配置
  useEffect(() => {
    const stored = localStorage.getItem("userApi");
    if (stored) {
      setApiConfig(JSON.parse(stored));
    }
  }, []);

  // 登录成功
  const handleLoginSuccess = (userData) => {
    localStorage.setItem("user", JSON.stringify(userData));
    setIsLoggedIn(true);
    setPage("plaza");
  };

  // 退出登录
  const handleLogout = () => {
    localStorage.removeItem("user");
    setIsLoggedIn(false);
    setCurrentCharacter(null);
  };

  // 登录判断
  if (!isLoggedIn) {
    return <Login onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="app">
      {/* Sidebar 传入 API 配置状态和修改函数 */}
      <Sidebar
        page={page}
        setPage={setPage}
        onLogout={handleLogout}
        apiConfig={apiConfig}
        setApiConfig={setApiConfig}
      />

      <div className="main-content">
        {page === "plaza" && (
          <CharacterPlaza
            onSelect={(char) => {
              setCurrentCharacter(char);
              setPage("chat");
            }}
          />
        )}

        {page === "create" && <CreateCharacter />}

        {page === "chat" && currentCharacter && (
          <CharacterChat
            character={currentCharacter}
            apiConfig={apiConfig} // 传入 API 配置
          />
        )}
      </div>
    </div>
  );
}

export default App;
