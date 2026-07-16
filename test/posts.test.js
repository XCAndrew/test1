import assert from 'node:assert/strict';
import { beforeEach, describe, it, mock } from 'node:test';
import { addPost, findPost, getPostSummary, getPosts, savePosts, seedPosts, STORAGE_KEY, validatePostInput } from '../src/posts.js';

class MemoryStorage {
  values = new Map();

  getItem(key) {
    return this.values.get(key) ?? null;
  }

  setItem(key, value) {
    this.values.set(key, value);
  }

  clear() {
    this.values.clear();
  }
}

beforeEach(() => {
  mock.method(globalThis.crypto, 'randomUUID', () => '11111111-1111-4111-8111-111111111111');
});

describe('posts data model and routes support', () => {
  it('creates a post successfully', () => {
    const result = addPost(seedPosts, ' My first post ', ' Complete body ', new Date('2026-07-16T12:00:00.000Z'));

    assert.deepEqual(result.errors, {});
    assert.equal(result.post.id, '11111111-1111-4111-8111-111111111111');
    assert.equal(result.post.title, 'My first post');
    assert.equal(result.post.content, 'Complete body');
    assert.equal(result.post.createdAt, '2026-07-16T12:00:00.000Z');
    assert.equal(result.posts[0], result.post);
  });

  it('shows posts on the list page data source', () => {
    const storage = new MemoryStorage();
    const posts = [
      {
        id: 'stored-post',
        title: 'Stored post',
        content: 'A stored post appears in the posts list.',
        createdAt: '2026-07-16T13:00:00.000Z',
      },
    ];

    savePosts(posts, storage);

    assert.deepEqual(getPosts(storage), posts);
    assert.equal(getPostSummary(posts[0].content), 'A stored post appears in the posts list.');
    assert.equal(JSON.parse(storage.getItem(STORAGE_KEY)).length, 1);
  });

  it('shows a post detail page data source', () => {
    const post = findPost(seedPosts, 'welcome-post');

    assert.equal(post.title, 'Welcome to the posts demo');
    assert.match(post.content, /localStorage persistence work together/);
    assert.equal(post.createdAt, '2026-07-16T00:00:00.000Z');
  });

  it('validates required fields and title length', () => {
    assert.deepEqual(validatePostInput('', ''), {
      title: 'Title is required.',
      content: 'Content is required.',
    });
    assert.deepEqual(validatePostInput('a'.repeat(101), 'body'), {
      title: 'Title must be 100 characters or fewer.',
    });
  });
});
