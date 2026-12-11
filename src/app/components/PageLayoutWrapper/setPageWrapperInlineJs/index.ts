/* eslint-disable no-var */
/* eslint-disable vars-on-top */
/* eslint-disable func-names */
/* eslint-disable prefer-destructuring */
/* eslint-disable prefer-template */
import { FontInfo } from '../../ThemeProvider/fontFaces';

export type PageWrapperInlineJsTopic = {
  topicName: string;
  topicId: string;
};

type WrappedYearStats = {
  byMonth: Record<number, number>;
  pageTypeCounts: Record<string, number>;
  serviceCounts: Record<string, number>;
  topicCounts: Record<string, number>;
  duration: number;
  wordCount: number | null;
};

export type PageWrapperInlineJsParams = {
  serviceFonts: FontInfo[];
  wrappedTopics?: PageWrapperInlineJsTopic[];
  service: string;
  wordCount?: number;
  reportingPageType?: string;
};

const setPageWrapperInlineJs = function (params: PageWrapperInlineJsParams) {
  var serviceFonts = params.serviceFonts;
  var wrappedTopics = params.wrappedTopics;
  var service = params.service;
  var wordCount = params.wordCount;
  var reportingPageType = String(params.reportingPageType);

  if (
    'FileReader' in window &&
    'Promise' in window &&
    'fetch' in window &&
    'localStorage' in window
  ) {
    var getFont = function getFontRequest(location: string) {
      return new Promise(function fontPromise(resolve, reject) {
        fetch(location)
          .then(function getBlob(res) {
            return res.blob();
          })
          .then(function readBlob(blob) {
            if (blob && blob.constructor.name === 'Blob') {
              var reader = new FileReader();
              reader.addEventListener('load', function onLoad() {
                resolve(reader.result);
              });
              reader.readAsDataURL(blob);
            }
          })
          .catch(reject);
      });
    };

    var createStyleAndAttach = function attachFontStyle(
      styleInnerText: string,
    ) {
      var head = document.head || document.getElementsByTagName('head')[0];
      var fontStylePlaceholder = document.createElement('style');
      fontStylePlaceholder.innerHTML = styleInnerText;
      head.appendChild(fontStylePlaceholder);
    };

    var retrieveAndStoreFont = function retrieveAndStoreFontImpl(
      font: FontInfo,
      storageKey: string,
      shouldAttachStyle: boolean,
    ) {
      window.addEventListener('load', function onWindowLoad() {
        getFont(font.downloadSrc).then(function onFontRetrieved(fontContents) {
          var forStorage = {
            base64Contents: fontContents,
            fontFamily: font.fontFamily,
            fontWeight: font.fontWeight,
            fontVersion: font.version,
          };
          localStorage.setItem(storageKey, JSON.stringify(forStorage));

          if (shouldAttachStyle) {
            var styleInnerText =
              '@font-face{font-family: "' +
              font.fontFamily +
              '"; font-weight: ' +
              font.fontWeight +
              ';src:url("' +
              fontContents +
              '") format("woff2");font-display: swap;}';
            createStyleAndAttach(styleInnerText);
          }
        });
      });
    };

    serviceFonts.forEach(function setFont(font) {
      var storageKey = 'font-' + font.name;
      var fontContents = localStorage.getItem(storageKey);

      if (!fontContents) {
        retrieveAndStoreFont(font, storageKey, true);
      } else {
        var parsedFontContents = JSON.parse(fontContents);
        var styleInnerText =
          '@font-face{font-family: "' +
          parsedFontContents.fontFamily +
          '"; font-weight: ' +
          parsedFontContents.fontWeight +
          '; src:url("' +
          parsedFontContents.base64Contents +
          '") format("woff2");font-display: swap;}';
        createStyleAndAttach(styleInnerText);

        if (parsedFontContents.fontVersion !== font.version) {
          retrieveAndStoreFont(font, storageKey, false);
        }
      }
    });
  }

  if ('localStorage' in window) {
    var wrappedPageTimeStart: Date | null = new Date();
    var wrappedYear = wrappedPageTimeStart.getFullYear();
    var wrappedMonth = wrappedPageTimeStart.getMonth() + 1;
    var wrappedStorageKey = 'ws_bbc_wrapped';
    var hasSavedVisit = false;
    var topicsStorageKey = 'ws_bbc_topics';
    var topicsContents = JSON.parse(
      localStorage.getItem(topicsStorageKey) || '{}',
    );
    // UAS POC — Option 1 (article reads): separate queue consumed by the
    // UAS batch-reads sync; cleared independently of ws_bbc_topics once a
    // service's topics have been synced.
    var topicRecommndsStorageKey = 'topic_recommnds';
    var topicRecommndsContents = JSON.parse(
      localStorage.getItem(topicRecommndsStorageKey) || '{}',
    );

    // eslint-disable-next-line no-inner-declarations
    function saveWrapped(duration: number) {
      var storedWrappedContents: Record<number, WrappedYearStats> = JSON.parse(
        localStorage.getItem(wrappedStorageKey) || '{}',
      );
      var yearStats: WrappedYearStats = storedWrappedContents[wrappedYear] || {
        byMonth: {},
        pageTypeCounts: {},
        serviceCounts: {},
        topicCounts: {},
        duration: 0,
        wordCount: null,
      };

      if (!hasSavedVisit) {
        yearStats.byMonth[wrappedMonth] =
          (yearStats.byMonth[wrappedMonth] || 0) + 1;
        yearStats.serviceCounts[service] =
          (yearStats.serviceCounts[service] || 0) + 1;
        yearStats.pageTypeCounts[reportingPageType] =
          (yearStats.pageTypeCounts[reportingPageType] || 0) + 1;
        if (wrappedTopics) {
          wrappedTopics.forEach(function addTopicCount(topic) {
            var topicName = topic.topicName;
            yearStats.topicCounts[topicName] =
              (yearStats.topicCounts[topicName] || 0) + 1;
          });
        }
        if (typeof wordCount === 'number') {
          yearStats.wordCount = (yearStats.wordCount || 0) + wordCount;
        }
      }

      yearStats.duration = (yearStats.duration || 0) + duration;
      storedWrappedContents[wrappedYear] = yearStats;
      localStorage.setItem(
        wrappedStorageKey,
        JSON.stringify(storedWrappedContents),
      );
      hasSavedVisit = true;
    }

    if (wrappedTopics) {
      wrappedTopics.forEach(function setTopicCount(topic) {
        var topicName = topic.topicName;
        var topicId = topic.topicId;

        if (!topicsContents[service]) {
          topicsContents[service] = {};
        }

        if (topicsContents[service][topicName]) {
          topicsContents[service][topicName].count += 1;
        } else {
          topicsContents[service][topicName] = {
            count: 1,
            id: topicId,
            path: '/' + service + '/topics/' + topicId,
          };
        }

        // UAS POC — Option 1 (article reads): mirrors the ws_bbc_topics
        // logic above into the separate topic_recommnds queue.
        if (!topicRecommndsContents[service]) {
          topicRecommndsContents[service] = {};
        }

        if (topicRecommndsContents[service][topicName]) {
          topicRecommndsContents[service][topicName].count += 1;
        } else {
          topicRecommndsContents[service][topicName] = {
            count: 1,
            id: topicId,
            path: '/' + service + '/topics/' + topicId,
          };
        }
      });
    }

    document.onvisibilitychange = function onVisibilityChange() {
      if (document.visibilityState === 'hidden') {
        if (wrappedPageTimeStart) {
          saveWrapped(Date.now() - wrappedPageTimeStart.getTime());
          wrappedPageTimeStart = null;
        }
      } else {
        wrappedPageTimeStart = new Date();
      }
    };

    localStorage.setItem(topicsStorageKey, JSON.stringify(topicsContents));
    localStorage.setItem(
      topicRecommndsStorageKey,
      JSON.stringify(topicRecommndsContents),
    );
  }
};

export default setPageWrapperInlineJs;
