import { Link } from 'react-router-dom';
import './Blog.css';

export default function Blog() {
  const posts = [
    {
      id: 1,
      title: "Как правильно выбрать свежую рыбу",
      date: "15 января 2024",
      excerpt: "Выбор свежей рыбы - это искусство. В этой статье мы расскажем о главных признаках качественной рыбы и на что обращать внимание при покупке.",
      image: "https://via.placeholder.com/400x250?text=Выбор+рыбы",
      category: "Советы"
    },
    {
      id: 2,
      title: "Рецепты блюд из рыбы",
      date: "10 января 2024",
      excerpt: "Представляем подборку лучших рецептов блюд из рыбы от наших шеф-поваров. Простые и изысканные рецепты для любого случая.",
      image: "https://via.placeholder.com/400x250?text=Рецепты",
      category: "Рецепты"
    },
    {
      id: 3,
      title: "Польза морепродуктов для здоровья",
      date: "5 января 2024",
      excerpt: "Морепродукты - это не только вкусно, но и очень полезно! Узнайте о всех преимуществах регулярного употребления рыбы и морепродуктов.",
      image: "https://via.placeholder.com/400x250?text=Польза",
      category: "Здоровье"
    },
    {
      id: 4,
      title: "Как хранить рыбу дома",
      date: "1 января 2024",
      excerpt: "Правильное хранение рыбы - залог сохранения ее свежести и вкуса. Рассказываем о всех секретах хранения морепродуктов.",
      image: "https://via.placeholder.com/400x250?text=Хранение",
      category: "Советы"
    }
  ];

  return (
    <div className="blog">
      <div className="container">
        <h1>Блог</h1>
        <div className="blog-posts">
          {posts.map(post => (
            <article key={post.id} className="blog-post">
              <div className="post-image">
                <img src={post.image} alt={post.title} />
                <span className="post-category">{post.category}</span>
              </div>
              <div className="post-content">
                <h2>{post.title}</h2>
                <p className="post-date">{post.date}</p>
                <p className="post-excerpt">{post.excerpt}</p>
                <Link to={`/blog/${post.id}`} className="read-more">Читать далее →</Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}

