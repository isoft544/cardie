TENDO — FRONT-END DEMO

Pages
- index.html       Home and featured prepaid cards
- browse.html      Searchable / filterable card catalogue
- cards.html       Purchased cards, balances, masked numbers
- cart.html        Cart quantities, summary, checkout
- activity.html    Transaction history
- profile.html     Profile photo, logout, demo account deletion
- login.html       Sign in (demo auth)
- signup.html      Create account (demo auth)

Assets
- assets/logo.svg      Brand mark (bent card + accents)
- assets/favicon.svg   Favicon

Scripts
- products.js   Product catalogue data
- app.js        App logic (cart, cards, activity, session)

Design notes
- Cart badge uses black background with white text
- Owned cards use a dark film overlay so text stays readable
- Home and Search share the same product card layout
- Logo is SVG for crisp scaling at any size

Auth (demo only)
- login.html / signup.html store a session object in localStorage
- "Continue with demo account" skips forms
- Logout clears the session and returns to login
- No real passwords, tokens, or network calls

IMPORTANT
This is a static front-end prototype. Cart, purchased cards, balances and
activity are stored in browser localStorage. Checkout does not charge a real
payment method or issue a real prepaid card. Connect a secure backend, payment
provider, authentication, and card issuing before production.
