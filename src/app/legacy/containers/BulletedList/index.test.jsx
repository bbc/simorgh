import { screen } from '@testing-library/react';

import * as clickTracking from '#hooks/useClickTrackerHandler';
import * as viewTracking from '#hooks/useViewTracker';
import { suppressPropWarnings } from '#psammead/psammead-test-helpers/src';
import { render } from '../../../components/react-testing-library-with-providers';
import { listItemD, listItemE, orderedList } from './fixtures';
import BulletedListContainer from './index';

jest.mock('#hooks/useViewTracker', () => ({
  __esModule: true,
  ...jest.requireActual('#hooks/useViewTracker'),
}));

jest.mock('#hooks/useClickTrackerHandler', () => ({
  __esModule: true,
  ...jest.requireActual('#hooks/useClickTrackerHandler'),
}));

describe('BulletedListContainer', () => {
  suppressPropWarnings(['blocks', 'supplied']);

  it('should render ltr correctly', () => {
    render(
      <BulletedListContainer
        blocks={orderedList.model.blocks}
        blockGroupIndex={1}
      />,
      {
        service: 'news',
      },
    );
    expect(screen.getByText('It is unordered')).toBeInTheDocument();
  });

  it('should render rtl correctly', () => {
    render(
      <BulletedListContainer
        blocks={orderedList.model.blocks}
        blockGroupIndex={2}
      />,
      {
        service: 'arabic',
      },
    );
    expect(screen.getByText('It is unordered')).toBeInTheDocument();
  });

  describe('getEventTrackingData', () => {
    afterEach(() => {
      jest.clearAllMocks();
    });

    it('should call the view tracking hook with the correct params with one list with at least one link', () => {
      const viewTrackerSpy = jest.spyOn(viewTracking, 'default');
      render(
        <BulletedListContainer
          blocks={listItemD.model.blocks}
          blockGroupIndex={1}
        />,
      );

      expect(viewTrackerSpy).toHaveBeenCalledWith({
        componentName: 'bullet1',
        format: 'CHD=bullet',
      });
    });

    it('should call the view tracking hook with the correct params with multiple lists with at least one link', () => {
      const viewTrackerSpy = jest.spyOn(viewTracking, 'default');
      render(
        <BulletedListContainer
          blocks={listItemD.model.blocks}
          blockGroupIndex={1}
        />,
      );
      render(
        <BulletedListContainer
          blocks={listItemE.model.blocks}
          blockGroupIndex={2}
        />,
      );

      expect(viewTrackerSpy).toHaveBeenCalledTimes(4);
      expect(viewTrackerSpy).toHaveBeenCalledWith({
        componentName: 'bullet1',
        format: 'CHD=bullet',
      });
      expect(viewTrackerSpy).toHaveBeenLastCalledWith({
        componentName: 'bullet2',
        format: 'CHD=bullet',
      });
    });

    it('should call the click tracking hook with the correct params', () => {
      const clickTrackerSpy = jest.spyOn(clickTracking, 'default');
      render(
        <BulletedListContainer
          blocks={listItemD.model.blocks}
          blockGroupIndex={1}
        />,
      );

      expect(clickTrackerSpy).toHaveBeenCalledWith({
        componentName: 'bullet1',
        format: 'CHD=bullet',
      });
    });
  });
});
