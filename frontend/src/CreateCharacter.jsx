// src/CreateCharacter.jsx
import React, { useState } from "react";
import "./CreateCharacter.css";

const CreateCharacter = () => {
  const [form, setForm] = useState({
    name: "",
    category: "虚拟角色",
    image: "",
    info: "",
    world: "",
    personality: "",
    currentScene: "",
    message_example: [], // 新增字段
    messageInput: "", // 临时存放单条示例消息
  });

  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // 添加 message_example
  const handleAddMessageExample = () => {
    if (form.messageInput.trim()) {
      setForm({
        ...form,
        message_example: [...form.message_example, form.messageInput.trim()],
        messageInput: "",
      });
    }
  };

  const handleRemoveMessageExample = (index) => {
    const updated = [...form.message_example];
    updated.splice(index, 1);
    setForm({ ...form, message_example: updated });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    // 构造提交数据，去掉临时 messageInput
    const submitData = { ...form };
    delete submitData.messageInput;

    try {
      const res = await fetch("http://localhost:3001/api/characters/add", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(submitData),
      });

      const data = await res.json();
      if (res.ok && !data.error) {
        alert("✅ 角色创建成功！");
        setForm({
          name: "",
          category: "虚拟角色",
          image: "",
          info: "",
          world: "",
          personality: "",
          currentScene: "",
          message_example: [],
        });
      } else {
        alert(data.error || "创建失败，请重试。");
      }
    } catch (err) {
      console.error("请求出错:", err);
      alert("服务器连接失败，请稍后再试。");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="create-character-container">
      <h2>创建新角色</h2>
      <form className="create-character-form" onSubmit={handleSubmit}>
        <div className="form-row">
          <label>角色名称：</label>
          <input name="name" value={form.name} onChange={handleChange} required />
        </div>

        <div className="form-row">
          <label>分类：</label>
          <select name="category" value={form.category} onChange={handleChange}>
            <option value="虚拟角色">虚拟角色</option>
            <option value="原创角色">原创角色</option>
            <option value="互动小说">互动小说</option>
            <option value="情感陪伴">情感陪伴</option>
          </select>
        </div>

        <div className="form-row">
          <label>图像地址：</label>
          <input
            name="image"
            value={form.image}
            onChange={handleChange}
            placeholder="/assets/tmp.avif"
          />
        </div>

        <div className="form-row">
          <label>角色简介：</label>
          <textarea name="info" value={form.info} onChange={handleChange} />
        </div>

        <div className="form-row">
          <label>世界观：</label>
          <textarea name="world" value={form.world} onChange={handleChange} />
        </div>

        <div className="form-row">
          <label>性格：</label>
          <textarea name="personality" value={form.personality} onChange={handleChange} />
        </div>

        <div className="form-row">
          <label>当前场景：</label>
          <textarea name="currentScene" value={form.currentScene} onChange={handleChange} />
        </div>

        {/* message_example 输入 */}
        <div className="form-row">
          <label>示例对话：</label>
          <div className="message-example-input">
            <input
              name="messageInput"
              value={form.messageInput}
              onChange={handleChange}
              placeholder="输入示例对话后点击添加"
            />
            <button type="button" onClick={handleAddMessageExample}>
              添加
            </button>
          </div>
          <ul className="message-example-list">
            {form.message_example.map((msg, idx) => (
              <li key={idx}>
                {msg}{" "}
                <button type="button" onClick={() => handleRemoveMessageExample(idx)}>
                  删除
                </button>
              </li>
            ))}
          </ul>
        </div>

        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "提交中..." : "创建角色"}
        </button>
      </form>
    </div>
  );
};

export default CreateCharacter;
