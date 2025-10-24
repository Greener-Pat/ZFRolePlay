import React, { useState, useContext } from "react";
import { UserContext } from "../context/UserContext";
import "./Login.css";

const Login = ({ onLoginSuccess }) => {
	const [activeTab, setActiveTab] = useState("login");
	const [isLoading, setIsLoading] = useState(false);
	const [form, setForm] = useState({
		username: "",
		password: "",
		confirmPassword: "",
	});
	const { login } = useContext(UserContext);

    const baseUrl = import.meta.env.VITE_BASE_URL;
	// 统一处理输入
	const handleChange = (e) => {
		setForm({ ...form, [e.target.name]: e.target.value });
	};

	// 登录 / 注册 提交
	const handleSubmit = async (e) => {
		e.preventDefault();

		const { username, password, confirmPassword } = form;
		if (!username || !password) {
			alert("请填写完整信息");
			return;
		}

		// 注册时检查两次密码是否一致
		if (activeTab === "register" && password !== confirmPassword) {
			alert("两次输入的密码不一致！");
			return;
		}

		setIsLoading(true);

		try {
			const res = await fetch(
				activeTab === "login"
				? `${baseUrl}/api/login`
				: `${baseUrl}/api/register`,
				{
					method: "POST",
					headers: { "Content-Type": "application/json" },
					body: JSON.stringify({ username, password }),
				}
			);

			const data = await res.json();

			if (res.ok && !data.error) {
				if (activeTab === "register") {
					// 注册成功后，自动登录
					const loginRes = await fetch(`${baseUrl}/api/login`, {
					method: "POST",
					headers: { "Content-Type": "application/json" },
					body: JSON.stringify({ username, password }),
					});
					const loginData = await loginRes.json();

					if (loginRes.ok && !loginData.error) {
						login(loginData.user);
						localStorage.setItem("user", JSON.stringify(loginData.user));
						onLoginSuccess(loginData.user);
					} else {
						alert("注册成功，但自动登录失败，请手动登录。");
						setActiveTab("login");
					}
				} else {
					// 登录分支
					login(data.user);
					localStorage.setItem("user", JSON.stringify(data.user));
					onLoginSuccess(data.user);
				}
			} else {
				alert(data.error || "操作失败，请重试。");
			}
		} catch (err) {
			console.error("请求出错:", err);
			alert("服务器连接失败，请稍后再试。");
		} finally {
			setIsLoading(false);
		}
	};

	return (
		<div className="login-container">
		{/* 左侧介绍区域 */}
		<div className="left-panel">
			<div className="logo">🤖</div>
			<h1 className="title">智峰RolePlay</h1>
			<p className="desc">
			探索无限可能的世界，与超拟人AI智能体互动。
			创建个性化角色，开启沉浸式冒险之旅。
			</p>
		</div>

		{/* 右侧表单区域 */}
		<div className="right-panel">
			{/* Tab切换 登录 / 注册 */}
			<div className="tab-switch">
			<div
				className={`tab-option ${activeTab === "login" ? "active" : ""}`}
				onClick={() => {
					setActiveTab("login");
					setForm({ username: "", password: "", confirmPassword: "" }); // ✅ 清空表单
				}}
			>
				登录
			</div>
			<div
				className={`tab-option ${activeTab === "register" ? "active" : ""}`}
				onClick={() => {
					setActiveTab("register");
					setForm({ username: "", password: "", confirmPassword: "" }); // ✅ 清空表单
				}}
			>
				注册
			</div>
			</div>

			{/* 登录表单 */}
			{activeTab === "login" && (
			<form className="form-content" onSubmit={handleSubmit}>
				<div className="input-group">
				<input
					type="text"
					name="username"
					placeholder="请输入账号"
					value={form.username}
					onChange={handleChange}
					required
				/>
				</div>
				<div className="input-group">
				<input
					type="password"
					name="password"
					placeholder="请输入密码"
					value={form.password}
					onChange={handleChange}
					required
				/>
				</div>
				<button type="submit" className="login-btn" disabled={isLoading}>
				{isLoading ? "登录中..." : "登录"}
				</button>
			</form>
			)}

			{/* 注册表单 */}
			{activeTab === "register" && (
			<form className="form-content" onSubmit={handleSubmit}>
				<div className="input-group">
				<input
					type="text"
					name="username"
					placeholder="请输入用户名"
					value={form.username}
					onChange={handleChange}
					required
				/>
				</div>
				<div className="input-group">
				<input
					type="password"
					name="password"
					placeholder="设置密码"
					value={form.password}
					onChange={handleChange}
					required
				/>
				</div>
				<div className="input-group">
				<input
					type="password"
					name="confirmPassword"
					placeholder="确认密码"
					value={form.confirmPassword}
					onChange={handleChange}
					required
				/>
				</div>
				<button type="submit" className="login-btn" disabled={isLoading}>
				{isLoading ? "注册中..." : "注册"}
				</button>
			</form>
			)}
		</div>
		</div>
	);
};

export default Login;
