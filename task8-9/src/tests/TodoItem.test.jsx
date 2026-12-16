import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import TodoItem from '../components/TodoItem.jsx';

describe('TodoItem', () => {
  it('calls onDelete with the task id', () => {
    const onDelete = vi.fn();

    const todo = {
      id: 7,
      text: 'Test task',
      completed: false,
    };

    render(
      <TodoItem
        todo={todo}
        onDelete={onDelete}
        onToggle={vi.fn()}
      />
    );

    fireEvent.click(
      screen.getByRole('button', { name: /delete "test task"/i })
    );

    expect(onDelete).toHaveBeenCalledWith(7);
  });
});