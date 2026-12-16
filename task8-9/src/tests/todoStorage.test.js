import { afterEach, describe, expect, it, vi } from 'vitest';
import { readTodosFromStorage } from '../App.jsx';

afterEach(() => {
  localStorage.clear();
  vi.restoreAllMocks();
});

describe('readTodosFromStorage', () => {
  it('returns an empty array when localStorage is empty', () => {
    expect(readTodosFromStorage()).toEqual([]);
  });

  it('returns saved valid todos', () => {
    const todos = [
      { id: 1, text: 'Learn testing', completed: false },
      { id: 2, text: 'Write tests', completed: true },
    ];

    localStorage.setItem('todos', JSON.stringify(todos));

    expect(readTodosFromStorage()).toEqual(todos);
  });

  it('returns an empty array when saved JSON is invalid', () => {
    localStorage.setItem('todos', '{invalid json');
    vi.spyOn(console, 'error').mockImplementation(() => { });

    expect(readTodosFromStorage()).toEqual([]);
  });

  it('returns an empty array when saved data is not an array', () => {
    localStorage.setItem(
      'todos',
      JSON.stringify({ id: 1, text: 'Task', completed: false })
    );

    expect(readTodosFromStorage()).toEqual([]);
  });

  it('filters out invalid todo objects', () => {
    const todos = [
      { id: 1, text: 'Valid task', completed: false },
      { id: 2, text: 123, completed: false },
      { id: 3, text: 'Invalid status', completed: 'no' },
      { text: 'Missing id', completed: false },
    ];

    localStorage.setItem('todos', JSON.stringify(todos));

    expect(readTodosFromStorage()).toEqual([
      { id: 1, text: 'Valid task', completed: false },
    ]);
  });
});