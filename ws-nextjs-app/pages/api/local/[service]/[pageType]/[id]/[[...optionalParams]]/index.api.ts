/* eslint-disable import/prefer-default-export */
import fs from 'node:fs/promises';
import path from 'path';
import { PageTypes, Services } from '#app/models/types/global';
import isLocal from '#app/lib/utilities/isLocal';
import { NextApiRequest, NextApiResponse } from 'next';

const DATA_DIRECTORY = path.join(process.cwd(), '..', 'data');

type RequestPathParts = {
  service: Services;
  pageType: PageTypes;
  id: string;
  optionalParams?: string[];
};

const constructDataFilePath = ({
  service,
  pageType,
  id,
  optionalParams,
}: RequestPathParts) => {
  return optionalParams && optionalParams.length > 0
    ? path.join(
        DATA_DIRECTORY,
        service,
        pageType as string,
        id,
        `${optionalParams.join('/')}.json`,
      )
    : path.join(DATA_DIRECTORY, service, pageType as string, `${id}.json`);
};

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  if (!isLocal()) {
    return res.status(404).send({ error: 'Data not found' });
  }

  try {
    const dataFilePath = constructDataFilePath(req.query as RequestPathParts);

    if (!dataFilePath.startsWith(`${DATA_DIRECTORY}${path.sep}`)) {
      return res.status(404).send({ error: 'Data not found' });
    }

    const pageData = await fs.readFile(dataFilePath, {
      encoding: 'utf8',
    });

    return res.status(200).send(pageData);
  } catch (error) {
    return res.status(404).send({ error: `Data not found. ${error}` });
  }
}
