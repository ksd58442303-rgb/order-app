export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001/api';

export const DEFAULT_MENUS = [
  {
    id: 1,
    name: '아메리카노(ICE)',
    description: '깔끔하고 시원한 아이스 아메리카노',
    price: 4000,
    image_url: '/americano-ice.jpg',
    stock_quantity: 10,
    options: [
      { id: 1, menu_id: 1, name: '샷 추가', price: 500 },
      { id: 2, menu_id: 1, name: '시럽 추가', price: 0 },
    ],
  },
  {
    id: 2,
    name: '아메리카노(HOT)',
    description: '따뜻하고 깊은 맛의 아메리카노',
    price: 4000,
    image_url: '/americano-hot.jpg',
    stock_quantity: 10,
    options: [
      { id: 3, menu_id: 2, name: '샷 추가', price: 500 },
      { id: 4, menu_id: 2, name: '시럽 추가', price: 0 },
    ],
  },
  {
    id: 3,
    name: '카페라떼',
    description: '부드러운 우유가 어우러진 카페라떼',
    price: 5000,
    image_url: '/caffe-latte.jpg',
    stock_quantity: 10,
    options: [
      { id: 5, menu_id: 3, name: '샷 추가', price: 500 },
      { id: 6, menu_id: 3, name: '시럽 추가', price: 0 },
    ],
  },
];
