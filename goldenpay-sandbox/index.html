
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#101114">
<title>GoldenPay — Sandbox</title>

<script src="https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.js"></script>

<style>
*{box-sizing:border-box}

:root{
  --bg:#101114;
  --panel:#1b1d22;
  --gold:#e9c77d;
  --muted:#a1a3ac;
  --green:#38d98a;
  --border:#303238;
  --red:#ff8181;
}

body{
  margin:0;
  background:var(--bg);
  color:white;
  font-family:system-ui,-apple-system,sans-serif;
}

.app{
  max-width:520px;
  margin:auto;
  padding:24px 20px 110px;
  min-height:100dvh;
}

header{
  display:flex;
  align-items:center;
  justify-content:space-between;
  margin-bottom:28px;
}

.logo{
  font-size:29px;
  font-weight:800;
  letter-spacing:-1.4px;
}

.gold{color:var(--gold)}
.green{color:var(--green)}
.hidden{display:none!important}
.center{text-align:center}

.muted{
  color:var(--muted);
  font-size:13px;
  line-height:1.6;
}

h1{
  font-size:30px;
  letter-spacing:-1px;
}

h2{font-size:19px}

.panel{
  background:var(--panel);
  border:1px solid var(--border);
  border-radius:23px;
  padding:20px;
  margin:15px 0;
}

