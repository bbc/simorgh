import { PropsWithChildren, ReactElement, useMemo } from 'react';
import { render } from '#app/components/react-testing-library-with-providers';
import { CommentsContextValue, CommentsProvider } from './context';
import useRequestRunner from './hooks/useRequestRunner';
import createMockCommentsService from './services/mock';
import { FORUM_SETTINGS, READY_PARTICIPATION } from './testFixtures';
import translations from './translations';
import { ForumSettings } from './types';

type RenderOptions = Parameters<typeof render>[1];

type CommentsTestProviderProps = PropsWithChildren<
  Pick<CommentsContextValue, 'service' | 'forum' | 'participation' | 'announce'>
>;

const CommentsTestProvider = ({
  children,
  service,
  forum,
  participation,
  announce,
}: CommentsTestProviderProps) => {
  const { request, run } = useRequestRunner();

  const value = useMemo<CommentsContextValue>(
    () => ({
      service,
      translations,
      forum,
      timezone: 'UTC',
      participation,
      request,
      run,
      announce,
    }),
    [service, forum, participation, request, run, announce],
  );

  return <CommentsProvider value={value}>{children}</CommentsProvider>;
};

export type RenderWithCommentsOptions = Partial<
  Pick<CommentsContextValue, 'service' | 'participation' | 'announce'>
> & {
  forum?: Partial<ForumSettings>;
  renderOptions?: RenderOptions;
};

const renderWithComments = (
  ui: ReactElement,
  {
    service = createMockCommentsService(),
    forum,
    participation = READY_PARTICIPATION,
    announce = () => undefined,
    renderOptions,
  }: RenderWithCommentsOptions = {},
) =>
  render(
    <CommentsTestProvider
      service={service}
      forum={{ ...FORUM_SETTINGS, ...forum }}
      participation={participation}
      announce={announce}
    >
      {ui}
    </CommentsTestProvider>,
    { service: 'mundo', ...renderOptions },
  );

export default renderWithComments;
