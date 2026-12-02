import './Header.css';

function Header({ activeTab, onChangeTab }) {
  return (
    <header className="header">
      <div className="brand-logo">COZY</div>
      <nav className="nav-buttons">
        <button
          type="button"
          className={`nav-btn ${activeTab === 'order' ? 'active' : ''}`}
          onClick={() => onChangeTab('order')}
        >
          주문하기
        </button>
        <button
          type="button"
          className={`nav-btn ${activeTab === 'admin' ? 'active' : ''}`}
          onClick={() => onChangeTab('admin')}
        >
          관리자
        </button>
      </nav>
    </header>
  );
}

export default Header;
