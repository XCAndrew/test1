import { addPost, findPost, getPostSummary, getPosts, savePosts } from './posts.js';

const app = document.querySelector('#app');
let posts = getPosts();

function formatDate(value) {
  return new Intl.DateTimeFormat('en', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value));
}

function escapeHtml(value) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

function navigate(path) {
  history.pushState({}, '', path);
  render();
}

function renderLayout(html) {
  app.innerHTML = html;
  app.querySelectorAll('[data-link]').forEach((link) => {
    link.addEventListener('click', (event) => {
      event.preventDefault();
      navigate(link.getAttribute('href'));
    });
  });
}

function renderPostsList() {
  renderLayout(`
    <section>
      <div class="page-heading">
        <div>
          <p class="eyebrow">Posts</p>
          <h1>All posts</h1>
        </div>
        <a class="button" href="/posts/new" data-link>Write a post</a>
      </div>
      <div class="post-list" aria-label="Posts list">
        ${posts
          .map(
            (post) => `
              <article class="post-card">
                <h2><a href="/posts/${post.id}" data-link>${escapeHtml(post.title)}</a></h2>
                <time datetime="${post.createdAt}">${formatDate(post.createdAt)}</time>
                <p>${escapeHtml(getPostSummary(post.content))}</p>
              </article>
            `,
          )
          .join('')}
      </div>
    </section>
  `);
}

function renderNewPost(errors = {}, values = { title: '', content: '' }) {
  renderLayout(`
    <section>
      <p class="eyebrow">Create</p>
      <h1>New post</h1>
      <form class="post-form" novalidate>
        <label for="title">Title</label>
        <input id="title" maxlength="100" name="title" placeholder="Post title" value="${escapeHtml(values.title)}" />
        ${errors.title ? `<p class="error" role="alert">${errors.title}</p>` : ''}
        <label for="content">Content</label>
        <textarea id="content" name="content" placeholder="Write the post body" rows="10">${escapeHtml(values.content)}</textarea>
        ${errors.content ? `<p class="error" role="alert">${errors.content}</p>` : ''}
        <button class="button" type="submit">Publish post</button>
      </form>
    </section>
  `);

  app.querySelector('form').addEventListener('submit', (event) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const title = formData.get('title').toString();
    const content = formData.get('content').toString();
    const result = addPost(posts, title, content);

    if (Object.keys(result.errors).length > 0) {
      renderNewPost(result.errors, { title, content });
      return;
    }

    posts = result.posts;
    savePosts(posts);
    navigate(`/posts/${result.post.id}`);
  });
}

function renderPostDetail(id) {
  const post = findPost(posts, id);

  if (!post) {
    renderLayout(`
      <section>
        <h1>Post not found</h1>
        <a href="/posts" data-link>Back to posts</a>
      </section>
    `);
    return;
  }

  renderLayout(`
    <article class="post-detail">
      <a href="/posts" data-link>← Back to posts</a>
      <h1>${escapeHtml(post.title)}</h1>
      <time datetime="${post.createdAt}">${formatDate(post.createdAt)}</time>
      <p>${escapeHtml(post.content)}</p>
    </article>
  `);
}

function render() {
  const path = location.pathname;

  if (path === '/' || path === '/posts') {
    renderPostsList();
  } else if (path === '/posts/new') {
    renderNewPost();
  } else if (path.startsWith('/posts/')) {
    renderPostDetail(decodeURIComponent(path.replace('/posts/', '')));
  } else {
    renderPostsList();
  }
}

document.querySelectorAll('[data-link]').forEach((link) => {
  link.addEventListener('click', (event) => {
    event.preventDefault();
    navigate(link.getAttribute('href'));
  });
});
window.addEventListener('popstate', render);
render();
