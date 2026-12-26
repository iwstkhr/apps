import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { beforeEach, describe, expect, it } from 'vitest';
import { EventUnavailable } from './event-unavailable';

function setup(state: { loading?: boolean; notFound?: boolean; error?: string }) {
  render(
    <MemoryRouter>
      <EventUnavailable
        loading={state.loading ?? false}
        notFound={state.notFound ?? false}
        error={state.error ?? null}
        notFoundMessage="URL を確認してください"
      />
    </MemoryRouter>,
  );
}

describe('EventUnavailable', () => {
  beforeEach(() => localStorage.setItem('tsudou:language', 'ja'));

  it('読み込み中を表示する', () => {
    setup({ loading: true });
    expect(screen.getByText('読み込み中...')).toBeInTheDocument();
  });

  it('見つからないときは画面ごとの案内とトップへのリンクを出す', () => {
    setup({ notFound: true });
    expect(screen.getByRole('heading', { name: 'イベントが見つかりません' })).toBeInTheDocument();
    expect(screen.getByText('URL を確認してください')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'トップへ戻る' })).toHaveAttribute('href', '/');
  });

  it.each([
    ['通信に失敗しました', '通信に失敗しました'],
    [undefined, '不明なエラーが発生しました'],
  ])('読み込みの失敗を表示する (%s)', (error, message) => {
    setup({ error });
    expect(screen.getByRole('alert')).toHaveTextContent('読み込みに失敗しました');
    expect(screen.getByRole('alert')).toHaveTextContent(message);
  });
});
