# 🛠️ คู่มือปฏิบัติการส่งมอบร้านใหม่, Meta/LINE Webhook & แก้เหตุฉุกเฉิน (Superadmin Playbook)

> เอกสารภาคสนามคู่กับ [Founder_Operations_Guide.md](../../Founder_Operations_Guide.md) — ใช้ตอนส่งมอบเครื่อง/ร้านใหม่ให้ลูกค้า, เชื่อม Webhook จริง และแก้ปัญหาเร่งด่วนหน้าร้าน

---

## 1. เช็กลิสต์ 4 ด่านก่อนส่งมอบ Production (`4003` & `.exe`)
- [ ] **ด่านที่ 1 (Clean-Room & Secrets):** ตรวจว่าไม่มี API Key จริง, รหัสส่วนตัว หรือคีย์สาธิต 3 รุ่นหลุดไปให้ลูกค้าใน Production `4003`
- [ ] **ด่านที่ 2 (Default PIN):** ตรวจ `ADMIN_PIN` ใน `.env` ต้องไม่ใช่ `123456` (ตัว `OmniFlow-Launcher.bat` สุ่มให้ใหม่อัตโนมัติแล้ว)
- [ ] **ด่านที่ 3 (Offline Test):** ทดสอบตัดเน็ตแล้วเปิดดูคลังสินค้าและ Local AI ยังทำงานได้
- [ ] **ด่านที่ 4 (Client Guides):** ส่งมอบเฉพาะ `User_Testing_Guide.md`, `User_Testing_Guide1.md` และ `docs/guides/client-v2-buttons.md` *(ห้ามส่ง `Founder_Operations_Guide.md`)*

---

## 2. ยุทธวิธีส่งมอบและปรับแต่งแบรนด์ร้านใหม่ใน 3 นาที (Zero-Code UI)
1. **เตรียมข้อมูลร้านใหม่:** ชื่อร้าน, โลโก้, ที่อยู่, เบอร์โทร, Tax ID, เลขบัญชีธนาคาร, คำลงท้ายบอท (`ครับ`/`ค่ะ`), และสิทธิ์ Meta/LINE
2. **กรอกผ่านหน้าเว็บ:** เข้า `http://127.0.0.1:4003/` ➔ กด **`⚙️ ตั้งค่าระบบ`** ➔ หมวด **โปรไฟล์ & ข้อมูลร้านค้า** ➔ กรอกแล้วกด **`Save & Sync`**
3. **ใส่คีย์ AI:** เข้าหมวด **🧠 สมอง AI & โมเดล** ➔ วาง API Key ➔ กด **`ทดสอบเชื่อมต่อ`** ➔ กด **`บันทึก`**
4. **ตั้งค่า LINE OA (กันบอทตีกัน):** ให้ร้านเข้า `chat.line.biz` ➔ Settings ➔ Response mode ➔ เลือก **Bot** และปรับ **Auto-response messages = ปิด (Disabled) 100%**

---

## 3. เชื่อมต่อ Meta & LINE Webhook เชิงลึก
1. **Facebook Messenger (Never-Expiring Token):**
   - เข้า `developers.facebook.com` ➔ Tools ➔ Graph API Explorer ➔ เลือกเพจ + เพิ่มสิทธิ์ `pages_show_list`, `pages_read_engagement`, `pages_manage_metadata`, `pages_messaging`
   - กด **Generate Access Token** ➔ เปิดใน **Access Token Debugger** ➔ กด **Extend Access Token**
   - ในเมนู **Messenger ➔ Webhooks**: ใส่ Callback URL `https://<โดเมน>/webhook/facebook` + Verify Token ➔ กด **Verify and Save** ➔ กด **Subscribe** หัวข้อ `messages` และ `messaging_postbacks`
2. **LINE Developers:**
   - เข้า `developers.line.biz` ➔ Messaging API ➔ ออก **Channel access token (long-lived)**
   - วาง Webhook URL `https://<โดเมน>/webhook/line` ➔ กด **`Verify`** ให้ขึ้นเขียว ➔ เปิดสวิตช์ **`Use webhook`**

---

## 4. รับมือเหตุขัดข้องฉุกเฉินหน้าร้าน (Field RCA)
1. **บอทเงียบไม่ตอบ:**
   - เช็กสวิตช์เปิด/ปิดบอทบน Dashboard ➔ เช็กเครดิต API Key (Groq / Gemini / OpenAI) ➔ เช็ก Cloudflare Tunnel / Webhook URL
2. **บอทตอบซ้ำ:** ระบบมี Fast HTTP 200 ACK (< 500ms) + `seen_event_ids` กัน Webhook Retry จาก Meta/LINE แล้ว
3. **แอดมินคุยแทนบอท (`Human Takeover`):** แอดมินตอบเองบอทพักอัตโนมัติ 30 นาที; พิมพ์ **`#bot`** หรือ **`#บอท`** เพื่อปลุกบอทกลับทันทีใน 1 วินาที
4. **ย้ายเครื่องด่วน (Zero-Docker):** เครื่องใหม่ต้องมี Node.js v22+ (หรือใช้ตัว Portable `OmniFlow-Launcher.bat`) ➔ ก๊อปปี้โฟลเดอร์ `gateway/data/` (SQLite `.db` และ `.json`) ไปวางทับ ➔ เปิดใช้งานต่อได้ 100%

---

## 5. คลังโค้ด GitHub (Private & Public OTA)
- **Private Source Repo:** `cirrus2026-dev/AI-Stack-Sandbox` (`master`) — `.gitignore` กัน `gateway/data/`, `build/`, `Founder_Operations_Guide.md` เรียบร้อย
- **Public OTA Release Repo:** `cirrus2026-dev/omniflow-ota-releases` — เก็บเฉพาะแพตช์ `.zip` และ `manifest.json` (ไม่เปิดเผยซอร์สโค้ดส่วนตัว)
