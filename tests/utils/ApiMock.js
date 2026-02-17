const nock = require('nock');

const mockApiGet = (api, url, response) => nock(api)
  .get(url)
  .reply(response.status, response.body);

const mockApiPost = (api, url, response, query) => {
  let mock = nock(api)
    .post(url);

  if (query) mock = mock.query(query);

  return mock.reply(response.status, response.body);
};

const mockApiPut = (api, url, response) => nock(api)
  .put(url)
  .reply(response.status, response.body);

const mockApiDelete = (api, url, response) => nock(api)
  .delete(url)
  .reply(response.status, response.body);

const mockApiClear = () => (
  nock.cleanAll()
);

const mockApiGetFile = (api, url, response) => nock(api)
  .get(url)
  .replyWithFile(response.status, response.filePath, {
    'Content-Type': 'application/js',
  });

module.exports = {
  mockApiGet,
  mockApiPost,
  mockApiClear,
  mockApiPut,
  mockApiGetFile,
  mockApiDelete,
};
