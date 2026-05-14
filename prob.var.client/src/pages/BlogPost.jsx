import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { getBlogPostById } from '../services/firebase';
import './BlogPost.css';

export default function BlogPost() {
  const { id } = useParams();

  const { data: post, isLoading } = useQuery({
    queryKey: ['blog-post', id],
    queryFn: () => (id ? getBlogPostById(id) : null),
    enabled: !!id,
  });

  if (isLoading) return <div className="loading">Загрузка...</div>;

  if (!post) {
    return (
      <div className="blog-post">
        <div className="container">
          <div className="empty-state">
            <div className="empty-icon">📝</div>
            <h2>Статья не найдена</h2>
            <p>Проверьте ссылку или вернитесь в список статей.</p>
            <Link to="/blog" className="btn-primary">
              Назад в блог
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="blog-post">
      <div className="container">
        <div className="blog-post-header">
          <Link to="/blog" className="btn-secondary">
            Назад
          </Link>
          <h1>{post.title}</h1>
          <div className="blog-post-meta">
            {post.category && <span className="blog-post-pill">{post.category}</span>}
            {post.publishedAt && (
              <span className="blog-post-date">
                {new Date(post.publishedAt).toLocaleDateString('ru-RU')}
              </span>
            )}
          </div>
        </div>

        {post.imageUrl && (
          <div className="blog-post-image">
            <img src={post.imageUrl} alt={post.title} />
          </div>
        )}

        {post.content && (
          <article className="blog-post-content">
            <p>{post.content}</p>
          </article>
        )}
      </div>
    </div>
  );
}

