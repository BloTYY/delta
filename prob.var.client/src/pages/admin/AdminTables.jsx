import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Search, Table2, Trash2, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import {
  getTableData,
  updateOrderAdmin,
  updateUserAdmin,
  updatePromotionAdmin,
  deletePromotionAdmin,
} from '../../services/firebase/admin';
import { getProductsForAdmin, updateProductAdmin } from '../../services/firebase/products';
import { Spinner } from '../../components/ui';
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
  const { user: currentUser } = useAuth();
  const [table, setTable] = useState('products');
  const [tableSearch, setTableSearch] = useState('');
  const queryClient = useQueryClient();

  const { data: rows, isLoading } = useQuery({
    queryKey: ['admin-table', table],
    queryFn: () => (table === 'products' ? getProductsForAdmin() : getTableData(table)),
    enabled: !!table,

  });

  const filteredRows = useMemo(() => {
    const q = tableSearch.trim().toLowerCase();
    if (!q || !rows) return rows;
    if (table === 'orders') {
      return rows.filter((r) => String(r.orderNumber || '').toLowerCase().includes(q));
    }
    if (table === 'products') {
      return rows.filter((r) => String(r.name || '').toLowerCase().includes(q));
    }
    if (table === 'promotions') {
      return rows.filter((r) =>
        String(r.title || r.name || '').toLowerCase().includes(q)
      );
    }
    if (table === 'users') {
      return rows.filter(
        (r) =>
          String(r.email || '').toLowerCase().includes(q) ||
          String(r.firstName || '').toLowerCase().includes(q) ||
          String(r.lastName || '').toLowerCase().includes(q)
      );
    }
    return rows;
  }, [rows, tableSearch, table]);

  const [actionError, setActionError] = useState('');

  const updateOrder = useMutation({
    mutationFn: ({ id, status }) => updateOrderAdmin(id, { status }),
    onSuccess: () => {
      setActionError('');
      queryClient.invalidateQueries({ queryKey: ['admin-table', 'orders'] });
      queryClient.invalidateQueries({ queryKey: ['admin-dashboard'] });
    },
    onError: (err) => setActionError(err?.message || 'Не удалось обновить заказ'),
  });

  const updateUser = useMutation({
    mutationFn: ({ id, role }) => updateUserAdmin(id, { role }),
    onSuccess: () => {
      setActionError('');
      queryClient.invalidateQueries({ queryKey: ['admin-table', 'users'] });
    },
    onError: (err) => setActionError(err?.message || 'Не удалось обновить пользователя'),
  });

  const updateProduct = useMutation({
    mutationFn: ({ id, updates }) => updateProductAdmin(id, updates),
    onSuccess: () => {
      setActionError('');
      queryClient.invalidateQueries({ queryKey: ['admin-table', 'products'] });
      queryClient.invalidateQueries({ queryKey: ['admin-products'] });
      queryClient.invalidateQueries({ queryKey: ['products'] });
      queryClient.invalidateQueries({ queryKey: ['featured-products'] });
      queryClient.invalidateQueries({ queryKey: ['categories'] });
      queryClient.invalidateQueries({ queryKey: ['fish-types'] });
    },
    onError: (err) => setActionError(err?.message || 'Не удалось обновить товар'),
  });

  const updatePromotion = useMutation({
    mutationFn: ({ id, updates }) => updatePromotionAdmin(id, updates),
    onSuccess: () => {
      setActionError('');
      queryClient.invalidateQueries({ queryKey: ['admin-table', 'promotions'] });
      queryClient.invalidateQueries({ queryKey: ['promotions'] });
    },
    onError: (err) => setActionError(err?.message || 'Не удалось обновить акцию'),
  });

  const deletePromotion = useMutation({
    mutationFn: (id) => deletePromotionAdmin(id),
    onSuccess: () => {
      setActionError('');
      queryClient.invalidateQueries({ queryKey: ['admin-table', 'promotions'] });
      queryClient.invalidateQueries({ queryKey: ['promotions'] });
    },
    onError: (err) => setActionError(err?.message || 'Не удалось удалить акцию'),
  });

  if (isLoading) {
    return (
      <div className="container">
        <Spinner text="Загрузка таблицы..." />
      </div>
    );
  }

  return (
    <div className="container">
      <div className="admin-header">
        <h1 className="page-header">Управление таблицами</h1>
        <p className="admin-hint">
          Просмотр и редактирование данных Firestore. Выберите таблицу.
        </p>
        {actionError && (
          <p className="admin-create-product__error" style={{ marginTop: 8 }}>
            {actionError}
          </p>
        )}
      </div>

      <div className="admin-tables-select">
        <label>
          <Table2 size={18} />
          <span>Таблица:</span>
          <select value={table} onChange={(e) => setTable(e.target.value)}>
            {TABLE_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        </label>
      </div>

      <div className="admin-table-section">
        <div className="admin-table-search">
          <label>
            <Search size={16} />
            <span>Поиск:</span>
            <input
              type="text"
              value={tableSearch}
              onChange={(e) => setTableSearch(e.target.value)}
              placeholder={
                table === 'orders'
                  ? 'Номер заказа...'
                  : table === 'products'
                    ? 'Название товара...'
                    : table === 'promotions'
                      ? 'Название акции...'
                      : 'Email или имя...'
              }
              className="admin-input"
            />
          </label>
        </div>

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
                    <td>{r.discountPrice != null ? Number(r.discountPrice).toLocaleString('ru-RU') + ' ₽' : '—'}</td>
                    <td>{r.stockQuantity ?? 0}</td>
                    <td>{r.isAvailable ? 'Да' : 'Нет'}</td>
                    <td>
                      <button
                        type="button"
                        className="admin-btn admin-btn--sm"
                        onClick={() =>
                          updateProduct.mutate({
                            id: r.id,
                            updates: { isAvailable: !r.isAvailable },
                          })
                        }
                        disabled={updateProduct.isPending}
                      >
                        {r.isAvailable ? <EyeOff size={14} /> : <Eye size={14} />}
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
                        onChange={(e) => {
                          const newStatus = e.target.value;
                          if (newStatus === 'Cancelled' && r.status !== 'Cancelled') {
                            if (!window.confirm('Отменить заказ? Это действие нельзя отменить.')) return;
                          }
                          if (newStatus === 'Delivered' && r.status !== 'Delivered') {
                            if (!window.confirm('Подтвердить выполнение заказа? Будет начислена геймификация.')) return;
                          }
                          updateOrder.mutate({ id: r.id, status: newStatus });
                        }}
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
                        <Trash2 size={14} />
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
                        onChange={(e) => {
                          if (r.id === currentUser?.uid) {
                            alert('Нельзя изменить свою собственную роль');
                            return;
                          }
                          updateUser.mutate({
                            id: r.id,
                            role: e.target.value,
                          });
                        }}
                        disabled={updateUser.isPending || r.id === currentUser?.uid}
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

      {(!rows || rows.length === 0) && <p className="admin-empty">Записей нет</p>}
    </div>
  );
}
