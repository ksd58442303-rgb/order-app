const express = require('express');
const router = express.Router();
const pool = require('../config/database');

// 전체 메뉴 및 옵션 목록 조회
router.get('/', async (req, res) => {
  try {
    const menusResult = await pool.query('SELECT * FROM menus ORDER BY id ASC');
    const optionsResult = await pool.query('SELECT * FROM options ORDER BY id ASC');

    const menus = menusResult.rows.map((menu) => ({
      ...menu,
      options: optionsResult.rows.filter((opt) => opt.menu_id === menu.id),
    }));

    res.json(menus);
  } catch (err) {
    console.error('메뉴 조회 오류:', err);
    res.status(500).json({ error: '메뉴를 불러오지 못했습니다.' });
  }
});

// 재고 수량 변경 (delta 또는 stock_quantity)
router.patch('/:id/stock', async (req, res) => {
  const { id } = req.params;
  const { delta, stock_quantity } = req.body;

  try {
    let result;
    if (typeof stock_quantity === 'number') {
      const nextStock = Math.max(0, stock_quantity);
      result = await pool.query(
        'UPDATE menus SET stock_quantity = $1, updated_at = NOW() WHERE id = $2 RETURNING *',
        [nextStock, id]
      );
    } else if (typeof delta === 'number') {
      result = await pool.query(
        'UPDATE menus SET stock_quantity = GREATEST(0, stock_quantity + $1), updated_at = NOW() WHERE id = $2 RETURNING *',
        [delta, id]
      );
    } else {
      return res.status(400).json({ error: 'delta 또는 stock_quantity 값이 필요합니다.' });
    }

    if (result.rows.length === 0) {
      return res.status(404).json({ error: '해당 메뉴를 찾을 수 없습니다.' });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error('재고 수정 오류:', err);
    res.status(500).json({ error: '재고를 수정하지 못했습니다.' });
  }
});

module.exports = router;
