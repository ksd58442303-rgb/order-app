import './ShoppingCart.css';

function ShoppingCart({ cartItems, onUpdateQty, onSubmitOrder, isSubmitting }) {
  const totalPrice = cartItems.reduce(
    (sum, item) => sum + item.unitPrice * item.quantity,
    0
  );

  return (
    <section className="shopping-cart">
      <h3 className="cart-title">🛒 장바구니</h3>

      {cartItems.length === 0 ? (
        <div className="cart-empty">장바구니가 비어 있습니다.</div>
      ) : (
        <div className="cart-layout">
          <div className="cart-items">
            {cartItems.map((item) => {
              const optionText =
                item.options.length > 0
                  ? ` (${item.options.map((o) => o.name).join(', ')})`
                  : '';
              return (
                <div key={item.key} className="cart-item">
                  <div className="cart-item-info">
                    <span className="cart-item-name">
                      {item.menuName}
                      {optionText}
                    </span>
                  </div>
                  <div className="cart-item-right">
                    <span className="cart-item-price">
                      {(item.unitPrice * item.quantity).toLocaleString()}원
                    </span>
                    <div className="qty-controls">
                      <button
                        type="button"
                        className="qty-btn"
                        onClick={() => onUpdateQty(item.key, -1)}
                      >
                        -
                      </button>
                      <span className="qty-value">{item.quantity}</span>
                      <button
                        type="button"
                        className="qty-btn"
                        onClick={() => onUpdateQty(item.key, 1)}
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="cart-summary">
            <div className="total-row">
              <span className="total-label">총 금액</span>
              <span className="total-price">{totalPrice.toLocaleString()}원</span>
            </div>
            <button
              type="button"
              className="order-submit-btn"
              disabled={isSubmitting}
              onClick={onSubmitOrder}
            >
              {isSubmitting ? '주문 처리 중...' : '주문하기'}
            </button>
          </div>
        </div>
      )}
    </section>
  );
}

export default ShoppingCart;
