import { use } from 'react';

import { Helmet } from 'react-helmet';

import { ServiceContext } from '#contexts/ServiceContext';

const Manifest = () => {
  const { manifestPath } = use(ServiceContext);

  if (!manifestPath) {
    return null;
  }

  return (
    <Helmet>
      <link rel="manifest" href={`${manifestPath}`} />
    </Helmet>
  );
};

export default Manifest;
