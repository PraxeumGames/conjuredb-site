import type {ReactNode} from 'react';
import {HtmlClassNameProvider, ThemeClassNames} from '@docusaurus/theme-common';
import Link from '@docusaurus/Link';
import useBaseUrl from '@docusaurus/useBaseUrl';
import BlogListPaginator from '@theme/BlogListPaginator';
import BlogListPageStructuredData from '@theme/BlogListPage/StructuredData';
import Layout from '@theme/Layout';
import SearchMetadata from '@theme/SearchMetadata';
import type {Props} from '@theme/BlogListPage';
import styles from './styles.module.css';

type Post = Props['items'][number]['content'];
type Listing = {
  title?: string;
  subtitle?: string;
  category?: string;
  cover?: string;
};

const dateFormat = new Intl.DateTimeFormat('en', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'UTC',
});

function Cover({src}: {src: string}): ReactNode {
  const url = useBaseUrl(src);
  return (
    <div className={styles.media}>
      <img src={url} alt="" width={620} height={420} />
    </div>
  );
}

function ArticleCard({post}: {post: Post}): ReactNode {
  const {metadata, frontMatter} = post;
  const {listing = {}} = frontMatter as typeof frontMatter & {listing?: Listing};
  const author = metadata.authors.map(({name}) => name).filter(Boolean).join(', ');
  return (
    <article className={styles.card}>
      <Link to={metadata.permalink} className={styles.cardLink}>
        <div className={styles.copy}>
          {listing.category && <p className={styles.category}>{listing.category}</p>}
          <h2 className={styles.articleTitle}>{listing.title ?? metadata.title}</h2>
          {listing.subtitle && <p className={styles.subtitle}>{listing.subtitle}</p>}
          {metadata.description && <p className={styles.description}>{metadata.description}</p>}
          <div className={styles.meta}>
            {author && <span className={styles.author}>{author}</span>}
            <time dateTime={metadata.date}>{dateFormat.format(new Date(metadata.date))}</time>
            {metadata.readingTime != null && <span>{Math.ceil(metadata.readingTime)} min read</span>}
          </div>
          <span className={styles.read}>Read the article <span aria-hidden="true">↗</span></span>
        </div>
        {listing.cover && <Cover src={listing.cover} />}
      </Link>
    </article>
  );
}

export default function BlogListPage(props: Props): ReactNode {
  const {items, metadata} = props;
  return (
    <HtmlClassNameProvider className={`${ThemeClassNames.wrapper.blogPages} ${ThemeClassNames.page.blogListPage}`}>
      <Layout title={metadata.blogTitle} description={metadata.blogDescription}>
        <SearchMetadata tag="blog_posts_list" />
        <BlogListPageStructuredData {...props} />
        <main className={styles.page}>
          <div className={`container ${styles.inner}`}>
            <header className={styles.masthead}>
              <div>
                <span className="cdb-kicker">Conjure · Engineering articles</span>
                <h1>System design, closed worlds &amp; economy failure modes.</h1>
              </div>
              <p>Essays and deep dives on building verifiable game systems — from closed-world DSLs and AI validation to cross-partition dupes and store refunds.</p>
            </header>
            <div className={styles.list}>
              {items.map(({content}) => <ArticleCard key={content.metadata.permalink} post={content} />)}
            </div>
            {(metadata.nextPage || metadata.previousPage) && <BlogListPaginator metadata={metadata} />}
          </div>
        </main>
      </Layout>
    </HtmlClassNameProvider>
  );
}
