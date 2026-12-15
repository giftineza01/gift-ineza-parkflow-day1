import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import App from './App';

describe('ParkFlow Automated Tests', () => {
  it('shows validation errors and logs in to dashboard', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /login to dashboard/i }));
    expect(screen.getByText(/email or phone number is required/i)).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/email or phone/i), {
      target: { value: 'attendant@parkflow.com' },
    });
    fireEvent.change(screen.getByLabelText(/password/i), {
      target: { value: '1234' },
    });
    fireEvent.click(screen.getByRole('button', { name: /login to dashboard/i }));

    expect(screen.getByText(/attendant dashboard/i)).toBeInTheDocument();
    expect(screen.getByText(/total slots/i)).toBeInTheDocument();
  });
});
