import React, { useState, useEffect } from "react";
import "./CharacterChat.css";
import ScoreSidebar from "./components/ScoreSidebar";
import userAvatar from "./assets/tmp.avif";

const CharacterChat = ({ character }) => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [showScore, setShowScore] = useState(false);
  const [selectedModel, setSelectedModel] = useState("");
  const [showModelDropdown, setShowModelDropdown] = useState(false);

//   const availableModels = [
//     { id: "gpt-4.1", name: "GPT-4.1" },
//     { id: "gpt-5", name: "GPT-5" },
//     { id: "deepseek-v3.1", name: "DeepSeek-V3.1" },
//     { id: "deepseek-r1-0528", name: "DeepSeek-R1" },
//     { id: "claude-sonnet-4-20250514", name: "Claude" },
//   ];

  const char_card = `
你是一个名为 ${character?.name || "虚拟角色"} 的虚拟角色。
故事的世界设定为：${character?.world || "未知"}
角色设定: ${character?.info || "暂无描述"}
你的性格：${character?.personality || "暂无描述"}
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

  // ---------- API 配置状态 ----------
  const [apiConfig, setApiConfig] = useState({
    model: "",
    apiUrl: "",
    apiKey: ""
  });

  // 初始化 API 配置
  useEffect(() => {
    const stored = localStorage.getItem("userApi");
    if (stored) {
      const parsed = JSON.parse(stored);
      setApiConfig(parsed);
      if (parsed.model) setSelectedModel(parsed.model);
    }
  }, []);

  	const handleSend = async () => {
		if (!apiConfig.apiUrl || !apiConfig.apiKey) {
			alert("请先在侧边栏设置 API！");
			return;
		}

		const userMessage = { sender: "user", text: input };
		setMessages((prev) => [...prev, userMessage]);
		setInput("");
		setLoading(true);

    const baseUrl = import.meta.env.VITE_BASE_URL;
		try {
			const res = await fetch(`${baseUrl}/api/chat`, {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
					"Authorization": `Bearer ${apiConfig.apiKey}`
				},
				body: JSON.stringify({
					model: apiConfig.model,
					api_key: apiConfig.apiKey,
					url: apiConfig.apiUrl,
					type: character.category,
					char_card: char_card,
					history: buildPrompt(),
				})
			});
			const data = await res.json();
			setMessages((prev) => [...prev, { sender: "character", text: data.reply || "暂时无法回复" }]);
		} catch (err) {
			console.error(err);
			setMessages((prev) => [...prev, { sender: "character", text: "请求失败，请稍后再试" }]);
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
        </div>
      </div>

      {/* 右侧聊天区 */}
      <div className="chat-main">
        <div className="chat-header">
          <h3>与 {character?.name || "虚拟角色"} 的对话</h3>
          <div className="chat-header-controls">
            <div className="model-selector">
              {/* <button
                className="model-selector-btn"
                onClick={() => setShowModelDropdown(!showModelDropdown)}
              >
                {availableModels.find(m => m.id === selectedModel)?.name || "选择模型"} ▼
              </button> */}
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

        {/* 聊天内容 */}
        <div className="chat-messages">
          {character?.currentScene && (
            <div className="chat-scene">
              {character.currentScene}
            </div>
          )}
          {messages.map((msg, idx) => (
            <div
              key={idx}
              className={`chat-message-row ${msg.sender === "user" ? "user-row" : "character-row"}`}
            >
              {msg.sender === "character" && (
                <img
                  src={character?.image || "/default-avatar.png"}
                  alt="角色头像"
                  className="message-avatar"
                />
              )}
              <div
                className={`chat-message ${msg.sender === "user" ? "user-message" : "character-message"}`}
              >
                {msg.text}
              </div>
              {msg.sender === "user" && (
                <img
                  src={userAvatar}
                  alt="用户头像"
                  className="message-avatar"
                />
              )}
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
