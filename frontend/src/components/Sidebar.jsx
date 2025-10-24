import React, { useState } from "react";
import ApiSettings from "../ApiSettings"; // 引入刚才写好的 API 设置组件
import "./Sidebar.css";
import websiteLogo from "../assets/tmp.avif";
import userAvatar from "../assets/tmp.avif";

const Sidebar = ({ page, setPage, onLogout, apiConfig, setApiConfig }) => {
	const [showMenu, setShowMenu] = useState(false);
	const [showApiSettings, setShowApiSettings] = useState(false); // 新增状态

	const handleLogout = () => {
		if (window.confirm("确定要退出登录吗？")) {
			onLogout();
		}
	};

	let user = null;
	try {
		const stored = localStorage.getItem("user");
		if (stored && stored !== "undefined" && stored !== "null") {
			user = JSON.parse(stored);
		}
	} catch (e) {
		console.warn("用户信息解析失败:", e);
		user = null;
	}

	return (
		<div className="sidebar">
			<div className="sidebar-top-menu">
				<div className="sidebar-top">
					<div className="logo-container">
						<img src={websiteLogo} alt="网站图标" className="logo" />
						<h1 className="app-title">智峰RolePlay</h1>
					</div>
				</div>

				<div className="sidebar-menu">
					<div
						className={`menu-item ${page === "plaza" ? "active" : ""}`}
						onClick={() => setPage("plaza")}
					>
						角色广场
					</div>
					<div
						className={`menu-item ${page === "create" ? "active" : ""}`}
						onClick={() => setPage("create")}
					>
						创建角色
					</div>
					{/* 新增 API 设置入口 */}
					<div
						className="menu-item"
						onClick={() => setShowApiSettings(true)}
					>
						API 设置
					</div>
				</div>
			</div>

			<div className="sidebar-bottom">
				<div className="user-section">
					<img
						src={userAvatar}
						alt="用户头像"
						className="avatar"
						onClick={() => setShowMenu(!showMenu)}
					/>
				<span className="username">{user?.username || "未登录"}</span>

				{showMenu && (
					<div className="user-menu">
						<div className="menu-item" onClick={handleLogout}>
							退出登录
						</div>
					</div>
				)}
				</div>
			</div>

			{/* 渲染 API 设置弹窗 */}
			{showApiSettings && (
				<ApiSettings
					apiConfig={apiConfig}          // 当前配置
					onSave={(newConfig) => {       // 保存时更新父组件状态
					setApiConfig(newConfig);
					localStorage.setItem("userApi", JSON.stringify(newConfig));
					setShowApiSettings(false);
					}}
					onClose={() => setShowApiSettings(false)}
				/>
			)}
		</div>
	);
};

export default Sidebar;
