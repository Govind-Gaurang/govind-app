import Script from 'next/script';
import CaptainSetup from './CaptainSetup';

export const metadata = {
  title: 'Govind Captain',
  description: 'Drive and earn with Govind — 0% Commission Pass'
};

const SCHEME = 'https:' + '//';
const RZP_SCRIPT = SCHEME + 'checkout.' + 'razorpay.com' + '/v1/checkout.js';

export default function Page() {
  return (
    <>
      <Script src={RZP_SCRIPT} strategy="lazyOnload" />
      <CaptainSetup />
    </>
  );
}
