import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import api from '../api/axios';
import { useState } from 'react';
import './ProductDetail.css';

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [quantity, setQuantity] = useState(1);

  const { data: product, isLoading } = useQuery({
    queryKey: ['product', id],
    queryFn: async () => {
      const response = await api.get(`/products/${id}`);
      return response.data;
    }
  });

  const addToCart = () => {
    if (!product) return;
    
    const cart = JSON.parse(localStorage.getItem('cart') || '[]');
    const existingItem = cart.find(item => item.productId === product.id);
    
    if (existingItem) {
      existingItem.quantity += quantity;
    } else {
      cart.push({
        productId: product.id,
        name: product.name,
        price: product.price,
        discountPrice: product.discountPrice,
        imageUrl: product.imageUrl,
        quantity
      });
    }
    
    localStorage.setItem('cart', JSON.stringify(cart));
    navigate('/cart');
  };

  if (isLoading) return <div className="loading">Загрузка...</div>;
  if (!product) return <div>Товар не найден</div>;

  return (
    <div className="product-detail">
      <div className="container">
        <div className="product-content">
          {product.imageUrl && (
            <div className="product-image">
              <img src={product.imageUrl} alt={product.name} />
            </div>
          )}
          <div className="product-info">
            <h1>{product.name}</h1>
            {product.description && <p className="description">{product.description}</p>}
            
            <div className="product-meta">
              {product.category && <span className="badge">Категория: {product.category}</span>}
              {product.fishType && <span className="badge">Вид: {product.fishType}</span>}
              {product.origin && <span className="badge">Происхождение: {product.origin}</span>}
            </div>

            <div className="price-section">
              {product.discountPrice ? (
                <>
                  <span className="old-price">{product.price} ₽</span>
                  <span className="new-price">{product.discountPrice} ₽</span>
                </>
              ) : (
                <span className="price">{product.price} ₽</span>
              )}
            </div>

            <div className="stock-info">
              {product.stockQuantity > 0 ? (
                <span className="in-stock">В наличии ({product.stockQuantity} шт.)</span>
              ) : (
                <span className="out-of-stock">Нет в наличии</span>
              )}
            </div>

            <div className="add-to-cart-section">
              <div className="quantity-selector">
                <button onClick={() => setQuantity(Math.max(1, quantity - 1))}>-</button>
                <span>{quantity}</span>
                <button onClick={() => setQuantity(quantity + 1)}>+</button>
              </div>
              <button
                onClick={addToCart}
                disabled={product.stockQuantity === 0}
                className="btn-add-to-cart"
              >
                Добавить в корзину
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
