# SauceDemo – Test Cases

ระบบที่ทดสอบ: https://www.saucedemo.com
เครื่องมือ: Playwright + TypeScript
รหัสผ่านทุก user: `secret_sauce`

## วิธีอ่านตาราง

- **Priority**: High = ต้องผ่านก่อน release, Medium = สำคัญรอง, Low = มีไว้ครบถ้วน
- **Tag**: `@smoke` = เคสสั้น รันทุกครั้งที่ push / `@regression` = รันชุดเต็ม
- **Automation hint**: ใบ้ locator หรือ assertion ที่ควรใช้ (เว็บนี้มี attribute `data-test` ทุกจุดสำคัญ)

> **Tip:** ใส่ `use: { testIdAttribute: 'data-test' }` ใน `playwright.config.ts` แล้วใช้ `page.getByTestId('username')` ได้เลย

## Test Data

| User | พฤติกรรม |
|---|---|
| `standard_user` | ใช้งานได้ปกติ |
| `locked_out_user` | ถูกล็อก ล็อกอินไม่ได้ |
| `problem_user` | รูปสินค้าผิด / บางปุ่มทำงานผิด |
| `performance_glitch_user` | ล็อกอินช้า (ประมาณ 5 วินาที) |
| `error_user` | บางขั้นตอนเกิด error |
| `visual_user` | หน้าตาเพี้ยน (ใช้ฝึก visual test) |

---

## Module 1: Authentication (AUTH)

| TC ID | Priority | Tag | Title | Precondition | Steps | Expected Result | Automation hint |
|---|---|---|---|---|---|---|---|
| TC-UI-AUTH-01 | High | @smoke | ล็อกอินสำเร็จด้วย standard_user | อยู่หน้า Login | 1. กรอก `standard_user` 2. กรอก `secret_sauce` 3. กด Login | ไปหน้า `/inventory.html` และเห็นหัวข้อ "Products" | `toHaveURL(/inventory\.html/)`, `getByTestId('title')` |
| TC-UI-AUTH-02 | High | @smoke | ล็อกอินด้วย user ที่ถูกล็อก | อยู่หน้า Login | 1. กรอก `locked_out_user` 2. กรอก `secret_sauce` 3. กด Login | แสดง error `Epic sadface: Sorry, this user has been locked out.` และยังอยู่หน้า Login | `getByTestId('error')` + `toHaveText(...)` |
| TC-UI-AUTH-03 | High | @regression | รหัสผ่านผิด | อยู่หน้า Login | 1. กรอก `standard_user` 2. กรอก `wrong_password` 3. กด Login | แสดง error `Epic sadface: Username and password do not match any user in this service` | `toContainText('do not match')` |
| TC-UI-AUTH-04 | Medium | @regression | ไม่กรอก Username | อยู่หน้า Login | 1. เว้นว่าง Username 2. กรอก `secret_sauce` 3. กด Login | แสดง error `Epic sadface: Username is required` | |
| TC-UI-AUTH-05 | Medium | @regression | ไม่กรอก Password | อยู่หน้า Login | 1. กรอก `standard_user` 2. เว้นว่าง Password 3. กด Login | แสดง error `Epic sadface: Password is required` | |
| TC-UI-AUTH-06 | High | @smoke | ออกจากระบบ | ล็อกอินด้วย standard_user แล้ว | 1. กดเมนู ☰ มุมซ้ายบน 2. กด Logout | กลับไปหน้า Login (URL หลัก) และเห็นปุ่ม Login | `#react-burger-menu-btn`, `#logout_sidebar_link` |
| TC-UI-AUTH-07 | High | @regression | เข้าหน้าสินค้าโดยไม่ล็อกอิน | ยังไม่ได้ล็อกอิน | 1. เปิด `https://www.saucedemo.com/inventory.html` ตรง ๆ | ถูกส่งกลับหน้า Login และแสดง error `Epic sadface: You can only access '/inventory.html' when you are logged in.` | ฝึก test แบบ security พื้นฐาน |
| TC-UI-AUTH-08 | Low | @regression | ล็อกอินด้วย user ที่ช้า | อยู่หน้า Login | 1. กรอก `performance_glitch_user` 2. กรอก `secret_sauce` 3. กด Login | เข้าหน้า `/inventory.html` ได้ แม้ช้ากว่าปกติ | ฝึกเรื่อง timeout: ดูว่า auto-wait ของ Playwright รอทันไหม |

