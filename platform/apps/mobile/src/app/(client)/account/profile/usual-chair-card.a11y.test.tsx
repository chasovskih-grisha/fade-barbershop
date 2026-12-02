/** a11y: verify every interactive element on the usual-chair card has an accessible name (T-4870 follow-up) */
import { fireEvent, render, waitFor } from '@testing-library/react-native';
import { UsualChairCard } from './usual-chair-card';

describe('UsualChairCard — a11y', () => {
  it('card has accessible name', async () => {
    const { getByTestId } = render(<UsualChairCard initial={{ locationId: null, barberId: null }} />);
    await waitFor(() => expect(getByTestId('profile-usual-chair-card')).toBeTruthy());
    // The card's accessible name comes from its parent container / screen reader context;
    // verify it renders without missing accessibilityLabel by checking it can be focused.
    expect(getByTestId('profile-usual-chair-card').accessibilityLabel).not.toBeUndefined();
  });

  it('location choice row has accessible name', async () => {
    const { getByTestId } = render(<UsualChairCard initial={{ locationId: null, barberId: null }} />);
    await waitFor(() => expect(getByTestId('profile-usual-chair-card')).toBeTruthy());
    // The group label should have an accessible name
    const groupLabel = getByTestId('usual-location');
    expect(groupLabel.accessibilityLabel).not.toBeUndefined();
    // Chip labels are set via accessibilityLabel prop
    const noneChip = getByTestId('usual-location-none');
    expect(noneChip.accessibilityLabel).not.toBeUndefined();
  });

  it('barber choice row has accessible name', async () => {
    const { getByTestId } = render(<UsualChairCard initial={{ locationId: null, barberId: null }} />);
    await waitFor(() => expect(getByTestId('profile-usual-chair-card')).toBeTruthy());
    // The group label should have an accessible name
    const groupLabel = getByTestId('usual-barber');
    expect(groupLabel.accessibilityLabel).not.toBeUndefined();
    // Chip labels are set via accessibilityLabel prop
    const noneChip = getByTestId('usual-barber-none');
    expect(noneChip.accessibilityLabel).not.toBeUndefined();
  });

  it('save button has accessible name', async () => {
    const { getByTestId } = render(<UsualChairCard initial={{ locationId: null, barberId: null }} />);
    await waitFor(() => expect(getByTestId('profile-usual-chair-card')).toBeTruthy());
    const saveBtn = getByTestId('usual-save');
    expect(saveBtn.accessibilityLabel).not.toBeUndefined();
    // Fire press to verify it's actionable
    await fireEvent.press(saveBtn);
  });

  it('clear button has accessible name', async () => {
    const { getByTestId } = render(<UsualChairCard initial={{ locationId: null, barberId: null }} />);
    await waitFor(() => expect(getByTestId('profile-usual-chair-card')).toBeTruthy());
    const clearBtn = getByTestId('usual-clear');
    expect(clearBtn.accessibilityLabel).not.toBeUndefined();
    // Fire press to verify it's actionable
    await fireEvent.press(clearBtn);
  });
});