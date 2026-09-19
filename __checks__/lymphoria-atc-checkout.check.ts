import { BrowserCheck } from 'checkly/constructs'

new BrowserCheck('lymphoria-atc-checkout', {
  name: 'Lymphoria – Mobile Add To Cart & Checkout',
  frequency: 2,
  locations: ['us-east-1', 'eu-west-1'],
  code: { entrypoint: './lymphoria-atc-checkout.spec.ts' },
})
