import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { App } from './App';

describe('App routes', () => {
  it('renders the manage page on /manage', () => {
    window.history.replaceState({}, '', '/manage');
    render(<App />);

    expect(screen.getByRole('region', { name: /data source/i })).toBeInTheDocument();
    expect(screen.getByRole('region', { name: /runtime status/i })).toBeInTheDocument();
  });

  it('renders the display page on /display', () => {
    window.history.replaceState({}, '', '/display');
    render(<App />);

    expect(screen.getByRole('region', { name: /pixel display/i })).toBeInTheDocument();
  });
});
