const express = require('express');
const router = express.Router();
const pool = require('../config/database');

// 전체 주문 목록 조회 (최신순)
router.get('/', async (req, res) => {
  try {
    const ordersResult = await pool.query('SELECT * FROM orders ORDER BY created_at DESC');
    const itemsResult = await pool.query('SELECT * FROM order_items ORDER BY id ASC');

    const orders = ordersResult.rows.map((order) => ({
      ...order,
      items: itemsResult.rows.filter((item) => item.order_id === order.id),
    }));

    res.json(orders);
  } catch (err) {
    console.error('주문 목록 조회 오류:', err);
    res.status(500).json({ error: '주문 목록을 불러오지 못했습니다.' });
  }
});

// 특정 주문 상세 조회
router.get('/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const orderResult = await pool.query('SELECT * FROM orders WHERE id = $1', [id]);
    if (orderResult.rows.length === 0) {
      return res.status(404).json({ error: '해당 주문을 찾을 수 없습니다.' });
    }
    const itemsResult = await pool.query('SELECT * FROM order_items WHERE order_id = $1 ORDER BY id ASC', [id]);
    res.json({
      ...orderResult.rows[0],
      items: itemsResult.rows,
    });
  } catch (err) {
    console.error('주문 상세 조회 오류:', err);
    res.status(500).json({ error: '주문 정보를 불러오지 못했습니다.' });
  }
});

// 신규 주문 생성 + 재고 차감 (트랜잭션)
router.post('/', async (req, res) => {
  const { items } = req.body;
  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: '주문할 메뉴가 비어 있습니다.' });
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // 메뉴별 총 주문 수량 합산 후 재고 검증
    const qtyByMenu = {};
    for (const item of items) {
      qtyByMenu[item.menuId] = (qtyByMenu[item.menuId] || 0) + Number(item.quantity);
    }

    for (const [menuId, totalQty] of Object.entries(qtyByMenu)) {
      const menuRes = await client.query('SELECT id, name, stock_quantity FROM menus WHERE id = $1 FOR UPDATE', [menuId]);
      if (menuRes.rows.length === 0) {
        throw new Error('존재하지 않는 메뉴가 포함되어 있습니다.');
      }
      const menu = menuRes.rows[0];
      if (menu.stock_quantity < totalQty) {
        throw new Error(`${menu.name}의 재고가 부족합니다. (남은 재고: ${menu.stock_quantity}개)`);
      }
      await client.query(
        'UPDATE menus SET stock_quantity = stock_quantity - $1, updated_at = NOW() WHERE id = $2',
        [totalQty, menuId]
      );
    }

    const totalPrice = items.reduce((sum, item) => sum + Number(item.unitPrice) * Number(item.quantity), 0);

    const orderRes = await client.query(
      `INSERT INTO orders (total_price, status) VALUES ($1, '주문 접수') RETURNING *`,
      [totalPrice]
    );
    const order = orderRes.rows[0];

    const insertedItems = [];
    for (const item of items) {
      const itemRes = await client.query(
        `INSERT INTO order_items (order_id, menu_id, menu_name, quantity, unit_price, options)
         VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
        [
          order.id,
          item.menuId,
          item.menuName,
          Number(item.quantity),
          Number(item.unitPrice),
          JSON.stringify(item.options || []),
        ]
      );
      insertedItems.push(itemRes.rows[0]);
    }

    await client.query('COMMIT');
    res.status(201).json({ ...order, items: insertedItems });
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('주문 생성 오류:', err);
    res.status(400).json({ error: err.message || '주문을 처리하지 못했습니다.' });
  } finally {
    client.release();
  }
});

// 주문 상태 변경
router.patch('/:id/status', async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  const validStatuses = ['주문 접수', '제조 중', '제조 완료'];

  if (!validStatuses.includes(status)) {
    return res.status(400).json({ error: '유효하지 않은 주문 상태입니다.' });
  }

  try {
    const result = await pool.query(
      'UPDATE orders SET status = $1, updated_at = NOW() WHERE id = $2 RETURNING *',
      [status, id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: '해당 주문을 찾을 수 없습니다.' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    console.error('주문 상태 변경 오류:', err);
    res.status(500).json({ error: '주문 상태를 변경하지 못했습니다.' });
  }
});

module.exports = router;
