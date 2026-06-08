import AboutSectionShell from '../components/AboutSectionShell';
import { Flame, Droplet, Fish, CheckCircle, Leaf, Factory, ClipboardList } from 'lucide-react';
import './Production.css';

export default function Production() {
  return (
    <AboutSectionShell
      title="Собственное производство"
      lead="ООО «Дельта» готовит копчёную и солёную рыбу и обрабатывает морепродукты по традиционным и современным рецептам."
    >
      <div className="production">
        <section className="production-types">
          <div className="production-card">
            <div className="production-icon"><Flame size={44} strokeWidth={1.5} /></div>
            <h2>Копчёная рыба</h2>
            <p>
              Мы используем только натуральное копчение на ольховой щепе. Наша копчёная рыба имеет
              неповторимый аромат и вкус, сохраняя все полезные свойства продукта.
            </p>
            <ul>
              <li>Холодное копчение</li>
              <li>Горячее копчение</li>
              <li>Натуральные специи</li>
              <li>Без консервантов</li>
            </ul>
          </div>

          <div className="production-card">
            <div className="production-icon"><Droplet size={44} strokeWidth={1.5} /></div>
            <h2>Солёная рыба</h2>
            <p>
              Традиционные рецепты засолки передаются из поколения в поколение. Мы используем только
              морскую соль и натуральные специи для создания идеального вкуса.
            </p>
            <ul>
              <li>Сухой посол</li>
              <li>Мокрый посол</li>
              <li>Маринование</li>
              <li>Контроль качества на каждом этапе</li>
            </ul>
          </div>

          <div className="production-card">
            <div className="production-icon"><Fish size={44} strokeWidth={1.5} /></div>
            <h2>Обработка морепродуктов</h2>
            <p>
              Современное оборудование и строгий контроль качества позволяют нам предлагать свежие и
              качественные морепродукты.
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
          <h2 className="production-features-title">Преимущества нашего производства</h2>
          <div className="features-grid">
            <div className="feature-item">
              <span className="feature-icon"><CheckCircle size={28} strokeWidth={2} /></span>
              <h3>Строгий контроль качества</h3>
              <p>
                Каждая партия проходит многоуровневый контроль: от приёмки сырья до упаковки. Мы
                фиксируем параметры и исключаем нестабильность по вкусу.
              </p>
            </div>
            <div className="feature-item">
              <span className="feature-icon"><Leaf size={28} strokeWidth={2} /></span>
              <h3>Натуральные ингредиенты</h3>
              <p>
                Только натуральные специи и соль, без консервантов. Для соуса и рассола используем
                проверенные рецептуры с понятным составом.
              </p>
            </div>
            <div className="feature-item">
              <span className="feature-icon"><Factory size={28} strokeWidth={2} /></span>
              <h3>Современное оборудование</h3>
              <p>
                Используем передовые технологии обработки и контролируем температурные режимы, чтобы
                сохранить текстуру и аромат.
              </p>
            </div>
            <div className="feature-item">
              <span className="feature-icon"><ClipboardList size={28} strokeWidth={2} /></span>
              <h3>Сертификация</h3>
              <p>
                Все продукты имеют необходимые сертификаты качества. Документы доступны по запросу, а
                производство работает по регламентам безопасности.
              </p>
            </div>
          </div>
        </section>
      </div>
    </AboutSectionShell>
  );
}
