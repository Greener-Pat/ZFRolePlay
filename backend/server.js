import express from "express";
import fetch from "node-fetch";
import cors from "cors";
import sqlite3 from "sqlite3";
import { open } from "sqlite";
import bcrypt from "bcrypt";
import path from "path";
import fs from "fs";

import { fileURLToPath } from "url";
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(cors());
app.use(express.json());

let db;
(async () => {
	try {
		db = await open({ filename: "./db.sqlite", driver: sqlite3.Database });
		// 其他初始化
	} catch(err) {
		console.error("❌ DB 初始化失败:", err);
		process.exit(1); // 显式退出
	}

	// ✅ 修正后的角色表结构
	await db.exec(`
		CREATE TABLE IF NOT EXISTS characters (
		id INTEGER PRIMARY KEY AUTOINCREMENT,
		name TEXT,
		category TEXT,
		image TEXT,
		world TEXT,
		info TEXT,
		personality TEXT,
		currentScene TEXT,
		message_example TEXT
		)
	`);

	// ✅ 用户表
	await db.exec(`
		CREATE TABLE IF NOT EXISTS users (
		id INTEGER PRIMARY KEY AUTOINCREMENT,
		username TEXT UNIQUE,
		password TEXT
		)
	`);

	// ✅ 评分表
	await db.exec(`
		CREATE TABLE IF NOT EXISTS scores (
		id INTEGER PRIMARY KEY AUTOINCREMENT,
		char_id INTEGER,
		hardScores TEXT,
		softScores TEXT,
		extraScores TEXT,
		comments TEXT,
		messages TEXT,
		submittedAt TEXT
		)
	`);

	// ✅ 初始化角色数据
	const count = await db.get("SELECT COUNT(*) AS count FROM characters");
	if (count.count === 0) {
		console.log("从 JSON 文件插入初始角色数据...");

		const jsonPath = path.resolve("./characters.json");
		if (fs.existsSync(jsonPath)) {
			const jsonData = fs.readFileSync(jsonPath, "utf-8");
			const characters = JSON.parse(jsonData);

			for (const char of characters) {
				await db.run(
				`
				INSERT INTO characters
				(name, category, image, world, info, personality, currentScene, message_example)
				VALUES (?, ?, ?, ?, ?, ?, ?, ?)
				`,
				[
					char.name,
					char.category,
					char.image || "/assets/tmp.avif",
					char.world || "",
					char.info || "",
					char.personality || "",
					char.currentScene || "",
					JSON.stringify(char.message_example || []),
				]
				);
			}
			console.log("✅ 初始角色数据导入完成。");
		} else {
			console.warn("⚠️ 未找到 characters.json，跳过初始化。");
		}
	}
})();


// ✅ 注册接口
app.post("/api/register", async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password)
    return res.status(400).json({ error: "用户名和密码不能为空" });

  try {
    const existing = await db.get("SELECT * FROM users WHERE username = ?", [username]);
    if (existing) {
      return res.status(400).json({ error: "该用户名已被注册" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    await db.run("INSERT INTO users (username, password) VALUES (?, ?)", [username, hashedPassword]);

    res.json({ message: "注册成功" });
  } catch (err) {
    console.error("注册出错:", err);
    res.status(500).json({ error: "服务器内部错误" });
  }
});


// ✅ 登录接口
app.post("/api/login", async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password)
    return res.status(400).json({ error: "用户名和密码不能为空" });

  try {
    const user = await db.get("SELECT * FROM users WHERE username = ?", [username]);
    if (!user) return res.status(400).json({ error: "用户不存在" });

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) return res.status(400).json({ error: "密码错误" });

    res.json({ message: "登录成功", user: { id: user.id, username: user.username } });
  } catch (err) {
    console.error("登录出错:", err);
    res.status(500).json({ error: "服务器内部错误" });
  }
});


// ✅ 获取所有角色
app.get("/api/characters", async (req, res) => {
  try {
    const rows = await db.all("SELECT * FROM characters");
    const characters = rows.map((c) => ({
      ...c,
      message_example: c.message_example ? JSON.parse(c.message_example) : [],
    }));
    res.json(characters);
  } catch (err) {
    console.error("获取角色失败:", err);
    res.status(500).json({ error: "获取角色失败" });
  }
});


// ✅ 新增角色
app.post("/api/characters/add", async (req, res) => {
  const { name, category, image, world, info, personality, currentScene, message_example } = req.body;

  if (!name || !category) {
    return res.status(400).json({ error: "角色名和分类不能为空" });
  }

  try {
    await db.run(
      `
      INSERT INTO characters 
      (name, category, image, world, info, personality, currentScene, message_example)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `,
      [
        name,
        category,
        image || "/assets/tmp.avif",
        world || "",
        info || "",
        personality || "",
        currentScene || "",
        JSON.stringify(message_example || []),
      ]
    );

    res.json({ success: true, message: "角色创建成功！" });
  } catch (err) {
    console.error("新增角色失败:", err);
    res.status(500).json({ error: "服务器错误，无法添加角色" });
  }
});


// ✅ 提交评分
app.post("/api/submit-score", async (req, res) => {
  const { hardScores, softScores, extraScores, comments, char_id, messages, submittedAt } = req.body;
  try {
    await db.run(
      `
      INSERT INTO scores (char_id, hardScores, softScores, extraScores, comments, messages, submittedAt)
      VALUES (?, ?, ?, ?, ?, ?, ?)
      `,
      [
        JSON.stringify(char_id || {}),
        JSON.stringify(hardScores || {}),
        JSON.stringify(softScores || {}),
        JSON.stringify(extraScores || {}),
        JSON.stringify(comments || {}),
        JSON.stringify(messages || []),
        submittedAt || new Date().toISOString(),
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
    const scores = await db.all("SELECT * FROM scores ORDER BY submittedAt DESC");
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

// ✅ 与模型对话接口（接收整个角色卡片 char_card）
app.post("/api/chat", async (req, res) => {
	const { model, type, char_card, history } = req.body;

	if (!model || !type || !char_card || !history) {
		return res.status(400).json({ error: "缺少参数" });
	}

	const prompt = fillTemplate({
		type,
		char_card,
		history: history || ""
	});

  const apiKey = process.env.OPENAI_API_KEY;
	try {
		const response = await fetch("https://llm-proxy.miracleplus.com/v1/chat/completions", {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
				"Authorization": `Bearer ${apiKey}`
			},
			body: JSON.stringify({
				model,
				messages: [
					{ role: "user", content: prompt},
				],
			}),
		});

		const data = await response.json();
		const reply = data.choices?.[0]?.message?.content || "暂时无法回复";
		res.json({ reply });
	} catch (err) {
		console.error("模型对话出错:", err);
		res.status(500).json({ reply: "请求失败，请稍后再试。" });
	}
});

// ✅ 启动服务器
app.listen(3001, () => console.log("✅ Server running on port 3001"));
