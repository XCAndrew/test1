export const STORAGE_KEY = 'posts-demo.posts';

export const seedPosts = [
  {
    id: 'welcome-post',
    title: 'Welcome to the posts demo',
    content:
      'This starter post shows how the posts list, detail route, and localStorage persistence work together in this front-end demo.',
    createdAt: '2026-07-16T00:00:00.000Z',
  },
];

export function getPosts(storage = globalThis.localStorage) {
  const stored = storage?.getItem(STORAGE_KEY);

  if (!stored) {
    return seedPosts;
  }

  try {
    const parsed = JSON.parse(stored);
    return Array.isArray(parsed) ? parsed : seedPosts;
  } catch {
    return seedPosts;
  }
}

export function savePosts(posts, storage = globalThis.localStorage) {
  storage?.setItem(STORAGE_KEY, JSON.stringify(posts));
}

export function createPost(title, content, now = new Date()) {
  return {
    id: globalThis.crypto.randomUUID(),
    title: title.trim(),
    content: content.trim(),
    createdAt: now.toISOString(),
  };
}

export function addPost(posts, title, content, now = new Date()) {
  const errors = validatePostInput(title, content);

  if (Object.keys(errors).length > 0) {
    return { errors, posts, post: null };
  }

  const post = createPost(title, content, now);
  return { errors: {}, posts: [post, ...posts], post };
}

export function getPostSummary(content) {
  const normalized = content.replace(/\s+/g, ' ').trim();
  return normalized.length > 120 ? `${normalized.slice(0, 117)}...` : normalized;
}

export function validatePostInput(title, content) {
  const errors = {};
  const trimmedTitle = title.trim();
  const trimmedContent = content.trim();

  if (!trimmedTitle) {
    errors.title = 'Title is required.';
  } else if (trimmedTitle.length > 100) {
    errors.title = 'Title must be 100 characters or fewer.';
  }

  if (!trimmedContent) {
    errors.content = 'Content is required.';
  }

  return errors;
}

export function findPost(posts, id) {
  return posts.find((post) => post.id === id) ?? null;
}
