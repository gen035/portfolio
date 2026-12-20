import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Button } from './Button';

describe('Button', () => {
  it('renders an anchor when given href', () => {
    render(
      <Button href="/resume.pdf" variant="solid">
        resume
      </Button>,
    );
    const link = screen.getByRole('link', { name: 'resume' });
    expect(link.tagName).toBe('A');
    expect(link).toHaveAttribute('href', '/resume.pdf');
    expect(link).toHaveClass('button', 'button--solid');
  });

  it('renders a non-submitting button without href', () => {
    render(<Button variant="line">go</Button>);
    expect(screen.getByRole('button', { name: 'go' })).toHaveAttribute('type', 'button');
  });
});
