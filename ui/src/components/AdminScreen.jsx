import './AdminScreen.css';

function getStockStatus(qty) {
  if (qty <= 0) return { label: '품절', className: 'badge-soldout' };
  if (qty < 5) return { label: '주의', className: 'badge-warn' };
  return { label: '정상', className: 'badge-normal' };
}

function formatDate(dateStr) {
  const d = new Date(dateStr);
  return d.toLocaleString('ko-KR', {
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

function AdminScreen({ menus, orders, onAdjustStock, onUpdateOrderStatus }) {
  const totalOrders = orders.length;
  const receivedCount = orders.filter((o) => o.status === '주문 접수').length;
  const makingCount = orders.filter((o) => o.status === '제조 중').length;
  const doneCount = orders.filter((o) => o.status === '제조 완료').length;

  return (
    <div>
      <section className="admin-section">
        <h2 className="section-title">관리자 대시보드</h2>
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-label">총 주문</div>
            <div className="stat-value">{totalOrders}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">주문 접수</div>
            <div className="stat-value">{receivedCount}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">제조 중</div>
            <div className="stat-value">{makingCount}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">제조 완료</div>
            <div className="stat-value">{doneCount}</div>
          </div>
        </div>
      </section>

      <section className="admin-section">
        <h2 className="section-title">재고 현황</h2>
        <div className="stock-grid">
          {menus.map((menu) => {
            const badge = getStockStatus(menu.stock_quantity);
            return (
              <div key={menu.id} className="stock-card">
                <div className="stock-header">
                  <span className="stock-name">{menu.name}</span>
                  <span className="stock-count">{menu.stock_quantity}개</span>
                  <span className={`stock-badge ${badge.className}`}>
                    {badge.label}
                  </span>
                </div>
                <div className="stock-actions">
                  <button
                    type="button"
                    className="stock-btn"
                    onClick={() => onAdjustStock(menu.id, -1)}
                  >
                    -
                  </button>
                  <button
                    type="button"
                    className="stock-btn"
                    onClick={() => onAdjustStock(menu.id, 1)}
                  >
                    +
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="admin-section">
        <h2 className="section-title">주문 현황</h2>
        {orders.length === 0 ? (
          <div className="order-empty">접수된 주문이 없습니다.</div>
        ) : (
          <div className="order-list">
            {orders.map((order) => (
              <div key={order.id} className="order-row">
                <div className="order-meta">
                  <div className="order-time">{formatDate(order.created_at)}</div>
                  {(order.items || []).map((item, idx) => {
                    const opts = Array.isArray(item.options) ? item.options : [];
                    const optStr =
                      opts.length > 0
                        ? ` (${opts.map((o) => o.name).join(', ')})`
                        : '';
                    return (
                      <div key={item.id || idx} className="order-items-text">
                        {item.menu_name}
                        {optStr} x {item.quantity}
                      </div>
                    );
                  })}
                </div>

                <div className="order-right">
                  <span className="order-price">
                    {Number(order.total_price).toLocaleString()}원
                  </span>
                  {order.status === '주문 접수' && (
                    <button
                      type="button"
                      className="status-btn start"
                      onClick={() => onUpdateOrderStatus(order.id, '제조 중')}
                    >
                      제조 시작
                    </button>
                  )}
                  {order.status === '제조 중' && (
                    <button
                      type="button"
                      className="status-btn complete"
                      onClick={() => onUpdateOrderStatus(order.id, '제조 완료')}
                    >
                      제조 완료
                    </button>
                  )}
                  {order.status === '제조 완료' && (
                    <span className="status-done">완료</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default AdminScreen;
