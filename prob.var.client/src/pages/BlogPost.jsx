import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft } from 'lucide-react';
import { getBlogPostById } from '../services/firebase';
import { Spinner, EmptyState } from '../components/ui';
import './BlogPost.css';

export default function BlogPost() {
  const { id } = useParams();

  const { data: post, isLoading } = useQuery({
    queryKey: ['blog-post', id],
    queryFn: () => (id ? getBlogPostById(id) : null),
    enabled: !!id,
  });

  if (isLoading) {
    return (
      <div className="blog-post">
        <div className="container">
          <Spinner text="Загрузка статьи..." />
        </div>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="blog-post">
        <div className="container">
          <EmptyState
            icon="search"
            title="Статья не найдена"
            description="Проверьте ссылку или вернитесь в список статей."
            action={
              <Link to="/blog" className="btn-primary">
                <ArrowLeft size={16} />
                Назад в блог
              </Link>
            }
          />
        </div>
      </div>
    );
  }

  return (
    <div className="blog-post">
      <div className="container">
        <div className="blog-post-header">
          <Link to="/blog" className="btn-secondary">
            <ArrowLeft size={16} />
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
            <img decoding="async" src={post.imageUrl} alt={post.title} />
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
