import ProductCard from './ProductCard';
import ShoppingCart from './ShoppingCart';
import './OrderScreen.css';

function OrderScreen({
  menus,
  cartItems,
  onAddToCart,
  onUpdateQty,
  onSubmitOrder,
  isSubmitting,
}) {
  return (
    <div>
      <h2 className="section-title">메뉴</h2>
      <div className="menu-grid">
        {menus.map((menu) => (
          <ProductCard key={menu.id} menu={menu} onAddToCart={onAddToCart} />
        ))}
      </div>

      <ShoppingCart
        cartItems={cartItems}
        onUpdateQty={onUpdateQty}
        onSubmitOrder={onSubmitOrder}
        isSubmitting={isSubmitting}
      />
    </div>
  );
}

export default OrderScreen;
