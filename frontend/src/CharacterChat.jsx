import React, { useState } from "react";
import "./CharacterChat.css";
import ScoreSidebar from "./components/ScoreSidebar";

const CharacterChat = ({ character }) => {
	const [messages, setMessages] = useState([
		{ sender: "character", text: character?.currentScene || `你好，我是${character?.name || "虚拟角色"}！` },
	]);
	const [input, setInput] = useState("");
	const [loading, setLoading] = useState(false);
	const [showScore, setShowScore] = useState(false);
	const [selectedModel, setSelectedModel] = useState("gpt-4.1");
	const [showModelDropdown, setShowModelDropdown] = useState(false);
	const [showExample, setShowExample] = useState(false); // 控制示例对话显示

	const availableModels = [
		{ id: "gpt-4.1", name: "GPT-4.1" },
		{ id: "gpt-5", name: "GPT-5" },
		{ id: "deepseek-v3.1", name: "DeepSeek-V3.1" },
		{ id: "deepseek-r1-0528", name: "DeepSeek-R1" },
		{ id: "claude-sonnet-4-20250514", name: "Claude" },
	];

	const char_card = `
你是一个名为 ${character?.name || "虚拟角色"} 的虚拟角色。
故事的世界设定为：${character?.world || "未知"}
角色设定: ${character?.info || "暂无描述"}
你的性格：${character?.personality || "暂无描述"}
示例对话：${character?.message_example || "暂无描述"}
`.trim();

	const buildPrompt = () => {
		const history = messages
		.map(
			(msg) =>
			`${msg.sender === "user" ? "用户" : character?.name || "虚拟角色"}: ${msg.text}`
		)
		.join("\n");

		const currentMessage = input.trim();
		if (!currentMessage) return "";

		return `${history}\n用户: ${currentMessage}\n${character?.name || "虚拟角色"}:`;
	};

	const handleSend = async () => {
		if (!input.trim()) return;

		const userMessage = { sender: "user", text: input };
		setMessages((prev) => [...prev, userMessage]);
		setInput("");
		setLoading(true);

		const history = buildPrompt();

		console.log(character.category)
		try {
			const res = await fetch("http://localhost:3001/api/chat", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					model: selectedModel,
					type: character.category,
					char_card: char_card,
					history: history
				}),
			});

			const data = await res.json();
			const reply = data.reply || "我暂时无法回复你。";

			setMessages((prev) => [...prev, { sender: "character", text: reply }]);
		} catch (err) {
			console.error(err);
			setMessages((prev) => [
				...prev,
				{ sender: "character", text: "请求失败，请稍后再试。" },
			]);
		} finally {
			setLoading(false);
		}
	};

	const handleKeyPress = (e) => {
		if (e.key === "Enter") handleSend();
	};

	const handleModelSelect = (modelId) => {
		setSelectedModel(modelId);
		setShowModelDropdown(false);
	};

  return (
    <div className="chat-container">
      {/* 左侧角色信息 */}
      <div className="chat-sidebar">
        <img
          src={character?.image || "/default-avatar.png"}
          alt="角色头像"
          className="character-avatar"
        />
        <h2 className="character-name">{character?.name || "虚拟角色"}</h2>
        <div className="character-details">
          {character?.world && <p><strong>世界观：</strong>{character.world}</p>}
          {character?.info && <p><strong>角色信息：</strong>{character.info}</p>}
          {character?.personality && <p><strong>性格：</strong>{character.personality}</p>}

          {/* message_example 展示 */}
          {character?.message_example?.length > 0 && (
            <div className="example-section">
              <button
                className="toggle-example-btn"
                onClick={() => setShowExample(!showExample)}
              >
                {showExample ? "隐藏示例对话" : "查看示例对话"}
              </button>
              {showExample && (
                <ul className="example-list">
                  {character.message_example.map((ex, idx) => (
                    <li key={idx}>{ex}</li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
      </div>

      {/* 右侧聊天区 */}
      <div className="chat-main">
        <div className="chat-header">
          <h3>与 {character?.name || "虚拟角色"} 的对话</h3>
          <div className="chat-header-controls">
            <div className="model-selector">
              <button
                className="model-selector-btn"
                onClick={() => setShowModelDropdown(!showModelDropdown)}
              >
                {availableModels.find(m => m.id === selectedModel)?.name || "选择模型"} ▼
              </button>
              {showModelDropdown && (
                <div className="model-dropdown">
                  {availableModels.map((model) => (
                    <div
                      key={model.id}
                      className={`model-option ${selectedModel === model.id ? "selected" : ""}`}
                      onClick={() => handleModelSelect(model.id)}
                    >
                      {model.name}
                    </div>
                  ))}
                </div>
              )}
            </div>
            <button className="score-btn" onClick={() => setShowScore(true)}>⭐ 评分</button>
          </div>
        </div>

        <div className="chat-messages">
          {messages.map((msg, idx) => (
            <div
              key={idx}
              className={`chat-message ${msg.sender === "user" ? "user-message" : "character-message"}`}
            >
              {msg.text}
            </div>
          ))}
          {loading && <div className="chat-message character-message">对方正在输入...</div>}
        </div>

        <div className="chat-input-bar">
          <input
            type="text"
            placeholder="输入消息..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={handleKeyPress}
          />
          <button onClick={handleSend} disabled={loading}>
            {loading ? "发送中..." : "发送"}
          </button>
        </div>
      </div>

      <ScoreSidebar
        visible={showScore}
        onClose={() => setShowScore(false)}
        type={character.category}
        char_id={character.id}
        messages={messages}
      />
    </div>
  );
};

export default CharacterChat;
