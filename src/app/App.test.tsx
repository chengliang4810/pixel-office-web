import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { App } from './App';

describe('App shell', () => {
  it('defaults to the display page at the root route', () => {
    window.history.replaceState({}, '', '/');
    render(<App />);

    expect(screen.getByRole('region', { name: /pixel display/i })).toBeInTheDocument();
  });
});
