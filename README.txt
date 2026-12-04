TENDO FRONT-END UPDATE
======================

Pages
- index.html: Home store and wallet balance
- browse.html: Search and filter the store
- cards.html: Cards successfully purchased from the store
- activity.html: POS payment requests, confirmation/decline and transaction history
- profile.html: Profile photo editing, logout and delete-account controls
- cart.html: Shopping cart and checkout

Shared assets
- styles.css: Shared responsive design
- app.js: Navigation, cart, demo checkout, cards, wallet and activity behavior
- products.js: Store product catalogue

DEMO BEHAVIOR
- Add products to cart, then use Continue to checkout to create purchased cards.
- Each purchased card has a generated demo card number, expiry date, balance and deduction log.
- Wallet balance is calculated as the sum of the remaining balances on all purchased cards.
- Activity includes a POS request simulator. Submit a test request, then confirm or decline it. Confirming deducts the amount from the selected card and updates the wallet balance and card deduction log.
- Profile photo updates are saved in this browser. Delete account clears the demo profile, cart, cards and activity from localStorage.
- Cart and account demo data persist in the browser using localStorage.

IMPORTANT PRODUCTION INTEGRATION
This is a static front-end prototype. Generated card numbers, POS requests, checkout, login/logout and account deletion are simulated locally and are NOT real financial operations. Before production, connect secure backend APIs for authentication, card issuance, payments, POS request delivery, transaction records, balances and account deletion. Never use client-side generated card numbers or localStorage as the source of truth for real money.
