import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import LoginPage from '../components/LoginPage';
import CommandPalette from '../components/CommandPalette';
import { NAV_BY_ROLE } from '../components/Layout';
import { handleLocalApi } from '../api/localStore';

describe('CampusCore UI Components', () => {
  it('fills demo credentials when demo role button is clicked on LoginPage', () => {
    render(<LoginPage onLoginSuccess={vi.fn()} />);
    const studentBtn = screen.getByText('Student').closest('button');
    fireEvent.click(studentBtn);

    expect(screen.getByLabelText(/username/i)).toHaveValue('student1');
    expect(screen.getByLabelText(/password/i)).toHaveValue('student123');
  });

  it('filters portal pages and Java Lab experiments in CommandPalette', () => {
    const onNavigate = vi.fn();
    const onOpenExperiment = vi.fn();
    render(
      <CommandPalette
        open={true}
        onClose={vi.fn()}
        navItems={NAV_BY_ROLE.STUDENT}
        onNavigate={onNavigate}
        onOpenExperiment={onOpenExperiment}
        role="STUDENT"
      />
    );

    const input = screen.getByPlaceholderText(/jump to module/i);
    fireEvent.change(input, { target: { value: 'Streams' } });

    expect(screen.getByText(/Streams API: Student Performance Analysis/i)).toBeInTheDocument();
  });

  it('authenticates student1 in standalone mobile store', async () => {
    const res = await handleLocalApi('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username: 'student1', password: 'student123' }),
    });
    expect(res.role).toBe('STUDENT');
    expect(res.token).toBe('local:student1');
  });
});
