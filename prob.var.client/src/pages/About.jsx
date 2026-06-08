import { Link } from 'react-router-dom';
import { CheckCircle, Truck, Gamepad2, Camera, Star, FileText, Fish, Trophy } from 'lucide-react';
import AboutSectionShell from '../components/AboutSectionShell';
import './About.css';

export default function About() {
  return (
    <AboutSectionShell
      title="О компании Дельта"
      lead="Современный рыбный маркет: свежесть, прозрачность и доставка по всей России — в одном сервисе."
    >
      <div className="about-hub">
        <div className="about-content">
          <section className="info-card about-card">
            <h2>Наша миссия</h2>
            <p>
              Дельта — это современный рыбный магазин, который предлагает свежую рыбу и морепродукты
              высшего качества с доставкой по всей России. Мы стремимся сделать покупку рыбы удобной,
              интересной и выгодной для наших клиентов.
            </p>
          </section>

          <section className="info-card about-card">
            <h2>Почему выбирают нас</h2>
            <div className="features-list">
              <div className="feature-item">
                <span className="feature-icon"><CheckCircle size={20} strokeWidth={2} /></span>
                <span>Свежая продукция от проверенных поставщиков</span>
              </div>
              <div className="feature-item">
                <span className="feature-icon"><Truck size={20} strokeWidth={2} /></span>
                <span>Быстрая доставка с отслеживанием на карте</span>
              </div>
              <div className="feature-item">
                <span className="feature-icon"><Gamepad2 size={20} strokeWidth={2} /></span>
                <span>Система геймификации «Рыбный квест» с наградами</span>
              </div>
              <div className="feature-item">
                <span className="feature-icon"><Camera size={20} strokeWidth={2} /></span>
                <span>Галерея вкуса — делитесь фото блюд и участвуйте в конкурсах</span>
              </div>
              <div className="feature-item">
                <span className="feature-icon"><Star size={20} strokeWidth={2} /></span>
                <span>Сертифицированная продукция</span>
              </div>
            </div>
          </section>

          <section className="info-card about-card">
            <h2>Галерея качества</h2>
            <p>Все наши продукты проходят строгий контроль качества и имеют необходимые сертификаты.</p>
            <div className="certificates">
              <div className="certificate-card">
                <div className="cert-icon"><FileText size={40} strokeWidth={1.5} /></div>
                <h3>Сертификат качества</h3>
                <p>ISO 9001:2015</p>
              </div>
              <div className="certificate-card">
                <div className="cert-icon"><Fish size={40} strokeWidth={1.5} /></div>
                <h3>Экологическая сертификация</h3>
                <p>Эко-стандарт</p>
              </div>
              <div className="certificate-card">
                <div className="cert-icon"><Trophy size={40} strokeWidth={1.5} /></div>
                <h3>Премиум качество</h3>
                <p>Высший сорт</p>
              </div>
            </div>
          </section>

          <section className="info-card about-card team-card">
            <h2>Наша команда</h2>
            <p>Познакомьтесь с нашей командой профессионалов.</p>
            <Link to="/team" className="btn-primary">
              Смотреть всю команду
            </Link>
          </section>

          <section className="info-card about-card">
            <h2>Собственное производство</h2>
            <p>
              Мы имеем собственное производство, где готовим копченую и соленую рыбу, а также обрабатываем
              морепродукты по традиционным и современным рецептам.
            </p>
            <Link to="/production" className="btn-primary">
              Узнать больше
            </Link>
          </section>

          <section className="info-card about-card">
            <h2>Галерея качества и сертификаты</h2>
            <p>
              Все наши продукты проходят строгий контроль качества и имеют необходимые сертификаты.
            </p>
            <Link to="/quality" className="btn-primary">
              Смотреть сертификаты
            </Link>
          </section>

          <section className="info-card about-card">
            <h2>Карьера</h2>
            <p>
              Мы всегда рады талантливым и амбициозным людям, которые готовы развиваться вместе с нами.
            </p>
            <Link to="/careers" className="btn-primary">
              Открытые вакансии
            </Link>
          </section>

          <section className="info-card about-card">
            <h2>Сотрудничество</h2>
            <p>
              ООО «Дельта» открыта для сотрудничества с оптовыми покупателями, дистрибьюторами и партнерами.
            </p>
            <Link to="/partnership" className="btn-primary">
              Условия сотрудничества
            </Link>
          </section>
        </div>
      </div>
    </AboutSectionShell>
  );
}
