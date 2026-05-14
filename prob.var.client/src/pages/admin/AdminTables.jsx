import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  getTableData,
  updateOrderAdmin,
  updateUserAdmin,
  updatePromotionAdmin,
  deletePromotionAdmin,
} from '../../services/firebase/admin';
import { getProductsForAdmin, updateProductAdmin } from '../../services/firebase/products';
import './AdminTables.css';

const TABLE_OPTIONS = [
  { value: 'products', label: 'Товары' },
  { value: 'orders', label: 'Заказы' },
  { value: 'promotions', label: 'Акции' },
  { value: 'users', label: 'Пользователи' },
];

const ORDER_STATUSES = ['Pending', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'];
const ORDER_STATUSES_RU = {
  Pending: 'Ожидает подтверждения',
  Confirmed: 'Подтверждён',
  Shipped: 'Отправлен',
  Delivered: 'Доставлен',
  Cancelled: 'Отменён',
};
const USER_ROLES = ['user', 'admin'];

function formatDate(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleString('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function AdminTables() {
  const [table, setTable] = useState('products');
  const [orderSearch, setOrderSearch] = useState('');
  const queryClient = useQueryClient();

  const { data: rows, isLoading } = useQuery({
    queryKey: ['admin-table', table],
    queryFn: () => (table === 'products' ? getProductsForAdmin() : getTableData(table)),
    enabled: !!table,
  });

  const filteredRows =
    table === 'orders' && orderSearch.trim()
      ? (rows || []).filter((r) => String(r.orderNumber || '').toLowerCase().includes(orderSearch.trim().toLowerCase()))
      : rows;

  const updateOrder = useMutation({
    mutationFn: ({ id, status }) => updateOrderAdmin(id, { status }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-table', 'orders'] }),
  });

  const updateUser = useMutation({
    mutationFn: ({ id, role }) => updateUserAdmin(id, { role }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-table', 'users'] }),
  });

  const updateProduct = useMutation({
    mutationFn: ({ id, updates }) => updateProductAdmin(id, updates),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-table', 'products'] }),
  });

  const updatePromotion = useMutation({
    mutationFn: ({ id, updates }) => updatePromotionAdmin(id, updates),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-table', 'promotions'] }),
  });

  const deletePromotion = useMutation({
    mutationFn: (id) => deletePromotionAdmin(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-table', 'promotions'] }),
  });

  if (isLoading) return <div className="container admin-loading">Загрузка…</div>;

  return (
    <div className="container">
      <div className="admin-header">
        <h1>Управление таблицами</h1>
        <p className="admin-hint">
          Просмотр и редактирование данных Firestore. Выберите таблицу.
        </p>
      </div>

      <div className="admin-tables-select">
        <label>
          <span>Таблица:</span>
          <select value={table} onChange={(e) => setTable(e.target.value)}>
            {TABLE_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        </label>
      </div>

      <div className="admin-table-section">
        {table === 'products' && (
          <div className="admin-table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Название</th>
                  <th>Цена</th>
                  <th>Скидка</th>
                  <th>Наличие</th>
                  <th>Показывать</th>
                  <th>Действия</th>
                </tr>
              </thead>
              <tbody>
                {rows?.map((r) => (
                  <tr key={r.id}>
                    <td>{r.name}</td>
                    <td>{(Number(r.price) || 0).toLocaleString('ru-RU')} ₽</td>
                    <td>{r.discountPrice != null ? (Number(r.discountPrice)).toLocaleString('ru-RU') + ' ₽' : '—'}</td>
                    <td>{r.stockQuantity ?? 0}</td>
                    <td>{r.isAvailable ? 'Да' : 'Нет'}</td>
                    <td>
                      <button
                        type="button"
                        className="admin-btn admin-btn--sm"
                        onClick={() => updateProduct.mutate({
                          id: r.id,
                          updates: { isAvailable: !r.isAvailable },
                        })}
                        disabled={updateProduct.isPending}
                      >
                        {r.isAvailable ? 'Скрыть' : 'Показать'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {table === 'orders' && (
          <div className="admin-table-wrap">
            <div className="admin-order-search">
              <label>
                <span>Поиск по номеру:</span>
                <input
                  type="text"
                  value={orderSearch}
                  onChange={(e) => setOrderSearch(e.target.value)}
                  placeholder="Напр. ORD-20260313-ABCD"
                  className="admin-input"
                />
              </label>
            </div>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Номер</th>
                  <th>Дата</th>
                  <th>Сумма</th>
                  <th>Статус</th>
                  <th>Действия</th>
                </tr>
              </thead>
              <tbody>
                {filteredRows?.map((r) => (
                  <tr key={r.id}>
                    <td>{r.orderNumber}</td>
                    <td>{formatDate(r._createdAt || r.createdAt)}</td>
                    <td>{(r.totalAmount ?? 0).toLocaleString('ru-RU')} ₽</td>
                    <td>
                      <select
                        value={r.status || 'Pending'}
                        onChange={(e) => updateOrder.mutate({
                          id: r.id,
                          status: e.target.value,
                        })}
                        disabled={updateOrder.isPending}
                        className="admin-select-inline"
                      >
                        {ORDER_STATUSES.map((s) => (
                          <option key={s} value={s}>{ORDER_STATUSES_RU[s] || s}</option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <Link to={`/order/${r.id}`} className="admin-link">Открыть</Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {table === 'promotions' && (
          <div className="admin-table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Название</th>
                  <th>Скидка %</th>
                  <th>Активна</th>
                  <th>Начало</th>
                  <th>Конец</th>
                  <th>Действия</th>
                </tr>
              </thead>
              <tbody>
                {rows?.map((r) => (
                  <tr key={r.id}>
                    <td>{r.title || r.name || '—'}</td>
                    <td>{r.discountPercent ?? r.discount ?? '—'}</td>
                    <td>{r.isActive ? 'Да' : 'Нет'}</td>
                    <td>{formatDate(r.startDate?.toDate?.() ?? (typeof r.startDate === 'string' ? r.startDate : null))}</td>
                    <td>{formatDate(r.endDate?.toDate?.() ?? (typeof r.endDate === 'string' ? r.endDate : null))}</td>
                    <td>
                      <button
                        type="button"
                        className="admin-btn admin-btn--sm admin-btn--danger"
                        onClick={() => {
                          if (window.confirm('Удалить акцию?')) {
                            deletePromotion.mutate(r.id);
                          }
                        }}
                        disabled={deletePromotion.isPending}
                      >
                        Удалить
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {table === 'users' && (
          <div className="admin-table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Email</th>
                  <th>Имя</th>
                  <th>Роль</th>
                  <th>Действия</th>
                </tr>
              </thead>
              <tbody>
                {rows?.map((r) => (
                  <tr key={r.id}>
                    <td>{r.email || '—'}</td>
                    <td>{[r.firstName, r.lastName].filter(Boolean).join(' ') || '—'}</td>
                    <td>
                      <select
                        value={r.role || 'user'}
                        onChange={(e) => updateUser.mutate({
                          id: r.id,
                          role: e.target.value,
                        })}
                        disabled={updateUser.isPending}
                        className="admin-select-inline"
                      >
                        {USER_ROLES.map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    </td>
                    <td>—</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {(!rows || rows.length === 0) && (
        <p className="admin-empty">Записей нет</p>
      )}
    </div>
  );
}
