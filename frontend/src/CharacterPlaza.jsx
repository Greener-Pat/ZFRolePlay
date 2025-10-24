import React, { useEffect, useState } from "react";
import CharacterCard from "./components/CharacterCard";
import "./CharacterPlaza.css";

const CharacterPlaza = ({ onSelect }) => {
  const [characters, setCharacters] = useState([]);
  const baseUrl = import.meta.env.VITE_BASE_URL;
  useEffect(() => {
    console.log(baseUrl)
    fetch(`${baseUrl}/api/characters`)
      .then((res) => res.json())
      .then((data) => setCharacters(data))
      .catch((err) => console.error("加载角色失败:", err));
  }, []);

  // 分类分组
  const grouped = characters.reduce((acc, c) => {
    if (!acc[c.category]) acc[c.category] = [];
    acc[c.category].push(c);
    return acc;
  }, {});

  return (
    <div className="character-plaza">
      {Object.entries(grouped).map(([category, chars]) => (
        <div key={category}>
          <h2 className="category-title">{category}</h2>
          <div className="character-grid">
            {chars.map((char) => (
              <CharacterCard
                key={char.id}
                name={char.name}
                image={char.image}
                info={char.info}
                onClick={() => onSelect(char)}
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};

export default CharacterPlaza;
