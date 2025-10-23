import React, { useState } from "react";
import Sidebar from "./components/Sidebar";
import CharacterPlaza from "./CharacterPlaza";
import CharacterChat from "./CharacterChat";
import CreateCharacter from "./CreateCharacter";
import Login from "./components/Login";
import "./App.css";

function App() {
	// ✅ 先定义状态
	const [isLoggedIn, setIsLoggedIn] = useState(() => {
		// 从 localStorage 恢复登录状态
		return !!localStorage.getItem("user");
	});

	const [page, setPage] = useState("plaza");
	const [currentCharacter, setCurrentCharacter] = useState(null);

	// 登录成功
	const handleLoginSuccess = (userData) => {
		console.log("to login")
		localStorage.setItem("user", JSON.stringify(userData)); // 保存用户信息
		setIsLoggedIn(true);
		setPage("plaza");
	};

	// 退出登录
	const handleLogout = () => {
		localStorage.removeItem("user");
		setIsLoggedIn(false);
		setCurrentCharacter(null);
	};

	// ✅ 登录判断放在状态定义之后
	if (!isLoggedIn) {
		return <Login onLoginSuccess={handleLoginSuccess} />;
	}

	return (
		<div className="app">
			<Sidebar page={page} setPage={setPage} onLogout={handleLogout} />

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
				<CharacterChat character={currentCharacter} />
				)}
			</div>
		</div>
	);
}

export default App;
