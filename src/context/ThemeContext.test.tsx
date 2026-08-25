import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { ThemeProvider, useTheme } from './ThemeContext';

describe('ThemeContext', () => {
  beforeEach(() => {
    // Clear localStorage and document classList before each test
    localStorage.clear();
    document.documentElement.classList.remove('dark', 'light');
    vi.clearAllMocks();
  });

  describe('ThemeProvider', () => {
    it('renders children correctly', () => {
      render(
        <ThemeProvider>
          <div data-testid="child">Test Child</div>
        </ThemeProvider>
      );

      expect(screen.getByTestId('child')).toBeInTheDocument();
      expect(screen.getByTestId('child')).toHaveTextContent('Test Child');
    });

    it('initializes with dark theme on mount', () => {
      // Mock localStorage
      const setItemSpy = vi.spyOn(Storage.prototype, 'setItem');

      render(
        <ThemeProvider>
          <div>App</div>
        </ThemeProvider>
      );

      // Check document classes
      expect(document.documentElement.classList.contains('dark')).toBe(true);
      expect(document.documentElement.classList.contains('light')).toBe(false);

      // Check localStorage
      expect(setItemSpy).toHaveBeenCalledWith('portfolio-theme', 'dark');

      setItemSpy.mockRestore();
    });
  });

  describe('useTheme hook', () => {
    it('provides theme context to consumers', () => {
      const TestComponent = () => {
        const { theme } = useTheme();
        return <div data-testid="theme-value">{theme}</div>;
      };

      render(
        <ThemeProvider>
          <TestComponent />
        </ThemeProvider>
      );

      expect(screen.getByTestId('theme-value')).toHaveTextContent('dark');
    });

    it('throws error when used outside of ThemeProvider', () => {
      // Suppress console.error for the expected error
      const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

      const TestComponent = () => {
        useTheme();
        return <div>Test</div>;
      };

      expect(() => render(<TestComponent />)).toThrow('useTheme must be used within a ThemeProvider');

      consoleErrorSpy.mockRestore();
    });
  });
});
