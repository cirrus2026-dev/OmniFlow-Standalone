# OmniFlow Standalone

> 🌐 **Language:** **English** | [🇹🇭 ภาษาไทย (Thai)](./README.th.md)

**Omnichannel AI Sales & Smart Operations** — An on-premise AI sales assistant and unified inbox for 20+ messaging channels (LINE, Facebook, WhatsApp, TikTok, Shopee, Lazada, Instagram, Telegram, Web Chat, Email, and more), featuring deterministic price calculation, inventory & catalog sync, order/Kanban CRM, and a visual Flow Builder running 100% on your own machine.

---

## ✨ Key Highlights
- **100% Data Privacy (On-Premise):** Customer chats, orders, and product databases stay on your own Windows PC or private VPS.
- **Unlimited AI Chat (BYOK / Local AI):** Connect your own Cloud API keys (Gemini, Groq, OpenAI, Claude, DeepSeek, OpenRouter) or run **Local AI via Ollama** with zero per-message markup.
- **Deterministic Math & Price Guard:** Built-in calculation engine prevents LLM math hallucinations on area/unit/wholesale pricing.
- **Flat-Rate Team Seats:** Included admin seats per tier without per-agent fees (`Starter: 5`, `Pro: 15`, `Enterprise: Unlimited`).
- **1-Click OTA Updates:** Built-in signed update engine with automatic `.bak` backups and healthcheck auto-rollback.

---

## 🎁 Beta Tester Program & Pricing
- **Standard Free Trial:** `14 days` (`free_trial`) — full feature evaluation.
- **Beta Tester Early-Bird Access:** **`180 days` (`free_6m`)** — open for early-adopter shops to test in real operations and submit feedback via the in-app bug/feedback reporter.
- **Paid Plans:**
  - **Starter:** `฿1,490 / month` (1 shop, 5 admin seats)
  - **Pro (Most Popular):** `฿2,990 / month` (up to 5 shops, 15 admin seats)
  - **Enterprise:** `฿5,990 / month` (unlimited shops & admin seats)
  - *Annual billing saves **25% (3 months free)**.*

---

## 📦 Quick Installation (1-Click Ready)

### Option 1: Windows 1-Click Launcher (Recommended)
1. Download and extract the ZIP (or `git clone`).
2. Double-click **`Start-OmniFlow.bat`** in the root folder (or `installer/OmniFlow-Launcher.bat`).
   - It automatically checks Node.js, installs dependencies, generates local security keys, and opens **`http://127.0.0.1:4003`** in your browser.

### Option 2: Docker (For Server / VPS)
```bash
cd gateway
docker compose up -d --build
```
Then open **`http://127.0.0.1:4003`** in your browser.

---

## 🚀 Getting Started (From Signup to Live Sales)

### 1. Create Account / Sign In (First-Run Gate)
On first launch, you will see 3 tabs:
1. **Sign Up (First Time):** Choose **`Beta Tester 180 Days (free_6m)`** (from standard 14 days) or **`Standard Trial (free_trial)`** ➔ Enter shop name, full name, email, phone, password ($\ge 6$ characters) ➔ Accept Terms & B2B DPA ➔ Click **`Register & Activate`**.
2. **Email Sign In:** For existing accounts, enter email + password ➔ Click **`Sign In to OmniFlow`**.
3. **License Key:** Enter your Product License Key + shop name ➔ Click **`Activate License Key`**.
   - *Licenses enforce **1 Account / 1 Key = 1 Online Machine**; logging in on a new machine signs out the previous one.*

### 2. Install a Business Preset (Bot Brain & Tools)
1. Click **`System Settings`** (top right) ➔ Select **`Business Presets`**.
2. Choose the preset matching your store (e.g., **`Cut-to-Size Construction Materials`**).
3. For inventory, select **`Keep existing catalog (Recommended)`**.
4. Click **`Install & Activate Preset`** to load the Master System Prompt and calculation/lookup tools automatically.

### 3. Connect Your AI Brain
1. In **`System Settings`**, open the **`AI Brain`** tab.
2. Choose your provider (**Cloud API**: Gemini, Groq, OpenAI, Claude, DeepSeek, OpenRouter, or **Local AI**: Ollama).
3. Paste your **API Key** (or scan local Ollama models) and select a model.
4. Customize your store context & policies in plain language.
5. Click **`Test Connection`** ➔ Once green, click **`Save All Settings`**.

### 4. Add Products & Pricing
1. Open **`Catalog & Pricing`**.
2. Add products (name, retail/wholesale price, unit, images) or import from file.
3. Click **`Sync Catalog`** so the AI immediately recognizes your latest items and images.

### 5. Connect Messaging Channels (LINE / Facebook / WhatsApp, etc.)
1. Go to **`System Settings`** ➔ **`Channels`**.
2. Select your platform ➔ Toggle **`Enabled`**.
3. Enter your **Channel ID / Secret / Access Token** and click **`Save All Settings`**.
4. Copy the generated **Webhook URL** into your platform developer console *(requires a public HTTPS URL / tunnel for external webhooks)*.

### 6. Test in Chat Simulator Before Going Live
1. Open **`Unified Inbox`** ➔ Click **`Chat Simulator`**.
2. Ask for prices, product photos, or area/quantity calculations.
3. Once the bot quotes prices and pulls catalog images accurately, you are ready for live customer chats.

---

## 🔄 Updating (1-Click OTA Update)
- Open **`System Settings`** ➔ **`Updates & Backup (OTA)`** ➔ Click **`Check for Updates`** to install new releases safely without affecting your store data or SQLite database.
