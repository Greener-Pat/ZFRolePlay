import React, { createContext, useState, useEffect, useContext } from "react";

// 创建上下文
export const UserContext = createContext(null);

// 提供器组件
export const UserProvider = ({ children }) => {
  const [user, setUser] = useState(null);

  // ✅ 页面刷新时从 localStorage 恢复登录状态（防止 JSON.parse 报错）
  useEffect(() => {
    try {
      const savedUser = localStorage.getItem("user");
      if (!savedUser || savedUser === "undefined" || savedUser === "null") return;

      const parsed = JSON.parse(savedUser);
      if (parsed && typeof parsed === "object") {
        setUser(parsed);
      }
    } catch (err) {
      console.warn("UserContext: 无法解析用户数据，已清除。", err);
      localStorage.removeItem("user"); // ✅ 清除损坏的数据
    }
  }, []);

  // ✅ 登录后保存到 localStorage
  const login = (userData) => {
    try {
      setUser(userData);
      localStorage.setItem("user", JSON.stringify(userData));
    } catch (err) {
      console.error("UserContext: 保存用户数据失败", err);
    }
  };

  // ✅ 登出
  const logout = () => {
    setUser(null);
    localStorage.removeItem("user");
  };

  return (
    <UserContext.Provider value={{ user, login, logout }}>
      {children}
    </UserContext.Provider>
  );
};

// 自定义 Hook
export const useUser = () => useContext(UserContext);
