import './Production.css';

export default function Production() {
  return (
    <div className="production">
      <div className="container">
        <h1>Собственное производство</h1>
        
        <section className="production-intro">
          <p>
            ООО «Дельта» имеет собственное производство, где мы готовим 
            копченую и соленую рыбу, а также обрабатываем морепродукты 
            по традиционным и современным рецептам.
          </p>
        </section>

        <section className="production-types">
          <div className="production-card">
            <div className="production-icon">🔥</div>
            <h2>Копченая рыба</h2>
            <p>
              Мы используем только натуральное копчение на ольховой щепе. 
              Наша копченая рыба имеет неповторимый аромат и вкус, сохраняя 
              все полезные свойства продукта.
            </p>
            <ul>
              <li>Холодное копчение</li>
              <li>Горячее копчение</li>
              <li>Натуральные специи</li>
              <li>Без консервантов</li>
            </ul>
          </div>

          <div className="production-card">
            <div className="production-icon">🧂</div>
            <h2>Соленая рыба</h2>
            <p>
              Традиционные рецепты засолки передаются из поколения в поколение. 
              Мы используем только морскую соль и натуральные специи для 
              создания идеального вкуса.
            </p>
            <ul>
              <li>Сухой посол</li>
              <li>Мокрый посол</li>
              <li>Маринование</li>
              <li>Контроль качества на каждом этапе</li>
            </ul>
          </div>

          <div className="production-card">
            <div className="production-icon">🦐</div>
            <h2>Обработка морепродуктов</h2>
            <p>
              Современное оборудование и строгий контроль качества позволяют 
              нам предлагать свежие и качественные морепродукты.
            </p>
            <ul>
              <li>Очистка и разделка</li>
              <li>Шоковая заморозка</li>
              <li>Вакуумная упаковка</li>
              <li>Соблюдение температурного режима</li>
            </ul>
          </div>
        </section>

        <section className="production-features">
          <h2>Преимущества нашего производства</h2>
          <div className="features-grid">
            <div className="feature-item">
              <span className="feature-icon">✅</span>
              <h3>Строгий контроль качества</h3>
              <p>Каждая партия проходит многоуровневый контроль</p>
            </div>
            <div className="feature-item">
              <span className="feature-icon">🌿</span>
              <h3>Натуральные ингредиенты</h3>
              <p>Только натуральные специи и соль, без консервантов</p>
            </div>
            <div className="feature-item">
              <span className="feature-icon">🏭</span>
              <h3>Современное оборудование</h3>
              <p>Используем передовые технологии обработки</p>
            </div>
            <div className="feature-item">
              <span className="feature-icon">📋</span>
              <h3>Сертификация</h3>
              <p>Все продукты имеют необходимые сертификаты качества</p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
