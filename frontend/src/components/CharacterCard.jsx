import React from "react";
import "./CharacterCard.css";

const CharacterCard = ({ name, image, info, onClick }) => {
  return (
    <div className="character-card" onClick={onClick} style={{ cursor: "pointer" }}>
      <div className="card-image">
        <img src={image} alt={name} />
        <div className="card-info">{info}</div>
      </div>
      <div className="card-name">{name}</div>
    </div>
  );
};

export default CharacterCard;