## Module 2: Inventory / Products (INV)

| TC ID | Priority | Tag | Title | Precondition | Steps | Expected Result | Automation hint |
|---|---|---|---|---|---|---|---|
| TC-UI-INV-01 | High | @smoke | แสดงรายการสินค้าครบ | ล็อกอินด้วย standard_user | 1. ดูหน้า Products | มีสินค้า 6 รายการ แต่ละรายการมีชื่อ ราคา และปุ่ม Add to cart | `getByTestId('inventory-item')` + `toHaveCount(6)` |
| TC-UI-INV-02 | Medium | @regression | เรียงชื่อ Z → A | ล็อกอินแล้ว | 1. เลือก dropdown เรียงลำดับเป็น "Name (Z to A)" | สินค้าตัวแรกคือ "Test.allTheThings() T-Shirt (Red)" | `getByTestId('product-sort-container')` + `selectOption('za')` |
| TC-UI-INV-03 | Medium | @regression | เรียงราคาต่ำ → สูง | ล็อกอินแล้ว | 1. เลือก "Price (low to high)" | ราคาเรียงจากน้อยไปมาก (ตัวแรก $7.99) | ฝึกดึงราคาทั้งหมดด้วย `allTextContents()` แล้วเทียบกับ array ที่เรียงแล้ว |
| TC-UI-INV-04 | Medium | @regression | เรียงราคาสูง → ต่ำ | ล็อกอินแล้ว | 1. เลือก "Price (high to low)" | ราคาเรียงจากมากไปน้อย (ตัวแรก $49.99) | ใช้วิธีเดียวกับ INV-03 |
| TC-UI-INV-05 | Medium | @regression | เปิดหน้ารายละเอียดสินค้า | ล็อกอินแล้ว | 1. กดชื่อ "Sauce Labs Backpack" | ไปหน้ารายละเอียด เห็นชื่อ ราคา $29.99 และปุ่ม "Back to products" | `toHaveURL(/inventory-item\.html/)` |

## Module 3: Cart (CART)

| TC ID | Priority | Tag | Title | Precondition | Steps | Expected Result | Automation hint |
|---|---|---|---|---|---|---|---|
| TC-UI-CART-01 | High | @smoke | เพิ่มสินค้าลงตะกร้า | ล็อกอินแล้ว | 1. กด Add to cart ที่ "Sauce Labs Backpack" | ไอคอนตะกร้าแสดงเลข 1 และปุ่มเปลี่ยนเป็น "Remove" | `getByTestId('add-to-cart-sauce-labs-backpack')`, `getByTestId('shopping-cart-badge')` |
| TC-UI-CART-02 | High | @regression | เพิ่มสินค้าหลายชิ้น | ล็อกอินแล้ว | 1. Add to cart 3 รายการ 2. กดไอคอนตะกร้า | ตะกร้าแสดงเลข 3 และหน้า Cart มีสินค้าครบ 3 รายการ | |
| TC-UI-CART-03 | Medium | @regression | ลบสินค้าจากหน้า Cart | มีสินค้า 1 ชิ้นในตะกร้า | 1. ไปหน้า Cart 2. กด Remove | สินค้าหายจากรายการ และไม่มีตัวเลขบนไอคอนตะกร้า | `toBeHidden()` / `not.toBeVisible()` |
| TC-UI-CART-04 | Medium | @regression | ตะกร้ายังอยู่หลังรีเฟรช | มีสินค้า 1 ชิ้นในตะกร้า | 1. กดรีเฟรชหน้า | ไอคอนตะกร้ายังแสดงเลข 1 | `page.reload()` |

