# SauceDemo – Test Cases
 
| | |
|---|---|
| ระบบที่ทดสอบ (UI) | https://www.saucedemo.com |
| ระบบที่ทดสอบ (API / Performance) | https://dummyjson.com |
| เครื่องมือ | Playwright + TypeScript, k6 |
| ข้อมูลเข้าสู่ระบบ | อ่านจาก environment variables (ดู `.env.example`) |
 
## Priority / Tag
 
- **Priority**: High = ต้องผ่านก่อน release · Medium = สำคัญรอง · Low = ครอบคลุมเพิ่มเติม
- **Tag**: `@smoke` = ชุดสั้น รันทุกครั้งที่ push · `@regression` = ชุดเต็ม
 
## Test Data
 
| User | พฤติกรรม |
|---|---|
| `standard_user` | ใช้งานได้ปกติ |
| `locked_out_user` | ถูกล็อก ล็อกอินไม่ได้ |
| `problem_user` | รูปสินค้าผิด / บางปุ่มทำงานผิด |
| `performance_glitch_user` | ล็อกอินช้ากว่าปกติ (ประมาณ 5 วินาที) |
| `error_user` | บางขั้นตอนเกิด error |
| `visual_user` | หน้าตาบางส่วนแสดงผลผิด |
 
รหัสผ่านของทุก user: ค่า `SAUCE_PASSWORD`
 
---
 
## Module 1: Authentication (AUTH)
 
| TC ID | Priority | Tag | Title | Precondition | Steps | Expected Result |
|---|---|---|---|---|---|---|
| TC-UI-AUTH-01 | High | @smoke | ล็อกอินสำเร็จด้วย standard_user | อยู่หน้า Login | 1. กรอก Username `standard_user` 2. กรอก Password 3. กด Login | ไปหน้า `/inventory.html` และเห็นหัวข้อ "Products" |
| TC-UI-AUTH-02 | High | @smoke | ล็อกอินด้วย user ที่ถูกล็อก | อยู่หน้า Login | 1. กรอก Username `locked_out_user` 2. กรอก Password 3. กด Login | แสดง error "Epic sadface: Sorry, this user has been locked out." และยังอยู่หน้า Login |
| TC-UI-AUTH-03 | High | @regression | รหัสผ่านผิด | อยู่หน้า Login | 1. กรอก Username `standard_user` 2. กรอก Password `wrong_password` 3. กด Login | แสดง error "Epic sadface: Username and password do not match any user in this service" และยังอยู่หน้า Login |
| TC-UI-AUTH-04 | Medium | @regression | ไม่กรอก Username | อยู่หน้า Login | 1. เว้นว่าง Username 2. กรอก Password 3. กด Login | แสดง error "Epic sadface: Username is required" และยังอยู่หน้า Login |
| TC-UI-AUTH-05 | Medium | @regression | ไม่กรอก Password | อยู่หน้า Login | 1. กรอก Username `standard_user` 2. เว้นว่าง Password 3. กด Login | แสดง error "Epic sadface: Password is required" และยังอยู่หน้า Login |
| TC-UI-AUTH-06 | High | @smoke | ออกจากระบบ | ล็อกอินด้วย `standard_user` แล้ว | 1. กดเมนู ☰ มุมซ้ายบน 2. กด Logout | กลับไปหน้า Login (`https://www.saucedemo.com/`) และเห็นปุ่ม Login |
| TC-UI-AUTH-07 | High | @regression | เข้าหน้าสินค้าโดยไม่ล็อกอิน | ยังไม่ได้ล็อกอิน | 1. เปิด `/inventory.html` โดยตรง | ถูกส่งกลับหน้า Login, แสดง error "Epic sadface: You can only access '/inventory.html' when you are logged in." และเห็นปุ่ม Login |
| TC-UI-AUTH-08 | Low | @regression | ล็อกอินด้วย user ที่ช้า | อยู่หน้า Login | 1. กรอก Username `performance_glitch_user` 2. กรอก Password 3. กด Login | ไปหน้า `/inventory.html` และเห็นหัวข้อ "Products" ภายใน 10 วินาที |
 
