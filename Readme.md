🌿 Smart Plant Watering System (Version 2.0)

ระบบวัดความชื้นดินและรดน้ำอัตโนมัติผ่านแอปพลิเคชัน (Enhanced Edition)

โปรเจกต์นี้เป็นการพัฒนาระบบ IoT สำหรับดูแลต้นไม้ โดยใช้ ESP32 เป็นศูนย์กลางในการประมวลผลเซ็นเซอร์วัดความชื้นดินและสภาพอากาศ พร้อมระบบควบคุมปั๊มน้ำอัตโนมัติ ข้อมูลทั้งหมดจะถูกซิงค์ขึ้น Firebase Realtime Database และแสดงผลผ่าน Web Dashboard (React) แบบ Real-time

🏗 สถาปัตยกรรมระบบ (System Architecture)

ระบบประกอบด้วย 3 ส่วนหลัก:

Hardware (Edge): ESP32 อ่านค่าจากเซ็นเซอร์ (ดิน, อุณหภูมิ, ความชื้น) และควบคุม Relay

Cloud Backend: Firebase Realtime Database ทำหน้าที่เป็นตัวกลางรับส่งข้อมูล (State Management)

Frontend Application: Web Dashboard สร้างด้วย React (รองรับ Dark/Light Mode) สำหรับ Monitor และควบคุมโหมดการรดน้ำ

✨ ฟีเจอร์หลัก (Key Features)

🌱 Real-time Monitoring: ติดตามค่าความชื้นดิน (0-100%), อุณหภูมิ (°C) และความชื้นอากาศ (%) แบบเรียลไทม์

💧 Auto & Manual Mode: - Auto: รดน้ำอัตโนมัติเมื่อความชื้นดินต่ำกว่าเกณฑ์ (Threshold) ที่กำหนด

Manual: สั่งเปิด-ปิดปั๊มน้ำได้เองผ่าน Web Dashboard

🌗 Adaptive UI: Web Dashboard รองรับ Dark Mode และ Light Mode อย่างสมบูรณ์

⚡ Low Latency: ส่งคำสั่งจากหน้าเว็บไปยังปั๊มน้ำด้วยความหน่วงต่ำกว่า 500ms ผ่าน Firebase WebSocket

🛠️ เทคโนโลยีที่ใช้ (Tech Stack)

💻 ฮาร์ดแวร์ (Hardware)

ไมโครคอนโทรลเลอร์: ESP32

เซ็นเซอร์: Capacitive Soil Moisture Sensor, DHT22 (อุณหภูมิ/ความชื้นอากาศ)

แอคทูเอเตอร์: Relay Module 1-Channel, Water Pump 12V DC

🌐 ซอฟต์แวร์ (Software & Cloud)

Firmware: C++ (Arduino IDE)

Backend/Cloud: Firebase Realtime Database

Web Frontend: React.js (พร้อม CSS Custom Design)

Deployment: Google Cloud Run / Docker

📂 โครงสร้างโปรเจกต์ (Project Structure)

smart-plant-system/
├── hardware/
│   └── SmartPlant_ESP32/       # Source Code สำหรับ ESP32 (Arduino IDE)
│       ├── SmartPlant_ESP32.ino
│       └── config.h            # ใส่ข้อมูล WiFi และ Firebase (Git Ignored)
├── web-dashboard/              # React Web Dashboard App
│   ├── src/                    # โค้ด UI / Components
│   ├── package.json
│   └── Dockerfile              # สำหรับ Deploy ขึ้น Cloud Run
├── docs/                       # เอกสารรายงานและคู่มือ
└── README.md



🚀 การติดตั้งและใช้งาน (Getting Started)

1. ส่วนฮาร์ดแวร์ (ESP32)

ติดตั้ง Arduino IDE และเพิ่มบอร์ด ESP32

ติดตั้ง Library: WiFi.h, FirebaseESP32 (โดย mobizt), DHT sensor library

คัดลอกไฟล์ config_template.h เป็น config.h และตั้งค่า:

#define WIFI_SSID "ชื่อ WiFi"
#define WIFI_PASSWORD "รหัสผ่าน WiFi"
#define FIREBASE_HOST "โปรเจกต์.firebaseio.com"
#define FIREBASE_AUTH "Database_Secret"



อัปโหลดโค้ดเข้าสู่ ESP32

2. ส่วน Web Dashboard (React)

เข้าไปที่โฟลเดอร์ Web Dashboard: cd web-dashboard

ติดตั้ง Dependencies:

npm install



รันเซิร์ฟเวอร์จำลองเพื่อทดสอบ:

npm run dev



👨‍💻 ผู้จัดทำ (Author)

นายณัฐพัฒน์ อ่อนนวล (รหัสนักศึกษา: 68319100006)

ระดับชั้น: ประกาศนียบัตรวิชาชีพชั้นสูง (ปวส.)

สาขาวิชา: เทคโนโลยีธุรกิจดิจิทัล

สถาบัน: วิทยาลัยเทคนิคเชียงคำ

ครูที่ปรึกษา: กันตภณ วาวงศ์มูล (ปีการศึกษา 2568)

หมายเหตุ: โปรเจกต์นี้เป็นส่วนหนึ่งของการศึกษาและพัฒนาทักษะด้าน IoT และ Digital Business Technology