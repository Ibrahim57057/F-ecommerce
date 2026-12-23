import { Link, useParams } from 'react-router-dom';
import PageHero from '../components/PageHero';
import Features from '../components/Features';
import { posts } from '../data/posts';

export default function BlogPost() {
  const { id } = useParams();
  const post = posts.find((p) => p.id === id);

  return (
    <>
      <PageHero title="Blog" current={post?.title ?? 'Post'} />
      <section className="shop">
        <div className="container">
          {post ? (
            <article className="post" style={{ maxWidth: 900, margin: '0 auto' }}>
              <div className="post__media">
                <img src={post.image} alt={post.title} loading="lazy" />
              </div>
              <div style={{ padding: '40px' }}>
                <h1 style={{ fontSize: 32, fontWeight: 700, marginBottom: 16 }}>
                  {post.title}
                </h1>
                <p style={{ color: 'var(--muted)', marginBottom: 24 }}>
                  {post.author} · {post.date} · {post.category}
                </p>
                {(post.body ?? [post.excerpt]).map((para, i) => (
                  <p
                    key={i}
                    style={{
                      fontSize: 16,
                      lineHeight: 1.8,
                      color: 'var(--gray-2)',
                      marginBottom: 20,
                    }}
                  >
                    {para}
                  </p>
                ))}
                <Link
                  to="/blog"
                  className="post__more"
                  style={{ margin: '24px 0 0' }}
                >
                  ← Back to blog
                </Link>
              </div>
            </article>
          ) : (
            <div className="empty-state">
              <p>Post not found.</p>
              <Link to="/blog" className="btn btn--ghost-gold">Back to blog</Link>
            </div>
          )}
        </div>
      </section>
      <Features />
    </>
  );
}
