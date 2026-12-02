const pool = require('./config/database');

async function createSchema() {
  const client = await pool.connect();
  try {
    console.log('데이터베이스에 연결되었습니다.');
    console.log('테이블을 생성합니다...');

    await client.query(`
      CREATE TABLE IF NOT EXISTS menus (
        id SERIAL PRIMARY KEY,
        name VARCHAR(100) NOT NULL UNIQUE,
        description TEXT,
        price INTEGER NOT NULL,
        image_url VARCHAR(255),
        stock_quantity INTEGER NOT NULL DEFAULT 10,
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      );
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS options (
        id SERIAL PRIMARY KEY,
        menu_id INTEGER NOT NULL REFERENCES menus(id) ON DELETE CASCADE,
        name VARCHAR(100) NOT NULL,
        price INTEGER NOT NULL DEFAULT 0
      );
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS orders (
        id SERIAL PRIMARY KEY,
        total_price INTEGER NOT NULL,
        status VARCHAR(30) NOT NULL DEFAULT '주문 접수',
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      );
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS order_items (
        id SERIAL PRIMARY KEY,
        order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
        menu_id INTEGER REFERENCES menus(id) ON DELETE SET NULL,
        menu_name VARCHAR(100) NOT NULL,
        quantity INTEGER NOT NULL,
        unit_price INTEGER NOT NULL,
        options JSONB DEFAULT '[]'::jsonb
      );
    `);

    const { rows: existingMenus } = await client.query('SELECT COUNT(*) FROM menus');
    if (Number(existingMenus[0].count) === 0) {
      console.log('샘플 메뉴 및 옵션 데이터를 삽입합니다...');
      const sampleMenus = [
        {
          name: '아메리카노(ICE)',
          description: '깔끔하고 시원한 아이스 아메리카노',
          price: 4000,
          image_url: '/americano-ice.jpg',
          stock_quantity: 10,
        },
        {
          name: '아메리카노(HOT)',
          description: '따뜻하고 깊은 맛의 아메리카노',
          price: 4000,
          image_url: '/americano-hot.jpg',
          stock_quantity: 10,
        },
        {
          name: '카페라떼',
          description: '부드러운 우유가 어우러진 카페라떼',
          price: 5000,
          image_url: '/caffe-latte.jpg',
          stock_quantity: 10,
        },
      ];

      for (const m of sampleMenus) {
        const res = await client.query(
          `INSERT INTO menus (name, description, price, image_url, stock_quantity)
           VALUES ($1, $2, $3, $4, $5) RETURNING id`,
          [m.name, m.description, m.price, m.image_url, m.stock_quantity]
        );
        const menuId = res.rows[0].id;
        await client.query(
          `INSERT INTO options (menu_id, name, price)
           VALUES ($1, '샷 추가', 500), ($1, '시럽 추가', 0)`,
          [menuId]
        );
      }
      console.log('샘플 데이터가 성공적으로 삽입되었습니다!');
    } else {
      console.log('기존 메뉴 데이터가 이미 존재하여 샘플 삽입을 건너뜁니다.');
    }

    console.log('데이터베이스 스키마가 성공적으로 생성되었습니다.');
  } catch (err) {
    console.error('스키마 생성 중 오류 발생:', err);
    process.exitCode = 1;
  } finally {
    client.release();
    await pool.end();
  }
}

createSchema();
