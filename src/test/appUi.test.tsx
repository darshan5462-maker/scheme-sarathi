import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import App from '@/App';

describe('SchemeSarathi UI & Multilingual Switching', () => {
  it('renders landing headline, CTAs, and switches between English and Kannada', async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(
      screen.getByRole('heading', { name: /Find Government Schemes That Match Your Needs\./i })
    ).toBeInTheDocument();

    expect(screen.getAllByRole('link', { name: /Find Eligible Schemes/i }).length).toBeGreaterThan(0);
    expect(screen.getAllByRole('link', { name: /Explore All Schemes/i }).length).toBeGreaterThan(0);
    expect(screen.getByText(/Official Government Portals & Document Services/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /For Farmers/i })).toBeInTheDocument();

    // Switch language to Kannada
    const knBtn = screen.getByRole('button', { name: 'ಕನ್ನಡ' });
    await user.click(knBtn);

    expect(
      screen.getByRole('heading', { name: /ನಿಮ್ಮ ಅಗತ್ಯಗಳಿಗೆ ತಕ್ಕ ಸರ್ಕಾರಿ ಯೋಜನೆಗಳನ್ನು ಹುಡುಕಿ\./i })
    ).toBeInTheDocument();

    // Switch back to English for clean state
    const enBtn = screen.getByRole('button', { name: 'EN' });
    await user.click(enBtn);
  });
});
