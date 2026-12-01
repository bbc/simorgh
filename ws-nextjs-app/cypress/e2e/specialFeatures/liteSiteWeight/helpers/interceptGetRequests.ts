export default allRequests => {
  cy.intercept('GET', '**', request => {
    request.continue(response => {
      const contentLength = response.headers['content-length'];
      const isCompressed = response.headers['content-encoding'];
      const contentType = response.headers['content-type'];

      allRequests.push({
        url: response.url,
        isCompressed,
        contentType,
        ...(contentLength && {
          contentLength: parseFloat(contentLength) / 1024,
        }),
      });
    });
  });
};
