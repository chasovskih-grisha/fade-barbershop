import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { AccountProfileCard } from './AccountProfileCard';

jest.mock(
  '@fade/ui',
  () => {
    const React = jest.requireActual<typeof import('react')>('react');
    const box = (tag: string) => {
      const Box = (props: Record<string, unknown>) =>
        React.createElement(tag, props, props.children as React.ReactNode);
      return Box;
    };
    const Field = (props: Record<string, unknown>) =>
      React.createElement('div', null, props.children as React.ReactNode);
    return { Card: box('div'), Button: box('button'), Field };
  },
  { virtual: true }
);

const PROMPT = 'Як до вас звертатись?';

function card(showNamePrompt: boolean) {
  return (
    <AccountProfileCard
      name=""
      phone="+380991234567"
      visitCount={null}
      device={{ channel: null, others: null }}
      saving={false}
      canSave={false}
      showNamePrompt={showNamePrompt}
      onNameChange={jest.fn()}
      onSave={jest.fn()}
      onChangePhone={jest.fn()}
    />
  );
}

describe('name prompt on the website profile (T-4726)', () => {
  it('asks for a name when the stored name is empty', () => {
    render(card(true));
    expect(screen.getByText(PROMPT)).toBeInTheDocument();
  });

  it('hides the prompt once a name is stored', () => {
    render(card(false));
    expect(screen.queryByText(PROMPT)).not.toBeInTheDocument();
  });
});