## Module 2: Inventory (INV)
 
| TC ID | Priority | Tag | Title | Precondition | Steps | Expected Result |
|---|---|---|---|---|---|---|
| TC-UI-INV-01 | High | @smoke | แสดงรายการสินค้าครบ | ล็อกอินด้วย `standard_user` | 1. ดูหน้า Products | มีสินค้า 6 รายการ แต่ละรายการมีชื่อ ราคา และปุ่ม Add to cart |
| TC-UI-INV-02 | Medium | @regression | เรียงชื่อ Z → A | ล็อกอินแล้ว | 1. เลือกการเรียงลำดับ "Name (Z to A)" | สินค้าทั้งหมดเรียงตามชื่อจาก Z ไป A |
| TC-UI-INV-03 | Medium | @regression | เรียงราคาต่ำ → สูง | ล็อกอินแล้ว | 1. เลือกการเรียงลำดับ "Price (low to high)" | สินค้าทั้งหมดเรียงตามราคาจากน้อยไปมาก |
| TC-UI-INV-04 | Medium | @regression | เรียงราคาสูง → ต่ำ | ล็อกอินแล้ว | 1. เลือกการเรียงลำดับ "Price (high to low)" | สินค้าทั้งหมดเรียงตามราคาจากมากไปน้อย |
| TC-UI-INV-05 | Medium | @regression | เปิดหน้ารายละเอียดสินค้า | ล็อกอินแล้ว | 1. จดชื่อและราคาของสินค้าตัวแรก 2. กดชื่อสินค้าตัวแรก | ไปหน้ารายละเอียดสินค้า (`/inventory-item.html`) เห็นปุ่ม "Back to products" และชื่อกับราคาตรงกับหน้ารายการ |
 
## Module 3: Cart (CART)
 
| TC ID | Priority | Tag | Title | Precondition | Steps | Expected Result |
|---|---|---|---|---|---|---|
| TC-UI-CART-01 | High | @smoke | เพิ่มสินค้า 1 ชิ้นลงในตะกร้า | ล็อกอินแล้ว | 1. กด Add to cart ที่ "Sauce Labs Backpack" | ปุ่มเปลี่ยนเป็น "Remove" และไอคอนตะกร้าแสดงเลข 1 |
| TC-UI-CART-02 | High | @regression | เพิ่มสินค้าหลายชิ้นลงในตะกร้า | ล็อกอินแล้ว | 1. กด Add to cart ที่ "Sauce Labs Backpack", "Sauce Labs Bike Light" และ "Sauce Labs Fleece Jacket" 2. กดไอคอนตะกร้า | ไอคอนตะกร้าแสดงเลข 3 และหน้า Cart มีสินค้า 3 รายการ |
| TC-UI-CART-03 | Medium | @regression | ลบสินค้าออกจากตะกร้า | ล็อกอินแล้ว | 1. กด Add to cart ที่ "Sauce Labs Backpack" 2. กดไอคอนตะกร้า 3. กด Remove | ไม่มีสินค้าในหน้า Cart และไม่มีตัวเลขบนไอคอนตะกร้า |
| TC-UI-CART-04 | Medium | @regression | ตะกร้ายังอยู่หลังรีเฟรชหน้า | ล็อกอินแล้ว | 1. กด Add to cart ที่ "Sauce Labs Backpack" 2. รีเฟรชหน้า | ไอคอนตะกร้ายังแสดงเลข 1 |
 
## Module 4: Checkout (CHK)
 
**Precondition ร่วมของทุกเคส:** ล็อกอินด้วย `standard_user` → เพิ่มสินค้าตัวแรกลงตะกร้า (จดชื่อและราคาไว้) → ไปหน้า Cart → กด Checkout → อยู่หน้า Checkout: Your Information (`/checkout-step-one.html`)
 
