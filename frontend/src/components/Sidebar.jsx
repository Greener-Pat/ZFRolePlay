import React, { useState } from "react";
import "./Sidebar.css";
import websiteLogo from "../assets/tmp.avif";
import userAvatar from "../assets/tmp.avif";

const Sidebar = ({ page, setPage, onLogout }) => {
	const [showMenu, setShowMenu] = useState(false);

	const handleLogout = () => {
		if (window.confirm("确定要退出登录吗？")) {
			onLogout(); // 调用 App 的退出逻辑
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
				{/* 顶部网站图标 */}
				<div className="sidebar-top">
					<div className="logo-container">
						<img src={websiteLogo} alt="网站图标" className="logo" />
						<h1 className="app-title">智峰RolePlay</h1>
					</div>
				</div>

				{/* 中间导航菜单 */}
				<div className="sidebar-menu">
					<div
						className={`menu-item ${page === "plaza" ? "active" : ""}`}
						onClick={() => setPage("plaza")}
					>
						角色广场
					</div>

					{/* ✅ 新增"创建角色"选项 */}
					<div
						className={`menu-item ${page === "create" ? "active" : ""}`}
						onClick={() => setPage("create")}
					>
						创建角色
					</div>
				</div>
			</div>

			{/* 底部用户信息 */}
			<div className="sidebar-bottom">
				<div className="user-section">
					<img
						src={userAvatar}
						alt="用户头像"
						className="avatar"
						onClick={() => setShowMenu(!showMenu)}
					/>
					<span className="username">
						{user?.username || "未登录"}
					</span>

					{showMenu && (
						<div className="user-menu">
							<div className="menu-item" onClick={handleLogout}>
								退出登录
							</div>
						</div>
					)}
				</div>
			</div>
		</div>
	);
};

export default Sidebar;