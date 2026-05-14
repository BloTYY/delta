import { Link } from 'react-router-dom';
import { useInfiniteQuery } from '@tanstack/react-query';
import LoadMoreButton from '../components/LoadMoreButton';
import { getPublishedBlogPostsPage, BLOG_PAGE_SIZE } from '../services/firebase';
import './Blog.css';

export default function Blog() {
  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, isLoading } = useInfiniteQuery({
    queryKey: ['blog-posts', 'paged'],
    queryFn: ({ pageParam }) => getPublishedBlogPostsPage(BLOG_PAGE_SIZE, pageParam ?? null),
    initialPageParam: null,
    getNextPageParam: (lastPage) => (lastPage.hasMore && lastPage.lastDoc ? lastPage.lastDoc : undefined),
  });

  const posts = data?.pages.flatMap((p) => p.items) ?? [];

  return (
    <div className="blog">
      <div className="container">
        <h1>Блог</h1>
        {isLoading ? (
          <div className="loading">Загрузка…</div>
        ) : posts.length === 0 ? (
          <p>Пока нет опубликованных статей.</p>
        ) : (
          <>
            <div className="blog-posts">
              {posts.map((post) => (
                <article key={post.id} className="blog-post">
                  <div className="post-image">
                    <img src={post.image || post.imageUrl} alt={post.title} />
                    <span className="post-category">{post.category}</span>
                  </div>
                  <div className="post-content">
                    <h2>{post.title}</h2>
                    <p className="post-date">{post.date}</p>
                    <p className="post-excerpt">{post.excerpt}</p>
                    <Link to={`/blog/${post.id}`} className="read-more">
                      Читать далее →
                    </Link>
                  </div>
                </article>
              ))}
            </div>
            <LoadMoreButton
              hasMore={Boolean(hasNextPage)}
              loading={isFetchingNextPage}
              onClick={() => fetchNextPage()}
              loadedCount={posts.length}
            />
          </>
        )}
      </div>
    </div>
  );
}