| TC ID | Priority | Tag | Title | Steps | Expected Result |
|---|---|---|---|---|---|
| TC-UI-CHK-01 | High | @smoke | สั่งซื้อสำเร็จ (E2E) | 1. กรอก First Name, Last Name, Postal Code 2. กด Continue 3. กด Finish | ไปหน้า `/checkout-complete.html` และเห็นข้อความ "Thank you for your order!" |
| TC-UI-CHK-02 | High | @regression | ราคารวมถูกต้อง | 1. กรอก First Name, Last Name, Postal Code 2. กด Continue | ไปหน้า `/checkout-step-two.html`, ชื่อสินค้าตรงกับที่เลือก, Item total = ราคาสินค้า, Tax = 8% ของ Item total (ปัดทศนิยม 2 ตำแหน่ง), Total = Item total + Tax |
| TC-UI-CHK-03 | Medium | @regression | ไม่กรอก First Name | 1. กรอก Last Name และ Postal Code 2. เว้นว่าง First Name 3. กด Continue | แสดง error "Error: First Name is required" และยังอยู่หน้า Checkout: Your Information |
| TC-UI-CHK-04 | Medium | @regression | ไม่กรอก Last Name | 1. กรอก First Name และ Postal Code 2. เว้นว่าง Last Name 3. กด Continue | แสดง error "Error: Last Name is required" และยังอยู่หน้า Checkout: Your Information |
| TC-UI-CHK-05 | Medium | @regression | ไม่กรอก Postal Code | 1. กรอก First Name และ Last Name 2. เว้นว่าง Postal Code 3. กด Continue | แสดง error "Error: Postal Code is required" และยังอยู่หน้า Checkout: Your Information |
| TC-UI-CHK-06 | Low | @regression | กด Cancel ระหว่าง Checkout | 1. กด Cancel | กลับไปหน้า Cart (`/cart.html`), ไอคอนตะกร้าแสดงเลข 1 และมีสินค้า 1 รายการ |
| TC-UI-CHK-07 | Medium | @regression | ไม่กรอกข้อมูลทุกช่อง | 1. เว้นว่างทุกช่อง 2. กด Continue | แสดง error "Error: First Name is required" และยังอยู่หน้า Checkout: Your Information |
 
## Module 5: API Authentication (API-AUTH)
 
| TC ID | Priority | Tag | Title | Request | Expected Result |
|---|---|---|---|---|---|
| TC-API-AUTH-01 | High | @smoke | ล็อกอินสำเร็จ ได้ token | `POST /auth/login` ด้วย username / password ที่ถูกต้อง | status 200, `username` ตรงกับที่ส่งไป, มี `accessToken` และ `refreshToken` |
| TC-API-AUTH-02 | High | @smoke | รหัสผ่านผิด | `POST /auth/login` ด้วย username ที่ถูกต้อง และ password `wrong_password` | status 400, `message` = "Invalid credentials" และไม่มี `accessToken` |
 
## Module 6: Performance (PERF)
 
| TC ID | Priority | Title | Load | Pass Criteria |
|---|---|---|---|---|
| TC-PERF-01 | High | Login API smoke | `POST /auth/login` · 5 virtual users · 15 วินาที · หยุด 1 วินาทีต่อรอบ | request ที่ fail = 0% · ทุก response ได้ status 200 และมี `accessToken` · p95 response time ต่ำกว่าเกณฑ์ (ค่าเริ่มต้น 1000 ms, บน CI 500 ms) |
 
---
 
## สรุปจำนวน
 
| Module | ทั้งหมด | @smoke |
|---|---|---|
| AUTH | 8 | 3 |
| INV | 5 | 1 |
| CART | 4 | 1 |
| CHK | 7 | 1 |
| API-AUTH | 2 | 2 |
| PERF | 1 | – |
| **รวม** | **27** | **8** |
 
UI test รันบน Chromium, Firefox และ WebKit
 