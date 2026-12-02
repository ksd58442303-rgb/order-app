import { useEffect, useState } from 'react';
import Header from './components/Header';
import OrderScreen from './components/OrderScreen';
import AdminScreen from './components/AdminScreen';
import { API_BASE_URL, DEFAULT_MENUS } from './config/api';
import './App.css';

function App() {
  const [activeTab, setActiveTab] = useState('order');
  const [menus, setMenus] = useState(DEFAULT_MENUS);
  const [orders, setOrders] = useState([]);
  const [cartItems, setCartItems] = useState([]);
  const [isOfflineMode, setIsOfflineMode] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchData = async () => {
    try {
      const [menusRes, ordersRes] = await Promise.all([
        fetch(`${API_BASE_URL}/menus`),
        fetch(`${API_BASE_URL}/orders`),
      ]);
      if (!menusRes.ok || !ordersRes.ok) throw new Error('API 응답 오류');
      const [menusData, ordersData] = await Promise.all([
        menusRes.json(),
        ordersRes.json(),
      ]);
      setMenus(menusData);
      setOrders(ordersData);
      setIsOfflineMode(false);
    } catch {
      setIsOfflineMode(true);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleAddToCart = (menu, selectedOptions) => {
    const optionIds = selectedOptions
      .map((o) => o.id)
      .sort((a, b) => a - b)
      .join('-');
    const key = `${menu.id}_${optionIds}`;
    const optionPriceSum = selectedOptions.reduce((sum, o) => sum + o.price, 0);
    const unitPrice = menu.price + optionPriceSum;

    setCartItems((prev) => {
      const existing = prev.find((item) => item.key === key);
      if (existing) {
        return prev.map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [
        ...prev,
        {
          key,
          menuId: menu.id,
          menuName: menu.name,
          unitPrice,
          quantity: 1,
          options: selectedOptions,
        },
      ];
    });
  };

  const handleUpdateQty = (key, delta) => {
    setCartItems((prev) =>
      prev
        .map((item) =>
          item.key === key
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleSubmitOrder = async () => {
    if (cartItems.length === 0) return;
    setIsSubmitting(true);

    if (isOfflineMode) {
      // 로컬 테스트 모드 (백엔드 미연결 시에도 화면 테스트 가능)
      const totalPrice = cartItems.reduce(
        (sum, item) => sum + item.unitPrice * item.quantity,
        0
      );
      const newOrder = {
        id: Date.now(),
        total_price: totalPrice,
        status: '주문 접수',
        created_at: new Date().toISOString(),
        items: cartItems.map((c, i) => ({
          id: i + 1,
          menu_id: c.menuId,
          menu_name: c.menuName,
          quantity: c.quantity,
          unit_price: c.unitPrice,
          options: c.options,
        })),
      };
      setOrders((prev) => [newOrder, ...prev]);
      setMenus((prev) =>
        prev.map((m) => {
          const orderedQty = cartItems
            .filter((c) => c.menuId === m.id)
            .reduce((sum, c) => sum + c.quantity, 0);
          return orderedQty > 0
            ? { ...m, stock_quantity: Math.max(0, m.stock_quantity - orderedQty) }
            : m;
        })
      );
      setCartItems([]);
      setIsSubmitting(false);
      alert('주문이 성공적으로 완료되었습니다!');
      return;
    }

    try {
      const res = await fetch(`${API_BASE_URL}/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items: cartItems }),
      });
      const data = await res.json();
      if (!res.ok) {
        alert(data.error || '주문 처리 중 오류가 발생했습니다.');
        return;
      }
      setCartItems([]);
      await fetchData();
      alert('주문이 성공적으로 완료되었습니다!');
    } catch {
      alert('서버와 통신할 수 없습니다.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAdjustStock = async (menuId, delta) => {
    if (isOfflineMode) {
      setMenus((prev) =>
        prev.map((m) =>
          m.id === menuId
            ? { ...m, stock_quantity: Math.max(0, m.stock_quantity + delta) }
            : m
        )
      );
      return;
    }

    try {
      const res = await fetch(`${API_BASE_URL}/menus/${menuId}/stock`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ delta }),
      });
      if (res.ok) {
        await fetchData();
      }
    } catch {
      alert('재고 변경에 실패했습니다.');
    }
  };

  const handleUpdateOrderStatus = async (orderId, nextStatus) => {
    if (isOfflineMode) {
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status: nextStatus } : o))
      );
      return;
    }

    try {
      const res = await fetch(`${API_BASE_URL}/orders/${orderId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (res.ok) {
        await fetchData();
      }
    } catch {
      alert('주문 상태 변경에 실패했습니다.');
    }
  };

  return (
    <div className="app-wrapper">
      <div className="app-container">
        <Header activeTab={activeTab} onChangeTab={setActiveTab} />

        {isOfflineMode && (
          <div className="offline-banner">
            현재 백엔드 서버에 연결되지 않아 로컬 미리보기 모드로 동작 중입니다. (서버 실행 후 새로고침하면 DB와 자동 연동됩니다.)
          </div>
        )}

        <main className="main-content">
          {activeTab === 'order' ? (
            <OrderScreen
              menus={menus}
              cartItems={cartItems}
              onAddToCart={handleAddToCart}
              onUpdateQty={handleUpdateQty}
              onSubmitOrder={handleSubmitOrder}
              isSubmitting={isSubmitting}
            />
          ) : (
            <AdminScreen
              menus={menus}
              orders={orders}
              onAdjustStock={handleAdjustStock}
              onUpdateOrderStatus={handleUpdateOrderStatus}
            />
          )}
        </main>
      </div>
    </div>
  );
}

export default App;
