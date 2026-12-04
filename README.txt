TENDO REDESIGN — FRONT-END DEMO

Pages
- index.html: home and featured prepaid cards
- browse.html: searchable/filterable card catalogue
- cards.html: purchased cards, balances, masked card numbers and details modal
- cart.html: cart quantities, order summary and checkout
- activity.html: demo POS payment requests and transaction history
- profile.html: profile photo, logout and demo account deletion

Recent card-shopping improvements
- Card names now describe spending purposes (Everyday Shopping, Fashion & Lifestyle, Food & Dining, Travel & Getaways, Bills & Subscriptions, Big-Ticket Shopping).
- Product information buttons open a detail modal before purchase.
- Adding to cart has a short spinner/check animation and a subtle synthesized confirmation sound (browser audio permission/settings may affect playback).
- Quantity buttons have larger hit areas and loading feedback.
- Desktop order summary stays sticky while the cart list scrolls.
- Checkout displays Visa and Mastercard brand marks; these are visual indicators only and do not process payments.
- Card details on the Cards page open in a centered modal.
- Currency formatting uses a Noto Sans glyph fallback and a space after the naira sign for improved legibility.

IMPORTANT
This is a static front-end prototype. Cart, purchased cards, balances and activity are stored in browser localStorage. Checkout does not charge a real payment method, issue a real prepaid card, or move money. POS requests are simulated. The Visa/Mastercard marks are illustrative only. A production service needs a secure backend, real payment integration, authentication, card issuing/ledger infrastructure, webhooks, fraud controls and appropriate regulatory approvals/partners.
