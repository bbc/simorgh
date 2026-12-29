import { readFileSync } from 'fs';
import { join } from 'path';
import BASE64_PLACEHOLDER_IMAGE from './base64Placeholder';

describe('base64Placeholder', () => {
  it('keeps the Sass placeholder image in sync with the TypeScript constant', () => {
    const stylesheet = readFileSync(
      join(__dirname, 'base64Placeholder.scss'),
      'utf8',
    );

    expect(stylesheet).toContain(`url('${BASE64_PLACEHOLDER_IMAGE}')`);
  });
});