## Module 4: Checkout (CHK)

| TC ID | Priority | Tag | Title | Precondition | Steps | Expected Result | Automation hint |
|---|---|---|---|---|---|---|---|
| TC-UI-CHK-01 | High | @smoke | สั่งซื้อสำเร็จ (E2E) | ล็อกอินแล้ว | 1. Add "Sauce Labs Backpack" 2. ไป Cart กด Checkout 3. กรอก First Name / Last Name / Postal Code 4. กด Continue 5. กด Finish | เห็นข้อความ "Thank you for your order!" ที่หน้า `/checkout-complete.html` | `getByTestId('complete-header')`; เคส E2E หลักของเว็บนี้ |
| TC-UI-CHK-02 | High | @regression | ราคารวมถูกต้อง | มี "Sauce Labs Backpack" ในตะกร้า อยู่หน้า Checkout ขั้นที่ 2 | 1. ดูส่วนสรุปราคา | Item total $29.99, Tax $2.40, Total $32.39 | ฝึกคำนวณ: tax = 8% ของ item total |
| TC-UI-CHK-03 | Medium | @regression | ไม่กรอก First Name | อยู่หน้า Checkout ขั้นที่ 1 | 1. เว้นว่างทุกช่อง 2. กด Continue | แสดง error `Error: First Name is required` | |
| TC-UI-CHK-04 | Medium | @regression | ไม่กรอก Last Name | อยู่หน้า Checkout ขั้นที่ 1 | 1. กรอก First Name 2. เว้น Last Name 3. กด Continue | แสดง error `Error: Last Name is required` | |
| TC-UI-CHK-05 | Medium | @regression | ไม่กรอก Postal Code | อยู่หน้า Checkout ขั้นที่ 1 | 1. กรอก First / Last Name 2. เว้น Postal Code 3. กด Continue | แสดง error `Error: Postal Code is required` | INV-03 ถึง CHK-05 เหมาะฝึก `test.describe` + `beforeEach` |
| TC-UI-CHK-06 | Low | @regression | ยกเลิกระหว่าง Checkout | อยู่หน้า Checkout ขั้นที่ 1 | 1. กด Cancel | กลับไปหน้า Cart และสินค้ายังอยู่ครบ | |

## Module 5: API Authentication (API-AUTH)

ระบบที่ทดสอบ: https://dummyjson.com

| TC ID | Priority | Tag | Title | Request | Expected Result |
|---|---|---|---|---|---|
| TC-API-AUTH-01 | High | @smoke | ล็อกอินสำเร็จ | `POST /auth/login` body: `emilys` / `emilyspass` | status 200, `username` = emilys, มี `accessToken` และ `refreshToken` |
| TC-API-AUTH-02 | High | @smoke | รหัสผ่านผิด | `POST /auth/login` body: `emilys` / `wrong_password` | status 400, `message` = "Invalid credentials", ไม่มี `accessToken` |

## ลำดับที่แนะนำสำหรับฝึก automate

1. **AUTH-01, AUTH-02**: เคสแรกสุด ฝึก `goto`, `fill`, `click`, `expect`
2. **AUTH-03 ถึง AUTH-05**: เคสคล้ายกัน ลองใช้ loop หรือ data-driven test
3. **AUTH-06, AUTH-07**: ฝึกเมนูและการเช็ก URL
4. **INV-01 ถึง INV-05**: ฝึก `toHaveCount`, `selectOption` และการดึงข้อมูลหลายตัวมาเทียบ
5. **CART ทั้งหมด**: เริ่มเห็นว่าต้องล็อกอินซ้ำทุกเคส ลองย้ายไปไว้ใน `beforeEach`
6. **CHK ทั้งหมด**: ถึงตอนนี้ลองทำ **Page Object Model** (`pages/LoginPage.ts`, `pages/CartPage.ts`) เพื่อลดโค้ดซ้ำ
