import { Link } from 'react-router-dom';
import PageHero from '../components/PageHero';
import Features from '../components/Features';
import Pagination from '../components/Pagination';
import Reveal from '../components/Reveal';
import { posts, recentPosts, blogCategories } from '../data/posts';
import { IconSearch, IconUser, IconTag, IconCalendar } from '../components/ui/icons';

export default function Blog() {
  return (
    <>
      <PageHero title="Blog" current="Blog" />

      <section className="blog">
        <div className="container blog__layout">
          {/* --------------------------- posts --------------------------- */}
          <div className="blog__posts">
            {posts.map((post, i) => (
              <Reveal key={post.id} delay={i * 0.12}>
              <article className="post">
                <div className="post__media">
                  <img src={post.image} alt={post.title} loading="lazy" />
                </div>
                <div className="post__meta">
                  <span className="post__meta-item">
                    <IconUser size={20} /> {post.author}
                  </span>
                  <span className="post__meta-item">
                    <IconTag size={20} /> {post.category}
                  </span>
                  <span className="post__meta-item">
                    <IconCalendar size={20} /> {post.date}
                  </span>
                </div>
                <h2 className="post__title">{post.title}</h2>
                <p className="post__excerpt">{post.excerpt}</p>
                <Link to={`/blog/${post.id}`} className="post__more">
                  Read more
                </Link>
              </article>
              </Reveal>
            ))}

            <Pagination page={1} totalPages={3} onChange={() => {}} />
          </div>

          {/* --------------------------- sidebar -------------------------- */}
          <aside className="blog__sidebar">
            <Reveal>
            <div className="blog__widget">
              <h3 className="blog__widget-title">Categories</h3>
              <div className="blog__search">
                <input type="search" placeholder="Search" />
                <IconSearch size={22} />
              </div>
              <ul className="blog__cats">
                {blogCategories.map((c) => (
                  <li key={c.name}>
                    <span>{c.name}</span>
                    <span className="blog__cat-count">{c.count}</span>
                  </li>
                ))}
              </ul>
            </div>
            </Reveal>

            <Reveal delay={0.1}>
            <div className="blog__widget">
              <h3 className="blog__widget-title">Recent Posts</h3>
              <ul className="blog__recent">
                {recentPosts.map((p) => (
                  <li key={p.id}>
                    <img src={p.image} alt={p.title} loading="lazy" />
                    <div>
                      <Link to={`/blog/${p.id}`}>{p.title}</Link>
                      <span>{p.date}</span>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
            </Reveal>
          </aside>
        </div>
      </section>

      <Features />
    </>
  );
}
