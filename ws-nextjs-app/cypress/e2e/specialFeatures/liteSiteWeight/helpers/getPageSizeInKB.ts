const shellEscape = (value: string) => `'${value.replace(/'/g, "'\\''")}'`;

export default (
  url: string,
  isCompressed: string | undefined,
  headers: Record<string, string> = {},
) => {
  const headerArgs = Object.entries(headers)
    .map(([name, value]) => `-H ${shellEscape(`${name}: ${value}`)}`)
    .join(' ');
  const compressionHeader = isCompressed
    ? `-H ${shellEscape(`Accept-Encoding: ${isCompressed}`)}`
    : '';
  const getSize = `set -o pipefail; curl --silent --show-error --globoff --location ${headerArgs} ${compressionHeader} ${shellEscape(url)} ${
    isCompressed ? '' : '| gzip -c'
  } | wc -c`;

  return cy
    .exec(getSize)
    .then(({ stderr }) => {
      if (stderr) {
        throw new Error(stderr);
      }
    })
    .then(({ stdout: size }) => {
      return Number.isNaN(size) ? 0 : parseFloat(size) / 1024;
    });
};
