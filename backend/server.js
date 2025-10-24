import express from "express";
import fetch from "node-fetch";
import cors from "cors";
import mysql from "mysql2/promise";
import bcrypt from "bcrypt";
import path from "path";
import fs from "fs";
import dotenv from "dotenv";
import { fileURLToPath } from "url";

dotenv.config(); // 读取 .env 文件中的环境变量

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(cors());
app.use(express.json());

let db;

(async () => {
	try {
		// ✅ 建立 MySQL 连接
		db = await mysql.createConnection({
			host: process.env.DB_HOST || "localhost",
			user: process.env.DB_USER || "root",
			password: process.env.DB_PASS,
			database: process.env.DB_NAME || "roleplay",
		});

		console.log("✅ 已连接到 MySQL 数据库");

		// ✅ 创建表（MySQL 语法）
		await db.execute(`
			CREATE TABLE IF NOT EXISTS characters (
				id INT AUTO_INCREMENT PRIMARY KEY,
				name VARCHAR(100),
				category VARCHAR(100),
				image TEXT,
				world TEXT,
				info TEXT,
				personality TEXT,
				currentScene TEXT
			)
		`);

		await db.execute(`
			CREATE TABLE IF NOT EXISTS users (
				id INT AUTO_INCREMENT PRIMARY KEY,
				username VARCHAR(100) UNIQUE,
				password TEXT
			)
		`);

		await db.execute(`
			CREATE TABLE IF NOT EXISTS scores (
				id INT AUTO_INCREMENT PRIMARY KEY,
				char_id INT,
				hardScores JSON,
				softScores JSON,
				extraScores JSON,
				comments JSON,
				messages JSON,
				submittedAt DATETIME
			)
		`);

		// ✅ 检查是否已有角色数据
		const [countRows] = await db.execute("SELECT COUNT(*) AS count FROM characters");
		const count = countRows[0].count;

		if (count === 0) {
			console.log("从 JSON 文件插入初始角色数据...");

			const jsonPath = path.resolve("./characters.json");
			if (fs.existsSync(jsonPath)) {
				const jsonData = fs.readFileSync(jsonPath, "utf-8");
				const characters = JSON.parse(jsonData);

				for (const char of characters) {
				await db.execute(
					`
					INSERT INTO characters 
					(name, category, image, world, info, personality, currentScene)
					VALUES (?, ?, ?, ?, ?, ?, ?)
					`,
					[
						char.name,
						char.category,
						char.image || "/assets/tmp.avif",
						char.world || "",
						char.info || "",
						char.personality || "",
						char.currentScene || "",
					]
				);
				}

				console.log("✅ 初始角色数据导入完成。");
			} else {
				console.warn("⚠️ 未找到 characters.json，跳过初始化。");
			}
		}
	} catch (err) {
		console.error("❌ MySQL 初始化失败:", err);
		process.exit(1);
	}
})();


// 注册接口
app.post("/api/register", async (req, res) => {
	const { username, password } = req.body;
	if (!username || !password)
		return res.status(400).json({ error: "用户名和密码不能为空" });

	try {
		const [existingRows] = await db.execute(
		"SELECT * FROM users WHERE username = ?",
		[username]
		);
		const existing = existingRows[0];

		if (existing) {
		return res.status(400).json({ error: "该用户名已被注册" });
		}

		const hashedPassword = await bcrypt.hash(password, 10);
		await db.execute("INSERT INTO users (username, password) VALUES (?, ?)", [
		username,
		hashedPassword,
		]);

		res.json({ message: "注册成功" });
	} catch (err) {
		console.error("注册出错:", err);
		res.status(500).json({ error: "服务器内部错误" });
	}
});


// 登录接口
app.post("/api/login", async (req, res) => {
	const { username, password } = req.body;
	if (!username || !password)
		return res.status(400).json({ error: "用户名和密码不能为空" });

	try {
		const [rows] = await db.execute("SELECT * FROM users WHERE username = ?", [
		username,
		]);
		const user = rows[0];

		if (!user) return res.status(400).json({ error: "用户不存在" });

		const valid = await bcrypt.compare(password, user.password);
		if (!valid) return res.status(400).json({ error: "密码错误" });

		res.json({ message: "登录成功", user: { id: user.id, username: user.username } });
	} catch (err) {
		console.error("登录出错:", err);
		res.status(500).json({ error: "服务器内部错误" });
	}
});


// 获取所有角色
app.get("/api/characters", async (req, res) => {
	try {
		const [rows] = await db.execute("SELECT * FROM characters");

		const characters = rows.map((c) => {
			return {
				...c,
			};
		});

		res.json(characters);
	} catch (err) {
		console.error("获取角色失败:", err);
		res.status(500).json({ error: "获取角色失败" });
	}
});


