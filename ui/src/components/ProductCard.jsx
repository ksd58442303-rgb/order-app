import { useState } from 'react';
import './ProductCard.css';

function ProductCard({ menu, onAddToCart }) {
  const [selectedOptionIds, setSelectedOptionIds] = useState([]);
  const isSoldOut = menu.stock_quantity <= 0;

  const toggleOption = (optionId) => {
    setSelectedOptionIds((prev) =>
      prev.includes(optionId)
        ? prev.filter((id) => id !== optionId)
        : [...prev, optionId]
    );
  };

  const handleAdd = () => {
    if (isSoldOut) return;
    const chosenOptions = (menu.options || []).filter((opt) =>
      selectedOptionIds.includes(opt.id)
    );
    onAddToCart(menu, chosenOptions);
    setSelectedOptionIds([]);
  };

  return (
    <div className="product-card">
      <div className="product-image-wrap">
        <img
          className="product-image"
          src={menu.image_url}
          alt={menu.name}
          loading="lazy"
        />
        {isSoldOut && <div className="soldout-overlay">품절</div>}
      </div>
      <div className="product-body">
        <h3 className="product-name">{menu.name}</h3>
        <div className="product-price">{menu.price.toLocaleString()}원</div>
        <p className="product-desc">{menu.description}</p>

        <div className="product-options">
          {(menu.options || []).map((opt) => (
            <label key={opt.id} className="option-label">
              <input
                type="checkbox"
                disabled={isSoldOut}
                checked={selectedOptionIds.includes(opt.id)}
                onChange={() => toggleOption(opt.id)}
              />
              <span>
                {opt.name} (+{opt.price.toLocaleString()}원)
              </span>
            </label>
          ))}
        </div>

        <button
          type="button"
          className="add-btn"
          disabled={isSoldOut}
          onClick={handleAdd}
        >
          {isSoldOut ? '품절' : '담기'}
        </button>
      </div>
    </div>
  );
}

export default ProductCard;
