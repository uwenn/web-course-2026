import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import TodoForm from '../components/TodoForm.jsx';

describe('TodoForm', () => {
  it('renders the task input and add button', () => {
    render(<TodoForm onAdd={vi.fn()} />);

    expect(screen.getByLabelText(/task title/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /add task/i })).toBeInTheDocument();
  });

  it('submits trimmed task text and selected status', async () => {
    const onAdd = vi.fn().mockResolvedValue(undefined);

    render(<TodoForm onAdd={onAdd} />);

    fireEvent.change(screen.getByLabelText(/task title/i), {
      target: { value: '  Learn Vitest  ' },
    });

    fireEvent.click(screen.getByRole('button', { name: /add task/i }));

    await waitFor(() => {
      expect(onAdd).toHaveBeenCalledWith('Learn Vitest', 'pending');
    });
  });
});