// 新增角色
app.post("/api/characters/add", async (req, res) => {
	const { name, category, image, world, info, personality, currentScene } = req.body;

	if (!name || !category) {
		return res.status(400).json({ error: "角色名和分类不能为空" });
	}

	try {
		await db.execute(
		`
		INSERT INTO characters 
		(name, category, image, world, info, personality, currentScene)
		VALUES (?, ?, ?, ?, ?, ?, ?)
		`,
		[
			name,
			category,
			image || "/assets/tmp.avif",
			world || "",
			info || "",
			personality || "",
			currentScene || ""
		]
		);

		res.json({ success: true, message: "角色创建成功！" });
	} catch (err) {
		console.error("新增角色失败:", err);
		res.status(500).json({ error: "服务器错误，无法添加角色" });
	}
});


// 提交评分
app.post("/api/submit-score", async (req, res) => {
	const { hardScores, softScores, extraScores, comments, char_id, messages } = req.body;
	const now = new Date();
	const formatted = now.toISOString().slice(0, 19).replace("T", " "); 
  	try {
		await db.execute(
			`
			INSERT INTO scores 
			(char_id, hardScores, softScores, extraScores, comments, messages, submittedAt)
			VALUES (?, ?, ?, ?, ?, ?, ?)
			`,
			[
				JSON.stringify(char_id || {}),
				JSON.stringify(hardScores || {}),
				JSON.stringify(softScores || {}),
				JSON.stringify(extraScores || {}),
				JSON.stringify(comments || {}),
				JSON.stringify(messages || []),
				formatted
			]
		);

		res.json({ success: true, message: "评分数据已成功保存！" });
	} catch (err) {
		console.error("❌ 保存评分数据失败:", err);
		res.status(500).json({ error: "服务器错误，无法保存评分数据" });
	}
});


// ✅ 导出评分为 JSON
app.get("/api/export/scores/json", async (req, res) => {
  try {
    const [scores] = await db.execute("SELECT * FROM scores ORDER BY submittedAt DESC");
    const filePath = "./scores_export.json";
    fs.writeFileSync(filePath, JSON.stringify(scores, null, 2), "utf-8");
    res.download(filePath, "scores_export.json");
  } catch (err) {
    console.error("导出 JSON 失败:", err);
    res.status(500).json({ error: "导出失败" });
  }
});

const role_path = path.resolve(__dirname, "prompts/virtual.md");
const emotion_path = path.resolve(__dirname, "prompts/emotion.md");
const story_path = path.resolve(__dirname, "prompts/story.md");

const role_temp = fs.readFileSync(role_path, "utf-8");
const emotion_temp = fs.readFileSync(emotion_path, "utf-8");
const story_temp = fs.readFileSync(story_path, "utf-8");

// 填充占位符
function fillTemplate(params) {
	let prompt = ""
	if (params.type == "虚拟角色" || params.type == "原创角色") {
		prompt = role_temp
	} else if (params.type == "互动小说") {
		prompt = story_temp
	} else {
		prompt = emotion_temp
	}

	for (const key in params) {
		const regex = new RegExp(`\\{${key}\\}`, "g");
		prompt = prompt.replace(regex, params[key] || "");
	}
	return prompt;
}

app.post("/api/chat", async (req, res) => {
	const { model, api_key, url, type, char_card, history } = req.body;

	// 参数校验
	if (!model || !api_key || !url || !type || !char_card || !history) {
		return res.status(400).json({ error: "缺少参数" });
	}

	// 构建提示词
	const prompt = fillTemplate({
		type,
		char_card,
		history: history || ""
	});

	try {
		const response = await fetch("https://llm-proxy.miracleplus.com/v1/chat/completions", {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
				"Authorization": `Bearer ${api_key}`,
			},
			body: JSON.stringify({
				model,
				messages: [
					{ role: "user", content: prompt},
				],
			}),
		});

		// 处理非 200 响应
		if (!response.ok) {
			const errText = await response.text();
			console.error("❌ 模型接口响应异常:", errText);
			return res.status(response.status).json({
				reply: `模型接口错误（${response.status}）`,
			});
		}

		const data = await response.json();

		// 兼容性：有时 mircaleplus 返回的结构不同
		const reply =
		data?.choices?.[0]?.message?.content ||
		data?.message ||
		data?.text ||
		"暂时无法回复";

		res.json({ reply });
	} catch (err) {
		console.error("❌ 模型对话出错:", err);
		res.status(500).json({ reply: "请求失败，请稍后再试。" });
	}
});

// ✅ 启动服务器
app.listen(3001, () => console.log("✅ Server running on port 3001"));
