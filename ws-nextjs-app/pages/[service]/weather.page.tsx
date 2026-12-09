import { GetServerSideProps } from 'next';
import services from '#app/lib/config/services';

export const getServerSideProps: GetServerSideProps = async ({ params }) => {
  const service = services.find(name => name === params?.service);
  if (!service) return { notFound: true };
  return {
    redirect: {
      destination: `/${service}/weather/forecast/`,
      permanent: false,
    },
  };
};

export default function WeatherRedirect() {
  return null;
}