.hero{
  background:linear-gradient(135deg,#382f20,#1b1d22 75%);
  border-color:#645333;
}

button,input,select{
  font:inherit;
}

button{
  width:100%;
  padding:14px;
  border:0;
  border-radius:14px;
  font-weight:650;
  cursor:pointer;
  margin-top:10px;
  transition:transform .15s,opacity .15s;
}

button:active{transform:scale(.97)}
button:disabled{opacity:.45;cursor:not-allowed}

.primary{
  background:var(--gold);
  color:#211b10;
}

.secondary{
  background:#303238;
  color:white;
}

.danger{
  background:#40252a;
  color:var(--red);
}

input,select{
  width:100%;
  padding:15px;
  margin:9px 0;
  background:#111216;
  color:white;
  border:1px solid var(--border);
  border-radius:13px;
  outline:none;
}

input:focus,select:focus{
  border-color:var(--gold);
}

label{
  color:var(--muted);
  font-size:13px;
}

.row{
  display:flex;
  gap:10px;
  align-items:center;
}

.row>*{
  flex:1;
  min-width:0;
}

.grid{
  display:grid;
  grid-template-columns:repeat(2,1fr);
  gap:12px;
}

.balance{
  font-size:44px;
  font-weight:750;
  letter-spacing:-2px;
  margin:16px 0;
  overflow-wrap:anywhere;
}

.action{
  background:var(--panel);
  color:white;
  border:1px solid var(--border);
  padding:20px 10px;
  margin:0;
  min-height:95px;
}

.action span{
  display:block;
  font-size:27px;
  color:var(--gold);
  margin-bottom:8px;
}

nav{
  position:fixed;
  bottom:0;
  left:50%;
  transform:translateX(-50%);
  width:min(520px,100%);
  display:flex;
  background:#191a1ef5;
  backdrop-filter:blur(20px);
  border-top:1px solid var(--border);
  padding:8px 4px max(12px,env(safe-area-inset-bottom));
  z-index:10;
}

nav button{
  background:transparent;
  color:var(--muted);
  font-size:10px;
  padding:7px 0;
  margin:0;
}

nav button.active{color:var(--gold)}

nav span{
  display:block;
  font-size:23px;
  margin-bottom:4px;
}

.badge{
  display:inline-block;
  font-size:10px;
  color:var(--gold);
  border:1px solid #675333;
  border-radius:30px;
  padding:6px 10px;
  letter-spacing:1px;
}

.warning{
  background:#28241a;
  border:1px solid #55482b;
  border-radius:13px;
  padding:13px;
  font-size:12px;
  color:var(--gold);
  line-height:1.6;
  margin:12px 0;
}

.card{
  padding:23px;
  border-radius:21px;
  aspect-ratio:1.65;
  display:flex;
  flex-direction:column;
  justify-content:space-between;
  box-shadow:0 12px 30px #0004;
}

.visa{
  background:linear-gradient(130deg,#304e86,#111d3b);
}

.mastercard{
  background:linear-gradient(130deg,#45454b,#171719);
}

.inactive{opacity:.5}

.card-top,.card-bottom{
  display:flex;
  align-items:center;
  justify-content:space-between;
}

.card-number{
  font-family:monospace;
  font-size:clamp(14px,4.5vw,21px);
}

.card-bottom{font-size:12px}

.network{
  font-size:23px;
  font-weight:800;
  font-style:italic;
}

.mc{display:flex}

.mc i{
  width:32px;
  height:32px;
  border-radius:50%;
}

.mc i:first-child{background:#e73737}
.mc i:last-child{
  background:#ffa52a;
  margin-left:-12px;
  opacity:.9;
}

.transaction{
  display:flex;
  justify-content:space-between;
  align-items:center;
  gap:12px;
  padding:15px 0;
  border-bottom:1px solid var(--border);
  cursor:pointer;
}

.transaction:last-child{border:0}

.transaction-icon{
  width:40px;
  height:40px;
  flex-shrink:0;
  border-radius:13px;
  background:#303238;
  display:grid;
  place-items:center;
  font-size:20px;
}

.transaction-info{
  flex:1;
  min-width:0;
  overflow-wrap:anywhere;
}

.qr{
  display:block;
  width:min(270px,100%);
  border:10px solid white;
  border-radius:18px;
  margin:22px auto;
}

.nfc-orb{
  width:140px;
  height:140px;
  margin:35px auto;
  border:2px solid var(--gold);
  border-radius:50%;
  display:grid;
  place-items:center;
  color:var(--gold);
  background:#e9c77d08;
}

.scanning{
  animation:pulse 1.5s infinite;
}

@keyframes pulse{
  0%{box-shadow:0 0 0 0 #e9c77d55}
  100%{box-shadow:0 0 0 35px #e9c77d00}
}

.status-box{
  background:#141519;
  border:1px solid var(--border);
  border-radius:15px;
  padding:15px;
  margin-top:18px;
}

.status-ready{
  background:#153025;
  border-color:#287653;
}

.divider{
  height:1px;
  background:var(--border);
  margin:20px 0;
}

.toast{
  position:fixed;
  top:18px;
  left:50%;
  transform:translateX(-50%);
  background:#35373e;
  border-radius:14px;
  padding:15px 20px;
  max-width:90%;
  width:max-content;
  z-index:500;
  box-shadow:0 10px 30px #0005;
}

.overlay{
  position:fixed;
  inset:0;
  z-index:100;
  background:#101114;
  overflow-y:auto;
  padding:24px;
}

.overlay-content{
  max-width:460px;
  margin:auto;
}

.camera-frame{
  position:relative;
  width:100%;
  aspect-ratio:1;
  overflow:hidden;
  border-radius:24px;
  background:black;
  margin:20px 0;
}

.camera-frame video{
  width:100%;
  height:100%;
  object-fit:cover;
}

.scan-guide{
  position:absolute;
  inset:18%;
  border:3px solid var(--gold);
  border-radius:22px;
  box-shadow:0 0 0 100px #0006;
  pointer-events:none;
}

.scan-line{
  position:absolute;
  left:20%;
  right:20%;
  height:2px;
  background:var(--gold);
  box-shadow:0 0 15px var(--gold);
  animation:scanline 2s infinite alternate;
}

@keyframes scanline{
  from{top:22%}
  to{top:78%}
}

.stat{
  padding:16px;
  background:#15161a;
  border:1px solid var(--border);
  border-radius:16px;
}

.stat strong{
  display:block;
  font-size:22px;
  margin-top:10px;
  overflow-wrap:anywhere;
}

.chart-row{margin:18px 0}

.chart-track{
  height:8px;
  background:#303238;
  border-radius:20px;
  overflow:hidden;
  margin:6px 0;
}

.chart-bar{
  height:100%;
  background:var(--gold);
  border-radius:20px;
}

.chart-bar.received{background:var(--green)}

.receipt-line{
  display:flex;
  justify-content:space-between;
  gap:15px;
  padding:13px 0;
  border-bottom:1px solid var(--border);
  overflow-wrap:anywhere;
}

.receipt-line span:last-child{text-align:right}

.success-overlay{
  position:fixed;
  inset:0;
  z-index:300;
  display:grid;
  place-items:center;
  padding:25px;
  background:#08783f;
  color:white;
  animation:successIn .3s ease-out;
}

@keyframes successIn{
  from{opacity:0}
  to{opacity:1}
}

.approval{
  width:100%;
  max-width:380px;
  text-align:center;
}

.success-check{
  width:145px;
  height:145px;
  border-radius:50%;
  background:#ffffff20;
  border:3px solid white;
  margin:0 auto 30px;
  display:grid;
  place-items:center;
  animation:pop .5s ease-out;
}

.success-check path{
  stroke-dasharray:100;
  stroke-dashoffset:100;
  animation:draw .6s .15s forwards;
}

@keyframes pop{
  from{transform:scale(.3);opacity:0}
  to{transform:scale(1);opacity:1}
}

@keyframes draw{
  to{stroke-dashoffset:0}
}

.success-overlay .balance{font-size:57px}
.success-overlay .muted{color:#ffffffbb}

.success-button{
  background:white;
  color:#08783f;
  margin-top:35px;
}

@media(prefers-reduced-motion:reduce){
  *{animation-duration:.01ms!important}
}
</style>
</head>

<body>

<div id="toast" class="toast hidden"></div>

<div class="app">

<header>
  <div class="logo">Golden<span class="gold">Pay</span></div>
  <span class="badge">SANDBOX V8</span>
</header>

<!-- REGISTRATION -->

<section id="registration" class="hidden">

  <h1>Your digital demo wallet.</h1>

  <p class="muted">
    Explore fictional QR payments, virtual cards
    and contactless funding.
  </p>

  <form id="registerForm" class="panel">
    <label>Display name</label>
    <input id="name" maxlength="40" required
      placeholder="Enter your name">
    <button class="primary" type="submit">
      Create wallet
    </button>
  </form>

  <div class="warning">
    GoldenPay is a payment simulator.
    All balances and cards are fictional.
    No real money is processed.
  </div>

</section>

<main id="walletApp" class="hidden">

<!-- HOME -->

<section id="home" class="page">

  <p id="greeting" class="muted"></p>

  <h1>My wallet</h1>

  <div class="panel hero">
    <label>Available demo balance</label>
    <div id="balance" class="balance">$0.00</div>
    <p class="muted">DEMO USD</p>

    <button class="primary" onclick="showPage('topup')">
      + Add money
    </button>
  </div>

  <div class="grid">

    <button class="action" onclick="openScanner()">
      <span>▣</span>Scan to pay
    </button>

    <button class="action" onclick="showPage('receive')">
      <span>↓</span>Receive
    </button>

    <button class="action" onclick="showPage('pay')">
      <span>)))</span>Contactless
    </button>

    <button class="action" onclick="openPersonalQR()">
      <span>▦</span>My QR
    </button>

  </div>

  <div class="row">
    <button class="secondary" onclick="showPage('analytics')">
      Analytics
    </button>

    <button class="secondary" onclick="showPage('history')">
      All activity
    </button>
  </div>

  <h2>Recent transactions</h2>

  <div id="transactions" class="panel"></div>

</section>

<!-- VIRTUAL CARDS -->

<section id="cards" class="page hidden">

  <h1>Your cards</h1>

  <p class="muted">
    All virtual demo cards share your wallet balance.
  </p>

  <div id="cardList"></div>

  <div class="panel">
    <h2>Create virtual card</h2>

    <select id="newNetwork">
      <option value="visa">Visa-style demo card</option>
      <option value="mastercard">Mastercard-style demo card</option>
    </select>

    <button id="createCardButton" class="primary"
      onclick="addCard()">
      + Create card
    </button>
  </div>

</section>

<!-- FUNDING METHODS -->

<section id="topup" class="page hidden">

  <h1>Add money</h1>

  <p class="muted">
    Choose a fictional funding method.
  </p>

  <div class="panel">

    <h2>Contactless top-up</h2>

    <p class="muted">
      Add demo funds using a programmed NFC test tag
      or a simulated tap.
    </p>

    <button class="primary"
      onclick="showPage('contactlessTopup')">
      ))) Contactless top-up
    </button>

  </div>

  <div class="panel">

    <h2>Manual demo funding</h2>

    <p class="muted">
      Add funds using fictional test card identifiers.
    </p>

    <button class="secondary"
      onclick="showPage('manualTopup')">
      Enter demo card details
    </button>

  </div>

  <div class="warning">
    Do not use real bank cards or enter real card details.
    Funding is entirely simulated.
  </div>

</section>

<!-- CONTACTLESS TOPUP -->

<section id="contactlessTopup" class="page hidden">

  <h1>Contactless top-up</h1>

  <div id="topupSetup" class="panel">

    <label>Amount to add</label>

    <input id="contactlessAmount"
      type="number"
      min=".01"
      max="10000"
      step=".01"
      placeholder="1000.00">

    <div class="grid">

      <button class="secondary"
        onclick="setTopupAmount(100)">
        $100
      </button>

      <button class="secondary"
        onclick="setTopupAmount(500)">
        $500
      </button>

      <button class="secondary"
        onclick="setTopupAmount(1000)">
        $1,000
      </button>

      <button class="secondary"
        onclick="setTopupAmount(5000)">
        $5,000
      </button>

    </div>

    <button id="startTopupButton"
      class="primary"
      onclick="startTopup()">
      Activate contactless top-up
    </button>

  </div>

  <div id="topupTerminal" class="panel center hidden">

    <span class="badge">DEMO FUNDING TERMINAL</span>

    <div id="topupDisplayAmount" class="balance">$0.00</div>

    <div id="topupOrb" class="nfc-orb">

      <svg width="70" height="70"
        viewBox="0 0 64 64"
        fill="none" stroke="currentColor"
        stroke-width="4" stroke-linecap="round">

        <path d="M14 25 Q22 32 14 39"/>
        <path d="M25 17 Q42 32 25 47"/>
        <path d="M37 9 Q63 32 37 55"/>

      </svg>

    </div>

    <h2 id="topupStatus">Ready for demo tag</h2>

    <p id="topupDetails" class="muted">
      Activate the scanner to begin.
    </p>

    <p id="topupCountdown" class="gold"></p>

    <button id="topupScanButton"
      class="primary"
      onclick="scanTopup()">
      Activate NFC scanner
    </button>

    <button id="simulateTopupButton"
      class="secondary"
      onclick="simulateTopup()">
      Simulate contactless top-up
    </button>

    <button class="danger" onclick="cancelTopup()">
      Cancel top-up
    </button>

  </div>

  <div class="warning">
    Use a programmable NFC test tag containing the
    text GOLDENPAY-DEMO-TAG. A bank card is not
    a supported funding source.
  </div>

  <button class="secondary" onclick="showPage('topup')">
    Back to funding methods
  </button>

</section>

<!-- MANUAL TOPUP -->

<section id="manualTopup" class="page hidden">

  <h1>Manual demo funding</h1>

  <form id="topupForm" class="panel">

    <label>Demo card network</label>

    <select id="fundingNetwork">
      <option value="visa">Visa-style</option>
      <option value="mastercard">Mastercard-style</option>
    </select>

    <label>Fictional card identifier</label>

    <input id="fundingNumber"
      placeholder="DEMO 0000 0000 0001"
      maxlength="19"
      pattern="DEMO [0-9]{4} [0-9]{4} [0-9]{4}"
      autocomplete="off"
      required>

    <label>Demo cardholder</label>

    <input id="fundingHolder" maxlength="40" required>

    <div class="row">

      <div>
        <label>Test expiry</label>
        <input id="fundingExpiry"
          placeholder="12/99"
          pattern="12/99"
          maxlength="5" required>
      </div>

      <div>
        <label>Test security code</label>
        <input id="fundingCode"
          placeholder="TEST"
          pattern="TEST"
          maxlength="4" required>
      </div>

    </div>

    <button type="button" class="secondary"
      onclick="fillDemoCard()">
      Fill demo details
    </button>

    <label>Amount</label>

    <input id="topupAmount"
      type="number" min=".01" max="10000"
      step=".01" placeholder="0.00" required>

    <button class="primary" type="submit">
      Add fictional funds
    </button>

  </form>

  <button class="secondary" onclick="showPage('topup')">
    Back
  </button>

</section>

<!-- RECEIVE -->

<section id="receive" class="page hidden">

  <h1>Receive payment</h1>

  <div id="requestForm" class="panel">

    <label>Amount to receive</label>

    <input id="receiveAmount" type="number"
      min=".01" max="10000" step=".01"
      placeholder="0.00">

    <label>Description (optional)</label>

    <input id="receiveDescription"
      maxlength="120"
      placeholder="Demo purchase">

    <button id="requestButton" class="primary"
      onclick="createPayment()">
      Activate receive mode
    </button>

    <button class="secondary" onclick="openPersonalQR()">
      Show personal QR
    </button>

  </div>

  <div id="terminal" class="panel center hidden">

    <span class="badge">PAYMENT TERMINAL</span>

    <div id="terminalAmount" class="balance"></div>

    <p id="terminalDescription" class="muted"></p>

    <img id="qrCode" class="qr" alt="Payment QR">

    <h2 id="receiveStatus">Waiting for payment</h2>

    <p id="receiveDetails" class="muted">
      Scan the QR or use contactless demo mode.
    </p>

    <div id="receiverMatched"
      class="status-box status-ready hidden">

      <strong class="green">Matching payer ready</strong>

      <p id="receiverPayerName"></p>

    </div>

    <p id="countdown" class="muted"></p>

    <button class="secondary" onclick="copyPayment()">
      Copy payment link
    </button>

    <button class="danger" onclick="cancelPayment()">
      Cancel request
    </button>

  </div>

  <h2>Payment requests</h2>

  <div id="requestHistory" class="panel"></div>

</section>

<!-- PAY -->

<section id="pay" class="page hidden">

  <h1>Make a payment</h1>

  <div class="panel">

    <h2>Scan a QR code</h2>

    <p class="muted">
      Scan a GoldenPay payment or personal wallet QR.
    </p>

    <button class="primary" onclick="openScanner()">
      Open camera
    </button>

  </div>

  <div id="payForm" class="panel">

    <h2>Contactless demo payment</h2>

    <label>Amount to pay</label>

    <input id="tapAmount" type="number"
      min=".01" max="10000" step=".01"
      placeholder="0.00">

    <label>Demo payment card</label>

    <select id="tapCard"></select>

    <button id="startTapButton" class="primary"
      onclick="startContactless()">
      Activate contactless
    </button>

  </div>

  <div id="tapTerminal" class="panel center hidden">

    <span class="badge">CONTACTLESS DEMO</span>

    <div id="tapDisplayAmount" class="balance"></div>

    <div id="scanOrb" class="nfc-orb">

      <svg width="70" height="70"
        viewBox="0 0 64 64"
        fill="none" stroke="currentColor"
        stroke-width="4" stroke-linecap="round">

        <path d="M14 25 Q22 32 14 39"/>
        <path d="M25 17 Q42 32 25 47"/>
        <path d="M37 9 Q63 32 37 55"/>

      </svg>

    </div>

    <h2 id="scanStatus">Ready to tap</h2>

    <p id="scanDetails" class="muted"></p>

    <div class="status-box">
      <label>Matched receiver</label>
      <h2 id="tapMerchant"></h2>
      <p id="tapCountdown" class="muted"></p>
    </div>

    <button id="scanButton" class="primary"
      onclick="scanNFC()">
      Activate NFC scanner
    </button>

    <button id="simulateButton" class="secondary"
      onclick="simulateTap()">
      Simulate demo tap
    </button>

    <button class="danger" onclick="cancelTap()">
      Cancel payment
    </button>

  </div>

  <div class="panel">

    <h2>Pay using a link</h2>

    <input id="paymentInput"
      placeholder="Paste GoldenPay link">

    <button class="secondary" onclick="manualPayment()">
      Open payment
    </button>

  </div>

  <div class="warning">
    Contactless demo mode does not verify the
    identity or proximity of another phone.
  </div>

</section>

<!-- HISTORY -->

<section id="history" class="page hidden">

  <h1>Transactions</h1>

  <div class="panel">

    <input id="historySearch"
      placeholder="Search transactions">

    <div class="row">

      <select id="historyType">
        <option value="all">All types</option>
        <option value="sent">Sent</option>
        <option value="received">Received</option>
        <option value="topup">Funding</option>
      </select>

      <select id="historyMethod">
        <option value="all">All methods</option>
        <option value="qr">QR payment</option>
        <option value="wallet_qr">Wallet QR</option>
        <option value="nfc_detection">NFC payment</option>
        <option value="contactless_topup">NFC top-up</option>
        <option value="simulated_topup">Simulated top-up</option>
        <option value="simulated_tap">Simulated tap</option>
        <option value="link">Payment link</option>
        <option value="wallet_transfer">Transfer</option>
        <option value="demo_card">Demo funding</option>
      </select>

    </div>

  </div>

  <div id="historyList" class="panel"></div>

</section>

<!-- ANALYTICS -->

<section id="analytics" class="page hidden">

  <h1>Wallet analytics</h1>

  <div class="grid">

    <div class="stat">
      <label>Total sent</label>
      <strong id="statsSent">$0.00</strong>
    </div>

    <div class="stat">
      <label>Total received</label>
      <strong id="statsReceived" class="green">$0.00</strong>
    </div>

    <div class="stat">
      <label>Total funded</label>
      <strong id="statsFunded">$0.00</strong>
    </div>

    <div class="stat">
      <label>Contactless funding</label>
      <strong id="statsContactless">$0.00</strong>
    </div>

    <div class="stat">
      <label>Transactions</label>
      <strong id="statsCount">0</strong>
    </div>

    <div class="stat">
      <label>Active cards</label>
      <strong id="statsCards">0</strong>
    </div>

  </div>

  <div class="panel">
    <h2>Daily activity</h2>
    <div id="dailyChart"></div>
  </div>

  <div class="panel">
    <h2>Payment methods</h2>
    <div id="methodStats"></div>
  </div>

  <button class="secondary" onclick="loadStats()">
    Refresh analytics
  </button>

</section>

<!-- SETTINGS -->

<section id="settings" class="page hidden">

  <h1>Settings</h1>

  <div class="panel">

    <h2>Wallet profile</h2>

    <label>Display name</label>

    <input id="profileName" maxlength="40">

    <button id="saveProfileButton" class="primary"
      onclick="saveProfile()">
      Save profile
    </button>

    <p id="walletIdentifier" class="muted"></p>

  </div>

  <div class="panel">

    <h2>Device capabilities</h2>

    <p id="connection" class="muted">Connecting...</p>

    <p id="nfcSupport" class="muted"></p>

    <p id="cameraSupport" class="muted"></p>

    <p id="vibrationSupport" class="muted"></p>

    <button class="secondary" onclick="testFeedback()">
      Test sound and vibration
    </button>

  </div>

  <div class="panel">

    <h2>GoldenPay v8.0</h2>

    <p class="muted">
      Contactless demo funding, QR payments,
      virtual cards, analytics and receipts.
      All balances are fictional and temporary.
    </p>

    <button class="danger" onclick="logout()">
      Sign out
    </button>

  </div>

</section>

</main>

<nav id="navigation" class="hidden">

  <button data-page="home" onclick="showPage('home')">
    <span>⌂</span>Home
  </button>

  <button data-page="cards" onclick="showPage('cards')">
    <span>▣</span>Cards
  </button>

  <button data-page="pay" onclick="showPage('pay')">
    <span>↑</span>Pay
  </button>

  <button data-page="receive" onclick="showPage('receive')">
    <span>↓</span>Receive
  </button>

  <button data-page="history" onclick="showPage('history')">
    <span>≡</span>Activity
  </button>

  <button data-page="settings" onclick="showPage('settings')">
    <span>⚙</span>Settings
  </button>

</nav>

</div>

<!-- CAMERA SCANNER -->

<div id="scannerOverlay" class="overlay hidden">

  <div class="overlay-content">

    <h1>Scan to pay</h1>

    <p class="muted">
      Position a GoldenPay QR code inside the frame.
    </p>

    <div class="camera-frame">

      <video id="cameraVideo"
        autoplay muted playsinline></video>

      <div class="scan-guide"></div>
      <div class="scan-line"></div>

    </div>

    <canvas id="scanCanvas" class="hidden"></canvas>

    <p id="cameraStatus" class="muted center"></p>

    <button class="secondary" onclick="closeScanner()">
      Close camera
    </button>

    <div class="divider"></div>

    <label>Scan from an image instead</label>

    <input id="qrImageInput" type="file" accept="image/*">

  </div>

</div>

<!-- PERSONAL QR -->

<div id="personalQROverlay" class="overlay hidden">

  <div class="overlay-content center">

    <h1>My QR code</h1>

    <div class="panel">

      <h2 id="personalQRName"></h2>

      <img id="personalQRImage" class="qr"
        alt="Personal wallet QR">

      <p class="muted">
        Scan to send fictional funds to this wallet.
      </p>

      <button class="primary" onclick="copyPersonalQR()">
        Copy wallet link
      </button>

    </div>

    <button class="secondary" onclick="closePersonalQR()">
      Close
    </button>

  </div>

</div>

<!-- PAYMENT REVIEW -->

<div id="paymentOverlay" class="overlay hidden">

  <div class="overlay-content">

    <h1>Review payment</h1>

    <div class="panel">

      <label>Recipient</label>

      <h2 id="merchantName"></h2>

      <div id="fixedAmountBox">
        <div id="payAmount" class="balance"></div>
      </div>

      <div id="customAmountBox" class="hidden">

        <label>Amount to send</label>

        <input id="customAmount" type="number"
          min=".01" max="10000" step=".01"
          placeholder="0.00">

      </div>

      <p id="paymentDescription" class="muted"></p>

      <div id="transferNoteBox" class="hidden">

        <label>Note (optional)</label>

        <input id="transferNote" maxlength="120">

      </div>

      <label>Payment card</label>

      <select id="payCard"></select>

      <div class="warning">
        Fictional funds only. Review the recipient
        and amount before confirming.
      </div>

      <button id="confirmButton" class="primary"
        onclick="confirmPayment()">
        Confirm demo payment
      </button>

      <button class="secondary" onclick="closePayment()">
        Cancel
      </button>

    </div>

  </div>

</div>

<!-- RECEIPT -->

<div id="receiptOverlay" class="overlay hidden">

  <div class="overlay-content">

    <h1>Transaction receipt</h1>

    <div class="panel">

      <div class="center">
        <span class="green">✓ APPROVED — DEMO</span>
        <div id="receiptAmount" class="balance"></div>
      </div>

      <div id="receiptDetails"></div>

      <p class="muted">
        Fictional transaction. No monetary value.
      </p>

      <button class="primary" onclick="copyReceipt()">
        Copy receipt
      </button>

    </div>

    <button class="secondary" onclick="closeReceipt()">
      Close
    </button>

  </div>

</div>

<!-- SUCCESS SCREEN -->

<div id="successOverlay" class="success-overlay hidden">

  <div class="approval">

    <div class="success-check">

      <svg width="85" height="85" viewBox="0 0 64 64">

        <path d="M12 33 L26 47 L53 18"
          fill="none"
          stroke="white"
          stroke-width="6"
          stroke-linecap="round"
          stroke-linejoin="round"/>

      </svg>

    </div>

    <h1 id="successTitle">Payment approved</h1>

    <div id="successAmount" class="balance"></div>

    <p id="successMessage">
      Successful fictional transaction
    </p>

    <p id="successReference" class="muted"></p>

    <p class="muted">GOLDENPAY SANDBOX</p>

    <button class="success-button" onclick="closeSuccess()">
      Done
    </button>

  </div>

</div>

<script src="/socket.io/socket.io.js"></script>

<script>

// ========================================
// APPLICATION STATE
// ========================================

const $ = id => document.getElementById(id);

let token = localStorage.getItem("goldenpay_token");

let wallet = null;
let socket = null;
let currentPage = "home";

let activeRequest = null;
let activeTap = null;
let activeTopup = null;

let selectedPayment = null;
let personalQR = null;
let currentReceipt = null;

let scanner = null;
let topupScanner = null;

let tapProcessing = false;
let topupProcessing = false;
let paymentProcessing = false;

let tapStarting = false;
let topupStarting = false;
let qrProcessing = false;

let cameraStream = null;
let cameraFrame = null;
let cameraGeneration = 0;
let cameraScanning = false;
let lastScanTime = 0;

let countdownTimer = null;
let tapTimer = null;
let topupTimer = null;
let toastTimer = null;
let historyTimer = null;
let historyGeneration = 0;

let audioContext = null;

const completed = new Set();

const money = value =>
  Number(value || 0).toLocaleString("en-US",{
    style:"currency",
    currency:"USD"
  });

// ========================================
// GENERAL HELPERS
// ========================================

function toast(message){

  $("toast").textContent = message;
  $("toast").classList.remove("hidden");

  clearTimeout(toastTimer);

  toastTimer = setTimeout(()=>{
    $("toast").classList.add("hidden");
  },4500);
}

async function api(url,method="GET",body){

  const headers = {};

  if(token){
    headers.Authorization = `Bearer ${token}`;
  }

  if(body !== undefined){
    headers["Content-Type"] = "application/json";
  }

  const response = await fetch(url,{
    method,
    headers,
    cache:"no-store",
    body:body === undefined
      ? undefined
      : JSON.stringify(body)
  });

  let data;

  try{
    data = await response.json();
  }catch{
    throw new Error("Server temporarily unavailable.");
  }

  if(!response.ok){

    const error = new Error(
      data.error || "Request failed."
    );

    error.status = response.status;

    throw error;
  }

  return data;
}

async function busy(button,action){

  if(button.disabled)return;

  button.disabled = true;

  try{
    await action();
  }catch(error){
    toast(error.message);
  }finally{
    button.disabled = false;
  }
}

function validAmount(value){

  return /^\d+(\.\d{1,2})?$/.test(String(value))
    && Number(value)>0
    && Number(value)<=10000;
}

function secondsRemaining(expiresAt){

  return Math.max(
    0,
    Math.ceil((expiresAt-Date.now())/1000)
  );
}

function formatCountdown(seconds){

  return `${Math.floor(seconds/60)}:`+
    String(seconds%60).padStart(2,"0");
}

function methodName(method){

  const names = {
    qr:"QR payment",
    wallet_qr:"Personal wallet QR",
    nfc_detection:"Contactless payment",
    contactless_topup:"Contactless top-up",
    simulated_topup:"Simulated top-up",
    simulated_tap:"Simulated tap",
    wallet_transfer:"Wallet transfer",
    demo_card:"Demo card funding",
    link:"Payment link",
    nfc:"NFC payment"
  };

  return names[method] || method || "Other";
}

async function copyText(text){

  try{
    await navigator.clipboard.writeText(text);
    toast("Copied to clipboard.");
  }catch{
    toast("Clipboard unavailable.");
  }
}

function makeButton(label,style,action){

  const button = document.createElement("button");

  button.textContent = label;
  button.className = style;

  button.onclick = ()=>busy(button,action);

  return button;
}

// ========================================
// NAVIGATION
// ========================================

function showPage(page){

  if(page !== "pay"){

    stopNFC();

    if(activeTap && !tapProcessing){
      cancelTap(true);
    }
  }

  if(page !== "contactlessTopup"){

    stopTopupScanner();

    if(activeTopup && !topupProcessing){
      cancelTopup(true);
    }
  }

  currentPage = page;

  document.querySelectorAll(".page")
    .forEach(element=>{
      element.classList.add("hidden");
    });

  $(page).classList.remove("hidden");

  document.querySelectorAll("nav button")
    .forEach(button=>{
      button.classList.toggle(
        "active",
        button.dataset.page === page
      );
    });

  if(page==="history")loadHistory();
  if(page==="analytics")loadStats();
  if(page==="receive")loadRequests();

  window.scrollTo(0,0);
}

// ========================================
// WALLET
// ========================================

function updateWallet(data){

  if(!data || !Array.isArray(data.cards))return;

  wallet = data;

  $("greeting").textContent = `Welcome, ${data.name}`;

  $("balance").textContent = money(data.balance);

  if(document.activeElement !== $("profileName")){
    $("profileName").value = data.name;
  }

  $("walletIdentifier").textContent =
    `Wallet ID: ${data.id}`;

  renderCards();
  renderPayCards();

  renderTransactions(
    $("transactions"),
    (data.transactions || []).slice(0,5)
  );

  if(currentPage==="analytics")loadStats();
  if(currentPage==="history")loadHistory();
}

// ========================================
// CARD MANAGEMENT
// ========================================

function renderCards(){

  const list = $("cardList");

  list.replaceChildren();

  if(!wallet.cards.length){

    const empty = document.createElement("p");
    empty.className = "muted";
    empty.textContent = "Create your first demo card.";

    list.appendChild(empty);
  }

  wallet.cards.forEach(card=>{

    const panel = document.createElement("div");
    panel.className = "panel";

    const visual = document.createElement("div");

    visual.className =
      `card ${card.network}`+
      (card.status==="inactive"?" inactive":"");

    visual.innerHTML = `
      <div class="card-top">
        <strong>GoldenPay</strong>
        <small>DEMO</small>
      </div>

      <div class="card-number"></div>

      <div class="card-bottom">

        <div>
          <small>DEMO CARDHOLDER</small>
          <div class="holder"></div>
          <div class="expiry"></div>
        </div>

        <div class="network"></div>

      </div>
    `;

    visual.querySelector(".card-number")
      .textContent = card.number;

    visual.querySelector(".holder")
      .textContent = card.holder;

    visual.querySelector(".expiry")
      .textContent = card.expiry;

    const network = visual.querySelector(".network");

    if(card.network==="mastercard"){

      network.innerHTML =
        '<div class="mc"><i></i><i></i></div>';

    }else{

      network.textContent = "VISA";
    }

    const status = document.createElement("p");

    status.className =
      card.status==="active"?"green":"muted";

    status.textContent =
      card.status==="inactive"
        ?"Deactivated"
        :wallet.activeCardId===card.id
          ?"Active · Default card"
          :"Active";

    panel.append(visual,status);

    panel.appendChild(makeButton(
      card.status==="active"?"Deactivate":"Activate",
      "secondary",
      async()=>{

        const result = await api(
          "/api/cards/status",
          "POST",
          {
            cardId:card.id,
            status:card.status==="active"
              ?"inactive"
              :"active"
          }
        );

        updateWallet(result.wallet);
      }
    ));

    if(card.status==="active" &&
      wallet.activeCardId!==card.id){

      panel.appendChild(makeButton(
        "Set as default",
        "primary",
        async()=>{

          const result = await api(
            "/api/cards/select",
            "POST",
            {cardId:card.id}
          );

          updateWallet(result.wallet);
        }
      ));
    }

    panel.appendChild(makeButton(
      "Delete card",
      "danger",
      async()=>{

        if(!confirm("Delete this demo card?"))return;

        const result = await api(
          "/api/cards/delete",
          "POST",
          {cardId:card.id}
        );

        updateWallet(result.wallet);
      }
    ));

    list.appendChild(panel);
  });
}

function addCard(){

  busy($("createCardButton"),async()=>{

    const result = await api(
      "/api/cards/create",
      "POST",
      {network:$("newNetwork").value}
    );

    updateWallet(result.wallet);

    toast("Demo card created.");
  });
}

function renderPayCards(){

  ["tapCard","payCard"].forEach(id=>{

    const select = $(id);
    const previous = select.value;

    select.replaceChildren();

    wallet.cards
      .filter(card=>card.status==="active")
      .forEach(card=>{

        const option = document.createElement("option");

        option.value = card.id;

        option.textContent =
          `${card.network.toUpperCase()} DEMO · `+
          card.number.slice(-4);

        select.appendChild(option);
      });

    if([...select.options].some(
      option=>option.value===previous
    )){

      select.value = previous;

    }else{

      select.value = wallet.activeCardId || "";
    }
  });
}

async function selectCard(cardId){

  if(!cardId){
    throw new Error("Activate a demo card first.");
  }

  if(cardId===wallet.activeCardId)return;

  const result = await api(
    "/api/cards/select",
    "POST",
    {cardId}
  );

  updateWallet(result.wallet);
}

// ========================================
// REGISTRATION
// ========================================

function enterWallet(data){

  updateWallet(data);

  $("registration").classList.add("hidden");
  $("walletApp").classList.remove("hidden");
  $("navigation").classList.remove("hidden");

  $("nfcSupport").textContent =
    window.isSecureContext && "NDEFReader" in window
      ?"Web NFC available."
      :"Web NFC unavailable on this browser.";

  $("cameraSupport").textContent =
    window.isSecureContext &&
    navigator.mediaDevices?.getUserMedia
      ?"Camera API available."
      :"Camera API unavailable.";

  $("vibrationSupport").textContent =
    "vibrate" in navigator
      ?"Vibration API available."
      :"Vibration API unavailable.";

  connectSocket();

  showPage("home");

  const url = new URL(location.href);

  if(url.searchParams.has("pay") ||
    url.searchParams.has("wallet")){

    const payload = location.href;

    history.replaceState({}, "", location.pathname);

    resolveQR(payload,"link");
  }
}

$("registerForm").addEventListener("submit",async event=>{

  event.preventDefault();

  unlockAudio();

  await busy(
    event.target.querySelector("button"),
    async()=>{

      const result = await api(
        "/api/wallet/create",
        "POST",
        {name:$("name").value.trim()}
      );

      token = result.token;

      localStorage.setItem("goldenpay_token",token);

      enterWallet(result.wallet);
    }
  );
});

// ========================================
// MANUAL DEMO FUNDING
// ========================================

function fillDemoCard(){

  $("fundingNumber").value = "DEMO 0000 0000 0001";
  $("fundingHolder").value = wallet.name.toUpperCase();
  $("fundingExpiry").value = "12/99";
  $("fundingCode").value = "TEST";
}

$("topupForm").addEventListener("submit",async event=>{

  event.preventDefault();

  unlockAudio();

  await busy(
    event.target.querySelector('button[type="submit"]'),
    async()=>{

      const result = await api(
        "/api/wallet/topup",
        "POST",
        {
          amount:$("topupAmount").value,
          confirmed:true,
          card:{
            number:$("fundingNumber").value.trim(),
            holder:$("fundingHolder").value.trim(),
            expiry:$("fundingExpiry").value,
            securityCode:$("fundingCode").value,
            network:$("fundingNetwork").value
          }
        }
      );

      updateWallet(result.wallet);

      event.target.reset();

      showSuccess(result);
    }
  );
});

// ========================================
// CONTACTLESS TOPUP
// ========================================

function setTopupAmount(amount){

  $("contactlessAmount").value = amount;
}

function startTopup(){

  if(activeTopup || topupStarting || topupProcessing)return;

  unlockAudio();

  busy($("startTopupButton"),async()=>{

    topupStarting = true;

    try{

      const amount = $("contactlessAmount").value;

      if(!validAmount(amount)){
        throw new Error("Enter a valid amount.");
      }

      if(!confirm(
        `Add ${money(amount)} in fictional funds? `+
        "No real card will be charged."
      ))return;

      const result = await api(
        "/api/topup/contactless/start",
        "POST",
        {amount,confirmed:true}
      );

      if(currentPage!=="contactlessTopup" ||
        document.hidden){

        await api(
          "/api/topup/contactless/cancel",
          "POST",
          {topupId:result.topupId}
        );

        return;
      }

      activeTopup = result;

      $("topupSetup").classList.add("hidden");
      $("topupTerminal").classList.remove("hidden");

      $("topupDisplayAmount").textContent =
        money(result.amount);

      $("topupStatus").textContent =
        "Ready for demo tag";

      $("topupDetails").textContent =
        "Activate NFC or simulate a test tap.";

      clearInterval(topupTimer);

      updateTopupCountdown();

      topupTimer = setInterval(
        updateTopupCountdown,500
      );

    }finally{

      topupStarting = false;
    }
  });
}

function updateTopupCountdown(){

  if(!activeTopup)return;

  const seconds = secondsRemaining(
    activeTopup.expiresAt
  );

  $("topupCountdown").textContent =
    `Expires in ${formatCountdown(seconds)}`;

  if(!seconds && !topupProcessing){

    resetTopup();

    toast("Funding session expired.");
  }
}

function resetTopup(){

  activeTopup = null;

  stopTopupScanner();

  clearInterval(topupTimer);

  $("topupTerminal").classList.add("hidden");
  $("topupSetup").classList.remove("hidden");

  $("simulateTopupButton").disabled = false;
}

async function cancelTopup(silent=false){

  if(topupProcessing){

    if(!silent)toast("Funding is processing.");

    return;
  }

  const session = activeTopup;

  resetTopup();

  if(!session)return;

  try{

    await api(
      "/api/topup/contactless/cancel",
      "POST",
      {topupId:session.topupId}
    );

    if(!silent)toast("Top-up cancelled.");

  }catch(error){

    if(!silent)toast(error.message);
  }
}

// ========================================
// DEMO NFC TAG VALIDATION
// ========================================

function isDemoTag(event){

  try{

    return [...event.message.records].some(record=>{

      if(record.recordType!=="text")return false;

      const text = new TextDecoder(
        record.encoding || "utf-8"
      ).decode(record.data);

      return text.trim()==="GOLDENPAY-DEMO-TAG";
    });

  }catch{

    return false;
  }
}

function supportsNFC(){

  return window.isSecureContext &&
    "NDEFReader" in window;
}

// ========================================
// CONTACTLESS TOPUP NFC SCANNER
// ========================================

async function scanTopup(){

  if(!activeTopup || topupProcessing)return;

  if(!supportsNFC()){

    toast("Web NFC requires a supported Android browser and HTTPS.");

    return;
  }

  if(document.hidden)return;

  unlockAudio();

  stopNFC();
  stopTopupScanner();

  const controller = new AbortController();

  topupScanner = controller;

  try{

    const reader = new NDEFReader();

    reader.addEventListener("reading",event=>{

      if(topupScanner!==controller || !activeTopup)return;

      if(!isDemoTag(event)){

        $("topupStatus").textContent =
          "Unsupported tag";

        $("topupDetails").textContent =
          "Use a programmed GoldenPay demo tag.";

        return;
      }

      processTopup("demo_tag");
    });

    reader.addEventListener("readingerror",()=>{

      if(topupScanner!==controller)return;

      $("topupStatus").textContent =
        "Unreadable NFC tag";

      $("topupDetails").textContent =
        "Use a programmed demo tag or simulation.";
    });

    await reader.scan({signal:controller.signal});

    if(topupScanner!==controller)return;

    $("topupOrb").classList.add("scanning");

    $("topupStatus").textContent =
      "NFC scanner active";

    $("topupDetails").textContent =
      "Waiting for your programmed demo tag.";

    $("topupScanButton").disabled = true;

    $("topupScanButton").textContent =
      "Waiting for demo tag...";

  }catch(error){

    if(topupScanner===controller){

      stopTopupScanner();

      $("topupStatus").textContent =
        "NFC unavailable";

      $("topupDetails").textContent =
        error.message;

      toast(error.message);
    }
  }
}

function stopTopupScanner(){

  if(topupScanner){

    topupScanner.abort();
    topupScanner = null;
  }

  $("topupOrb").classList.remove("scanning");

  $("topupScanButton").disabled = false;

  $("topupScanButton").textContent =
    "Activate NFC scanner";
}

// ========================================
// COMPLETE CONTACTLESS TOPUP
// ========================================

async function processTopup(trigger){

  if(!activeTopup || topupProcessing)return;

  if(currentPage!=="contactlessTopup" ||
    document.hidden)return;

  if(Date.now()>=activeTopup.expiresAt){

    resetTopup();

    toast("Funding session expired.");

    return;
  }

  topupProcessing = true;

  const session = activeTopup;

  stopTopupScanner();

  $("topupScanButton").disabled = true;
  $("simulateTopupButton").disabled = true;

  $("topupStatus").textContent =
    "Processing demo funding";

  $("topupDetails").textContent =
    "Updating your wallet...";

  try{

    const result = await api(
      "/api/topup/contactless/detect",
      "POST",
      {
        topupId:session.topupId,
        trigger
      }
    );

    updateWallet(result.wallet);

    resetTopup();

    $("contactlessAmount").value = "";

    showSuccess(result);

  }catch(error){

    if(!error.status && activeTopup){

      $("topupStatus").textContent =
        "Connection interrupted";

      $("topupDetails").textContent =
        "Retry the same funding session.";

      $("topupScanButton").disabled = false;
      $("simulateTopupButton").disabled = false;

    }else{

      resetTopup();
    }

    toast(error.message);

  }finally{

    topupProcessing = false;
  }
}

function simulateTopup(){

  if(!activeTopup)return;

  if(!confirm(
    `Credit ${money(activeTopup.amount)} `+
    "in fictional funds using a simulated tap?"
  ))return;

  unlockAudio();

  processTopup("simulation");
}

// ========================================
// RECEIVER MODE
// ========================================

function createPayment(){

  unlockAudio();

  busy($("requestButton"),async()=>{

    const amount = $("receiveAmount").value;

    if(!validAmount(amount)){
      throw new Error("Enter a valid amount.");
    }

    activeRequest = await api(
      "/api/payment/request",
      "POST",
      {
        amount,
        description:$("receiveDescription").value.trim(),
        contactless:true
      }
    );

    $("terminalAmount").textContent =
      money(activeRequest.amount);

    $("terminalDescription").textContent =
      activeRequest.description || "";

    $("qrCode").src = activeRequest.qrCode;

    $("requestForm").classList.add("hidden");
    $("terminal").classList.remove("hidden");

    resetReceiverStatus();

    clearInterval(countdownTimer);

    updateReceiveCountdown();

    countdownTimer = setInterval(
      updateReceiveCountdown,1000
    );

    loadRequests();
  });
}

function updateReceiveCountdown(){

  if(!activeRequest)return;

  const seconds = secondsRemaining(
    activeRequest.expiresAt
  );

  $("countdown").textContent =
    `Expires in ${formatCountdown(seconds)}`;

  if(!seconds){

    resetTerminal();

    toast("Payment request expired.");
  }
}

function resetReceiverStatus(){

  $("receiverMatched").classList.add("hidden");

  $("receiveStatus").textContent =
    "Waiting for payment";

  $("receiveDetails").textContent =
    "Scan the QR or use contactless demo mode.";
}

function resetTerminal(){

  activeRequest = null;

  clearInterval(countdownTimer);

  resetReceiverStatus();

  $("terminal").classList.add("hidden");
  $("requestForm").classList.remove("hidden");

  $("receiveAmount").value = "";
  $("receiveDescription").value = "";
}

async function cancelPayment(){

  if(!activeRequest)return;

  try{

    await api(
      "/api/payment/cancel",
      "POST",
      {paymentId:activeRequest.id}
    );

    resetTerminal();

    loadRequests();

    toast("Payment request cancelled.");

  }catch(error){

    toast(error.message);
  }
}

function copyPayment(){

  if(activeRequest){
    copyText(activeRequest.paymentLink);
  }
}

async function loadRequests(){

  try{

    const requests = await api("/api/wallet/requests");

    const list = $("requestHistory");

    list.replaceChildren();

    if(!requests.length){

      list.textContent = "No payment requests yet.";

      return;
    }

    requests.slice(0,15).forEach(request=>{

      const row = document.createElement("div");
      row.className = "transaction";

      const info = document.createElement("div");

      const title = document.createElement("strong");
      title.textContent = money(request.amount);

      const detail = document.createElement("div");
      detail.className = "muted";

      detail.textContent = request.description ||
        new Date(request.createdAt).toLocaleString();

      info.append(title,detail);

      const status = document.createElement("span");

      status.className =
        request.status==="approved"?"green":"muted";

      status.textContent = request.status;

      row.append(info,status);

      list.appendChild(row);
    });

  }catch(error){

    toast(error.message);
  }
}

// ========================================
// CONTACTLESS PAYMENTS
// ========================================

function startContactless(){

  if(tapStarting || tapProcessing || activeTap)return;

  unlockAudio();

  busy($("startTapButton"),async()=>{

    tapStarting = true;

    try{

      const amount = $("tapAmount").value;

      if(!validAmount(amount)){
        throw new Error("Enter a valid amount.");
      }

      if(Number(amount)>wallet.balance){
        throw new Error("Insufficient demo balance.");
      }

      await selectCard($("tapCard").value);

      const result = await api(
        "/api/tap/start",
        "POST",
        {amount,confirmed:true}
      );

      if(currentPage!=="pay" || document.hidden){

        await api(
          "/api/tap/cancel",
          "POST",
          {tapId:result.tapId}
        );

        return;
      }

      if(!confirm(
        `Authorize ${money(result.amount)} in `+
        `fictional funds to ${result.merchant}?`
      )){

        await api(
          "/api/tap/cancel",
          "POST",
          {tapId:result.tapId}
        );

        return;
      }

      activeTap = result;

      $("payForm").classList.add("hidden");
      $("tapTerminal").classList.remove("hidden");

      $("tapDisplayAmount").textContent =
        money(result.amount);

      $("tapMerchant").textContent =
        result.merchant;

      $("scanStatus").textContent =
        "Ready to tap";

      $("scanDetails").textContent =
        "Activate the scanner or simulate a demo tap.";

      clearInterval(tapTimer);

      updateTapCountdown();

      tapTimer = setInterval(
        updateTapCountdown,500
      );

    }finally{

      tapStarting = false;
    }
  });
}

function updateTapCountdown(){

  if(!activeTap)return;

  const seconds = secondsRemaining(activeTap.expiresAt);

  $("tapCountdown").textContent =
    `Expires in ${formatCountdown(seconds)}`;

  if(!seconds && !tapProcessing){

    resetTap();

    toast("Contactless session expired.");
  }
}

function resetTap(){

  activeTap = null;

  stopNFC();

  clearInterval(tapTimer);

  $("tapTerminal").classList.add("hidden");
  $("payForm").classList.remove("hidden");

  $("simulateButton").disabled = false;
}

async function cancelTap(silent=false){

  if(tapProcessing){

    if(!silent)toast("Payment is processing.");

    return;
  }

  const tap = activeTap;

  resetTap();

  if(!tap)return;

  try{

    await api(
      "/api/tap/cancel",
      "POST",
      {tapId:tap.tapId}
    );

    if(!silent)toast("Payment cancelled.");

  }catch(error){

    if(!silent)toast(error.message);
  }
}

async function scanNFC(){

  if(!activeTap || tapProcessing)return;

  if(!supportsNFC()){

    toast("Web NFC requires a supported Android browser and HTTPS.");

    return;
  }

  if(document.hidden)return;

  unlockAudio();

  stopTopupScanner();
  stopNFC();

  const controller = new AbortController();

  scanner = controller;

  try{

    const reader = new NDEFReader();

    reader.addEventListener("reading",event=>{

      if(scanner!==controller || !activeTap)return;

      if(!isDemoTag(event)){

        $("scanStatus").textContent =
          "Unsupported tag";

        $("scanDetails").textContent =
          "Use a programmed GoldenPay demo tag.";

        return;
      }

      processTap("demo_tag");
    });

    reader.addEventListener("readingerror",()=>{

      if(scanner!==controller)return;

      $("scanStatus").textContent =
        "Unreadable NFC tag";

      $("scanDetails").textContent =
        "Use a programmed demo tag or simulation.";
    });

    await reader.scan({signal:controller.signal});

    if(scanner!==controller)return;

    $("scanOrb").classList.add("scanning");

    $("scanStatus").textContent =
      "NFC active";

    $("scanDetails").textContent =
      "Waiting for a GoldenPay demo tag.";

    $("scanButton").disabled = true;

    $("scanButton").textContent =
      "NFC scanner active";

  }catch(error){

    if(scanner===controller){

      stopNFC();

      $("scanStatus").textContent =
        "NFC unavailable";

      $("scanDetails").textContent =
        error.message;

      toast(error.message);
    }
  }
}

function stopNFC(){

  if(scanner){

    scanner.abort();
    scanner = null;
  }

  $("scanOrb").classList.remove("scanning");

  $("scanButton").disabled = false;

  $("scanButton").textContent =
    "Activate NFC scanner";
}

async function processTap(trigger){

  if(!activeTap || tapProcessing)return;

  if(currentPage!=="pay" || document.hidden)return;

  if(Date.now()>=activeTap.expiresAt){

    resetTap();

    toast("Contactless session expired.");

    return;
  }

  tapProcessing = true;

  const tap = activeTap;

  stopNFC();

  $("scanButton").disabled = true;
  $("simulateButton").disabled = true;

  $("scanStatus").textContent =
    "Processing payment";

  $("scanDetails").textContent =
    "Updating fictional balances...";

  try{

    const result = await api(
      "/api/tap/detect",
      "POST",
      {
        tapId:tap.tapId,
        trigger
      }
    );

    updateWallet(result.wallet);

    resetTap();

    $("tapAmount").value = "";

    showSuccess(result);

  }catch(error){

    if(!error.status && activeTap){

      $("scanStatus").textContent =
        "Connection interrupted";

      $("scanDetails").textContent =
        "Reconnect and retry.";

      $("scanButton").disabled = false;
      $("simulateButton").disabled = false;

    }else{

      resetTap();
    }

    toast(error.message);

  }finally{

    tapProcessing = false;
  }
}

function simulateTap(){

  if(!activeTap)return;

  if(!confirm("Complete this fictional payment?"))return;

  unlockAudio();

  processTap("simulation");
}

// ========================================
// PERSONAL WALLET QR
// ========================================

async function openPersonalQR(){

  unlockAudio();

  try{

    personalQR = await api("/api/wallet/qr");

    $("personalQRName").textContent =
      personalQR.name;

    $("personalQRImage").src =
      personalQR.qrCode;

    $("personalQROverlay").classList.remove("hidden");

  }catch(error){

    toast(error.message);
  }
}

function closePersonalQR(){

  $("personalQROverlay").classList.add("hidden");
}

function copyPersonalQR(){

  if(personalQR){
    copyText(personalQR.paymentLink);
  }
}

// ========================================
// CAMERA SCANNER
// ========================================

async function openScanner(){

  if(!wallet)return;

  if(paymentProcessing || tapProcessing ||
    topupProcessing){

    toast("Wait for the current transaction.");

    return;
  }

  unlockAudio();

  if(activeTap)await cancelTap(true);
  if(activeTopup)await cancelTopup(true);

  stopNFC();
  stopTopupScanner();
  closeScanner();

  $("scannerOverlay").classList.remove("hidden");

  $("cameraStatus").textContent =
    "Starting camera...";

  if(typeof jsQR!=="function"){

    $("cameraStatus").textContent =
      "QR decoder unavailable. Refresh and try again.";

    return;
  }

  if(!window.isSecureContext ||
    !navigator.mediaDevices?.getUserMedia){

    $("cameraStatus").textContent =
      "Camera unavailable. Try uploading a QR image.";

    return;
  }

  const generation = ++cameraGeneration;

  try{

    const stream = await navigator.mediaDevices
      .getUserMedia({
        audio:false,
        video:{
          facingMode:{ideal:"environment"},
          width:{ideal:1280},
          height:{ideal:720}
        }
      });

    if(generation!==cameraGeneration ||
      document.hidden){

      stream.getTracks().forEach(track=>track.stop());

      return;
    }

    cameraStream = stream;

    const video = $("cameraVideo");

    video.srcObject = stream;

    await video.play();

    if(generation!==cameraGeneration)return;

    cameraScanning = true;
    lastScanTime = 0;

    $("cameraStatus").textContent =
      "Looking for a GoldenPay QR code...";

    cameraFrame = requestAnimationFrame(scanCameraFrame);

  }catch(error){

    if(generation!==cameraGeneration)return;

    stopCamera();

    $("cameraStatus").textContent =
      error.name==="NotAllowedError"
        ?"Camera permission denied."
        :"Camera unavailable. Try a QR image.";
  }
}

function scanCameraFrame(timestamp){

  if(!cameraScanning)return;

  const video = $("cameraVideo");
  const canvas = $("scanCanvas");

  if(video.readyState>=2 &&
    video.videoWidth>0 &&
    timestamp-lastScanTime>=120){

    lastScanTime = timestamp;

    try{

      const scale = Math.min(1,900/video.videoWidth);

      canvas.width = Math.round(video.videoWidth*scale);

      canvas.height = Math.round(video.videoHeight*scale);

      const context = canvas.getContext(
        "2d",{willReadFrequently:true}
      );

      context.drawImage(
        video,0,0,canvas.width,canvas.height
      );

      const pixels = context.getImageData(
        0,0,canvas.width,canvas.height
      );

      const result = jsQR(
        pixels.data,
        pixels.width,
        pixels.height,
        {inversionAttempts:"attemptBoth"}
      );

      if(result?.data){

        closeScanner();

        resolveQR(result.data,"qr");

        return;
      }

    }catch{

      stopCamera();

      $("cameraStatus").textContent =
        "QR decoding failed.";

      return;
    }
  }

  cameraFrame = requestAnimationFrame(scanCameraFrame);
}

function stopCamera(){

  cameraGeneration++;

  cameraScanning = false;

  if(cameraFrame!==null){

    cancelAnimationFrame(cameraFrame);

    cameraFrame = null;
  }

  if(cameraStream){

    cameraStream.getTracks()
      .forEach(track=>track.stop());

    cameraStream = null;
  }

  $("cameraVideo").pause();
  $("cameraVideo").srcObject = null;
}

function closeScanner(){

  stopCamera();

  $("scannerOverlay").classList.add("hidden");
}

// ========================================
// QR IMAGE UPLOAD
// ========================================

$("qrImageInput").addEventListener("change",async event=>{

  const file = event.target.files?.[0];

  event.target.value = "";

  if(!file)return;

  if(typeof jsQR!=="function"){

    toast("QR decoder unavailable.");

    return;
  }

  if(!file.type.startsWith("image/") ||
    file.size>15000000){

    toast("Select an image under 15 MB.");

    return;
  }

  stopCamera();

  const objectURL = URL.createObjectURL(file);

  try{

    const image = new Image();

    image.src = objectURL;

    await image.decode();

    const scale = Math.min(
      1,1600/Math.max(image.width,image.height)
    );

    const canvas = $("scanCanvas");

    canvas.width = Math.max(
      1,Math.round(image.width*scale)
    );

    canvas.height = Math.max(
      1,Math.round(image.height*scale)
    );

    const context = canvas.getContext("2d");

    context.drawImage(
      image,0,0,canvas.width,canvas.height
    );

    const pixels = context.getImageData(
      0,0,canvas.width,canvas.height
    );

    const result = jsQR(
      pixels.data,
      pixels.width,
      pixels.height,
      {inversionAttempts:"attemptBoth"}
    );

    if(!result?.data){
      throw new Error("No QR code found.");
    }

    closeScanner();

    await resolveQR(result.data,"qr");

  }catch(error){

    $("cameraStatus").textContent = error.message;

    toast(error.message);

  }finally{

    URL.revokeObjectURL(objectURL);
  }
});

// ========================================
// QR RESOLUTION
// ========================================

async function resolveQR(payload,method="qr"){

  if(qrProcessing || paymentProcessing ||
    tapProcessing || topupProcessing)return;

  qrProcessing = true;

  try{

    if(activeTap)await cancelTap(true);
    if(activeTopup)await cancelTopup(true);

    const result = await api(
      "/api/qr/resolve",
      "POST",
      {payload}
    );

    selectedPayment = {
      ...result,
      method,
      requestId:crypto.randomUUID()
    };

    $("merchantName").textContent =
      result.merchant;

    $("paymentDescription").textContent =
      result.description || "";

    const isWallet = result.type==="wallet";

    $("fixedAmountBox").classList.toggle(
      "hidden",isWallet
    );

    $("customAmountBox").classList.toggle(
      "hidden",!isWallet
    );

    $("transferNoteBox").classList.toggle(
      "hidden",!isWallet
    );

    $("customAmount").value = "";
    $("transferNote").value = "";

    if(!isWallet){

      $("payAmount").textContent =
        money(result.amount);
    }

    renderPayCards();

    $("paymentOverlay").classList.remove("hidden");

  }catch(error){

    toast(error.message);

  }finally{

    qrProcessing = false;
  }
}

function manualPayment(){

  const payload = $("paymentInput").value.trim();

  if(!payload){

    toast("Enter a GoldenPay payment link.");

    return;
  }

  resolveQR(payload,"link");
}

// ========================================
// CONFIRM QR PAYMENT
// ========================================

function confirmPayment(){

  if(!selectedPayment || paymentProcessing)return;

  unlockAudio();

  busy($("confirmButton"),async()=>{

    const payment = selectedPayment;

    const isWallet = payment.type==="wallet";

    const amount = isWallet
      ?$("customAmount").value
      :payment.amount;

    if(!validAmount(amount)){
      throw new Error("Enter a valid amount.");
    }

    if(Number(amount)>wallet.balance){
      throw new Error("Insufficient demo balance.");
    }

    if(!isWallet && Date.now()>=payment.expiresAt){
      throw new Error("Payment request expired.");
    }

    paymentProcessing = true;

    try{

      await selectCard($("payCard").value);

      let result;

      if(isWallet){

        result = await api(
          "/api/wallet/transfer",
          "POST",
          {
            walletId:payment.walletId,
            amount,
            description:$("transferNote").value.trim(),
            method:payment.method,
            requestId:payment.requestId,
            confirmed:true
          }
        );

      }else{

        result = await api(
          "/api/payment/confirm",
          "POST",
          {
            paymentId:payment.id,
            method:payment.method,
            confirmed:true
          }
        );
      }

      updateWallet(result.wallet);

      closePayment(true);

      showSuccess(result);

    }finally{

      paymentProcessing = false;
    }
  });
}

function closePayment(force=false){

  if(paymentProcessing && !force){

    toast("Payment is processing.");

    return;
  }

  selectedPayment = null;

  $("paymentOverlay").classList.add("hidden");
}

// ========================================
// TRANSACTION HISTORY
// ========================================

function renderTransactions(list,items){

  list.replaceChildren();

  if(!items.length){

    list.textContent = "No transactions found.";

    return;
  }

  items.forEach(tx=>{

    const row = document.createElement("div");

    row.className = "transaction";
    row.tabIndex = 0;
    row.setAttribute("role","button");

    const icon = document.createElement("div");

    icon.className = "transaction-icon";

    icon.textContent =
      tx.type==="sent"?"↑":
      tx.type==="received"?"↓":"+";

    const info = document.createElement("div");

    info.className = "transaction-info";

    const title = document.createElement("strong");

    title.textContent =
      tx.type==="sent"
        ?`Paid ${tx.recipient}`
        :tx.type==="received"
          ?`From ${tx.sender}`
          :methodName(tx.method);

    const date = document.createElement("div");

    date.className = "muted";

    date.textContent =
      methodName(tx.method)+" · "+
      new Date(tx.date).toLocaleDateString();

    info.append(title,date);

    const amount = document.createElement("strong");

    amount.className =
      tx.type==="sent"?"":"green";

    amount.textContent =
      (tx.type==="sent"?"−":"+")+money(tx.amount);

    row.append(icon,info,amount);

    row.onclick = ()=>openReceipt(tx.id);

    row.onkeydown = event=>{

      if(event.key==="Enter" || event.key===" "){

        event.preventDefault();

        openReceipt(tx.id);
      }
    };

    list.appendChild(row);
  });
}

async function loadHistory(){

  const generation = ++historyGeneration;

  const params = new URLSearchParams({
    search:$("historySearch").value,
    type:$("historyType").value,
    method:$("historyMethod").value
  });

  try{

    const data = await api(`/api/transactions?${params}`);

    if(generation!==historyGeneration)return;

    renderTransactions($("historyList"),data);

  }catch(error){

    toast(error.message);
  }
}

$("historySearch").addEventListener("input",()=>{

  clearTimeout(historyTimer);

  historyTimer = setTimeout(loadHistory,350);
});

$("historyType").addEventListener("change",loadHistory);
$("historyMethod").addEventListener("change",loadHistory);

// ========================================
// RECEIPTS
// ========================================

function receiptLine(label,value){

  const row = document.createElement("div");
  row.className = "receipt-line";

  const key = document.createElement("span");
  key.className = "muted";
  key.textContent = label;

  const text = document.createElement("span");
  text.textContent = String(value);

  row.append(key,text);

  return row;
}

async function openReceipt(id){

  try{

    currentReceipt = await api(
      `/api/transactions/${encodeURIComponent(id)}`
    );

    const tx = currentReceipt;

    $("receiptAmount").textContent = money(tx.amount);

    const details = $("receiptDetails");

    details.replaceChildren();

    const fields = [
      ["Status",tx.status],
      ["Type",tx.type],
      ["Date",new Date(tx.date).toLocaleString()],
      ["Reference",tx.reference],
      ["Method",methodName(tx.method)],
      ["Currency","DEMO USD"]
    ];

    if(tx.sender)fields.push(["Sender",tx.sender]);
    if(tx.recipient)fields.push(["Recipient",tx.recipient]);
    if(tx.description)fields.push(["Description",tx.description]);
    if(tx.network)fields.push(["Network",tx.network]);
    if(tx.cardLast4)fields.push(["Demo card ending",tx.cardLast4]);

    if(tx.type==="topup"){
      fields.push(["Real card charge","None"]);
    }

    fields.forEach(([label,value])=>{

      details.appendChild(receiptLine(label,value));
    });

    $("receiptOverlay").classList.remove("hidden");

  }catch(error){

    toast(error.message);
  }
}

function closeReceipt(){

  currentReceipt = null;

  $("receiptOverlay").classList.add("hidden");
}

function copyReceipt(){

  if(!currentReceipt)return;

  const tx = currentReceipt;

  copyText([
    "GOLDENPAY SANDBOX",
    `Amount: ${money(tx.amount)} DEMO USD`,
    `Status: ${tx.status}`,
    `Reference: ${tx.reference}`,
    `Method: ${methodName(tx.method)}`,
    `Date: ${new Date(tx.date).toLocaleString()}`,
    `Sender: ${tx.sender || "—"}`,
    `Recipient: ${tx.recipient || "—"}`,
    "Fictional transaction. No monetary value."
  ].join("\n"));
}

// ========================================
// ANALYTICS
// ========================================

async function loadStats(){

  try{

    const stats = await api("/api/wallet/stats");

    $("statsSent").textContent = money(stats.totalSent);
    $("statsReceived").textContent = money(stats.totalReceived);
    $("statsFunded").textContent = money(stats.totalFunded);
    $("statsContactless").textContent = money(stats.contactlessFunded);
    $("statsCount").textContent = stats.transactionCount;
    $("statsCards").textContent = stats.activeCards;

    const chart = $("dailyChart");

    chart.replaceChildren();

    if(!stats.daily.length){

      chart.textContent = "No transaction activity yet.";
    }

    const maximum = Math.max(
      1,
      ...stats.daily.flatMap(
        day=>[day.sent,day.received,day.funded]
      )
    );

    stats.daily.forEach(day=>{

      const row = document.createElement("div");
      row.className = "chart-row";

      const label = document.createElement("div");
      label.className = "muted";
      label.textContent = day.date;

      row.appendChild(label);

      [
        ["Sent",day.sent,""],
        ["Received",day.received,"received"],
        ["Funded",day.funded,"received"]
      ].forEach(([name,value,style])=>{

        const text = document.createElement("div");
        text.className = "muted";
        text.textContent = `${name}: ${money(value)}`;

        const track = document.createElement("div");
        track.className = "chart-track";

        const bar = document.createElement("div");
        bar.className = `chart-bar ${style}`;

        bar.style.width =
          `${Number(value || 0)/maximum*100}%`;

        track.appendChild(bar);

        row.append(text,track);
      });

      chart.appendChild(row);
    });

    const methods = $("methodStats");

    methods.replaceChildren();

    const entries = Object.entries(stats.methods);

    if(!entries.length){

      methods.textContent = "No payment methods used.";
    }

    entries.forEach(([method,count])=>{

      methods.appendChild(receiptLine(
        methodName(method),
        `${count} transactions`
      ));
    });

  }catch(error){

    toast(error.message);
  }
}

// ========================================
// SOCKET.IO LIVE UPDATES
// ========================================

function connectSocket(){

  if(socket)socket.disconnect();

  socket = io({auth:{token}});

  socket.on("connect",()=>{

    $("connection").textContent =
      "● Live connection";
  });

  socket.on("disconnect",()=>{

    $("connection").textContent =
      "Reconnecting...";
  });

  socket.on("connect_error",()=>{

    $("connection").textContent =
      "Connection unavailable";
  });

  socket.on("wallet:update",updateWallet);

  socket.on("tap:waiting",data=>{

    if(activeRequest?.id!==data.paymentId)return;

    $("receiverMatched").classList.remove("hidden");

    $("receiverPayerName").textContent =
      `${data.payer} · ${money(data.amount)}`;

    $("receiveStatus").textContent =
      "Contactless payer ready";

    $("receiveDetails").textContent =
      "Waiting for demo payment.";
  });

  socket.on("tap:cancelled",data=>{

    if(activeTap?.tapId===data.tapId){

      resetTap();

      toast("Contactless session ended.");
    }

    if(activeRequest?.id===data.paymentId){

      resetReceiverStatus();
    }
  });

  socket.on("tap:failed",data=>{

    if(activeTap?.tapId===data.tapId){

      resetTap();

      toast(data.error);
    }
  });

  socket.on("topup:cancelled",data=>{

    if(activeTopup?.topupId===data.topupId){

      resetTopup();

      toast("Funding session ended.");
    }
  });

  socket.on("topup:completed",data=>{

    if(data.wallet)updateWallet(data.wallet);

    if(activeTopup?.topupId===data.topupId){

      resetTopup();

      $("contactlessAmount").value = "";
    }

    showSuccess(data);
  });

  socket.on("payment:expired",data=>{

    if(activeRequest?.id===data.paymentId){

      resetTerminal();

      toast("Payment request expired.");
    }

    if(currentPage==="receive")loadRequests();
  });

  socket.on("payment:cancelled",data=>{

    if(activeRequest?.id===data.paymentId){

      resetTerminal();
    }
  });

  socket.on("payment:completed",data=>{

    if(activeRequest?.id===data.paymentId){

      resetTerminal();
    }

    if(activeTap?.paymentId===data.paymentId){

      resetTap();
    }

    if(selectedPayment?.id===data.paymentId){

      closePayment(true);
    }

    if(currentPage==="receive")loadRequests();

    showSuccess(data);
  });
}

// ========================================
// PROFILE
// ========================================

function saveProfile(){

  busy($("saveProfileButton"),async()=>{

    const result = await api(
      "/api/wallet/profile",
      "POST",
      {name:$("profileName").value.trim()}
    );

    updateWallet(result.wallet);

    toast("Profile updated.");
  });
}

// ========================================
// AUDIO ENGINE
// ========================================

function unlockAudio(){

  try{

    const Audio = window.AudioContext ||
      window.webkitAudioContext;

    if(!Audio)return;

    if(!audioContext){

      audioContext = new Audio();
    }

    if(audioContext.state==="suspended"){

      audioContext.resume().catch(()=>{});
    }

  }catch{}
}

document.addEventListener(
  "pointerdown",
  unlockAudio,
  {passive:true}
);

// ========================================
// ORIGINAL SUCCESS CHIME
// ========================================

function playSuccessSound(){

  try{

    if(!audioContext ||
      audioContext.state!=="running")return;

    const notes = [
      {frequency:523.25,time:0},
      {frequency:659.25,time:.14},
      {frequency:783.99,time:.28},
      {frequency:1046.50,time:.44}
    ];

    const base = audioContext.currentTime;

    notes.forEach(note=>{

      const oscillator =
        audioContext.createOscillator();

      const gain =
        audioContext.createGain();

      const start = base+note.time;

      oscillator.type = "sine";

      oscillator.frequency.value =
        note.frequency;

      gain.gain.setValueAtTime(.001,start);

      gain.gain.exponentialRampToValueAtTime(
        .18,start+.025
      );

      gain.gain.exponentialRampToValueAtTime(
        .001,start+.55
      );

      oscillator.connect(gain);

      gain.connect(audioContext.destination);

      oscillator.start(start);
      oscillator.stop(start+.57);
    });

  }catch{}
}

// ========================================
// SOUND AND VIBRATION
// ========================================

function paymentFeedback(){

  try{

    if("vibrate" in navigator){

      navigator.vibrate(2000);
    }

  }catch{}

  playSuccessSound();
}

function testFeedback(){

  unlockAudio();

  paymentFeedback();

  toast("Testing success feedback.");
}

// ========================================
// GREEN SUCCESS SCREEN
// ========================================

function showSuccess(data){

  const id = data.paymentId || data.receipt?.id;

  if(id && completed.has(id))return;

  if(id)completed.add(id);

  closeScanner();
  closePersonalQR();
  closePayment(true);
  closeReceipt();

  const isTopup = data.role==="topup";

  const isReceived = data.role==="merchant";

  $("successTitle").textContent =
    isTopup
      ?"Top-up successful"
      :isReceived
        ?"Payment received"
        :"Payment approved";

  $("successAmount").textContent =
    (isTopup || isReceived?"+":"")+money(data.amount);

  $("successMessage").textContent =
    isTopup
      ?"Fictional funds added to your wallet"
      :"Successful fictional transaction";

  $("successReference").textContent =
    `Reference: ${String(data.reference || "").slice(0,12)}`;

  $("successOverlay").classList.remove("hidden");

  paymentFeedback();
}

function closeSuccess(){

  $("successOverlay").classList.add("hidden");

  showPage("home");
}

// ========================================
// BACKGROUND CLEANUP
// ========================================

document.addEventListener("visibilitychange",()=>{

  if(document.hidden){

    closeScanner();
    stopNFC();
    stopTopupScanner();

    if(activeTap && !tapProcessing){

      cancelTap(true);
    }

    if(activeTopup && !topupProcessing){

      cancelTopup(true);
    }
  }
});

window.addEventListener("pagehide",()=>{

  stopCamera();
  stopNFC();
  stopTopupScanner();
});

// ========================================
// LOGOUT
// ========================================

async function logout(){

  if(!confirm("Sign out of this demo wallet?"))return;

  if(paymentProcessing || tapProcessing ||
    topupProcessing){

    toast("Wait for the current transaction.");

    return;
  }

  if(activeTap)await cancelTap(true);

  if(activeTopup)await cancelTopup(true);

  if(activeRequest){

    try{

      await api(
        "/api/payment/cancel",
        "POST",
        {paymentId:activeRequest.id}
      );

    }catch{}
  }

  try{

    await api("/api/logout","POST");

  }catch{}

  socket?.disconnect();

  closeScanner();
  stopNFC();
  stopTopupScanner();

  clearInterval(countdownTimer);
  clearInterval(tapTimer);
  clearInterval(topupTimer);

  localStorage.removeItem("goldenpay_token");

  localStorage.removeItem("goldenpay_wallet_cache");

  location.href = "/";
}

// ========================================
// INITIALIZATION
// ========================================

async function initialize(){

  if(!token){

    $("registration").classList.remove("hidden");

    return;
  }

  try{

    const data = await api("/api/wallet");

    enterWallet(data);

  }catch(error){

    if(error.status===401){

      localStorage.removeItem("goldenpay_token");

      localStorage.removeItem("goldenpay_wallet_cache");

      token = null;

      $("registration").classList.remove("hidden");

    }else{

      toast("Server unavailable. Refresh to retry.");
    }
  }
}

initialize();

</script>

</body>
</html>
