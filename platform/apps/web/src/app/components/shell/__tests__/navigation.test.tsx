import { render, screen, fireEvent } from '@testing-library/react';
import { SiteHeader } from '../SiteHeader';
import { MobileNav } from '../MobileNav';
import { NAV_ITEMS } from '../nav-items';

// Mock the next-intl Link component to verify it's being used
jest.mock('@/routing', () => ({
  __esModule: true,
  Link: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => (
    <a href={href} data-testid="next-intl-link" {...rest}>
      {children}
    </a>
  ),
}));

describe('Navigation uses next-intl Link', () => {
  it('SiteHeader uses next-intl Link for navigation items', () => {
    render(<SiteHeader bookingOpen={true} />);
    const nav = screen.getByRole('navigation', { name: 'Основна навігація' });
    const links = nav.querySelectorAll('a');
    
    // Verify all navigation links use the mocked Link component
    links.forEach((link) => {
      expect(link).toHaveAttribute('data-testid', 'next-intl-link');
    });
  });

  it('MobileNav uses next-intl Link for navigation items', () => {
    render(<MobileNav bookingOpen={true} />);
    // Open the mobile menu
    const menuButton = screen.getByRole('button', { name: /Відкрити меню/i });
    fireEvent.click(menuButton);
    
    const nav = screen.getByRole('navigation', { name: 'Мобільна навігація' });
    const links = nav.querySelectorAll('a');
    
    // Verify all navigation links use the mocked Link component
    links.forEach((link) => {
      expect(link).toHaveAttribute('data-testid', 'next-intl-link');
    });
  });

  it('navigation links have correct hrefs from NAV_ITEMS', () => {
    render(<SiteHeader bookingOpen={true} />);
    const nav = screen.getByRole('navigation', { name: 'Основна навігація' });
    
    NAV_ITEMS.forEach((item) => {
      const link = nav.querySelector(`a[href="${item.href}"]`);
      expect(link).toBeTruthy();
      expect(link).toHaveAttribute('data-testid', 'next-intl-link');
    });
  });
});
