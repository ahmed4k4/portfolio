-- Refresh the published portfolio content from the canonical site.json.
-- Apply after 0005_publish_curated_engineering_portfolio.sql. Safe to re-run.
insert into public.site_published(site_id, content)
values ('main', $portfolio_content$
{
  "identity": {
    "name": {
      "en": "Ahmed Adel Fekry Abdelkader",
      "ar": "أحمد عادل فكري عبدالقادر"
    },
    "nickname": {
      "en": "Ahmed4k4",
      "ar": "Ahmed4k4"
    },
    "role": {
      "en": "Computer Engineering Student · Full-Stack Web Developer · Embedded Systems & IoT Developer",
      "ar": "طالب هندسة حاسبات · مطور ويب متكامل · مطور أنظمة مدمجة وإنترنت الأشياء"
    },
    "tagline": {
      "en": "Engineering connected products across web platforms, embedded firmware, IoT and robotics.",
      "ar": "أطوّر منتجات متكاملة تجمع بين منصات الويب والأنظمة المدمجة وإنترنت الأشياء والروبوتات."
    },
    "bio": {
      "en": "Computer Engineering student at Modern Academy for Engineering and Founder & Technical Lead at Archai Solutions. I work across full-stack web engineering and embedded systems: bilingual business platforms, project/team operations, secure learning systems, customer workflows and point-of-sale integrations. In embedded engineering, I develop C/C++ firmware and prototypes with Arduino, AVR/ATmega32 and ESP32, integrating sensors, actuators, motor drivers, communication protocols, wireless connectivity and PCB-oriented hardware. My focus is on complete practical systems where the interface, database, firmware and physical device work together.",
      "ar": "طالب هندسة حاسبات بالأكاديمية الحديثة للهندسة ومؤسس ومسؤول تقني في Archai Solutions. أعمل في تطوير الويب المتكامل والأنظمة المدمجة: منصات أعمال ثنائية اللغة، وإدارة المشروعات والفرق، ومنصات تعليمية آمنة، وأنظمة العملاء ونقاط البيع. وفي الأنظمة المدمجة أطور Firmware ونماذج باستخدام C/C++ وArduino وAVR/ATmega32 وESP32، مع دمج الحساسات والمشغلات ودرايفرات المحركات وبروتوكولات الاتصال والاتصال اللاسلكي وتصميم PCB. أركز على الأنظمة العملية المتكاملة التي تعمل فيها الواجهة وقاعدة البيانات والـFirmware والهاردوير معًا."
    },
    "photo": "/uploads/profile.webp",
    "email": "Ahmad4k4@gmail.com",
    "cv": "/cv/Ahmed-Adel-Fekry-Abdelkader-CV.pdf",
    "handle": "Ahmed4k4"
  },
  "theme": {
    "brand": "#36C9F2",
    "accent": "#FFAA4C",
    "font": "sans",
    "motion": "full",
    "blueprint": true,
    "mode": "dark"
  },
  "seo": {
    "title": {
      "en": "Ahmed Adel (Ahmed4k4) | Web Engineering, Embedded Systems, IoT & Robotics",
      "ar": "أحمد عادل (Ahmed4k4) | هندسة الويب والأنظمة المدمجة وإنترنت الأشياء والروبوتات"
    },
    "description": {
      "en": "Engineering portfolio of Ahmed Adel Fekry Abdelkader: full-stack business platforms, secure LMS, POS and customer systems, attendance/time tracking, C/C++ firmware, Arduino/AVR/ESP32, IoT automation, PCB design and robotics prototypes. Cairo, Egypt.",
      "ar": "الموقع الهندسي لأحمد عادل فكري عبدالقادر: منصات ويب للأعمال والتعليم ونقاط البيع والعملاء والحضور وتتبع الوقت، وبرمجة C/C++ وArduino وAVR وESP32 وإنترنت الأشياء وتصميم PCB والروبوتات. القاهرة، مصر."
    },
    "keywords": {
      "en": "Ahmed Adel, Ahmed4k4, Computer Engineering, Full Stack Web Developer, Next.js, React, TypeScript, Supabase, Firebase, PostgreSQL, Secure LMS, POS Print Agent, Attendance Management, Customer Management, C, C++, Embedded Systems, Firmware, Arduino, AVR, ATmega32, ESP32, ESP32-S3, IoT, PCB Design, KiCad, Robotics, Smart Home, Fire Fighting Robot, Interactive Robot, PID, Motor Control, ROV, AI PC Builder, DEPI, ITI, Cairo Egypt, FastAPI, Scapy, SQLAlchemy, WebSockets, Framer Motion, React Three Fiber, Network Monitoring, Traffic Analysis",
      "ar": "أحمد عادل, Ahmed4k4, هندسة حاسبات, تطوير ويب, Next.js, React, TypeScript, Supabase, Firebase, PostgreSQL, منصة كورسات, نقاط بيع, طباعة حرارية, الحضور والانصراف, إدارة العملاء, C, C++, أنظمة مدمجة, Firmware, Arduino, AVR, ATmega32, ESP32, ESP32-S3, إنترنت الأشياء, تصميم PCB, KiCad, روبوتات, منزل ذكي, روبوت إطفاء, روبوت تفاعلي, تحكم PID, ROV, تجميع الكمبيوتر بالذكاء الاصطناعي, DEPI, ITI, القاهرة, مصر, FastAPI, Scapy, SQLAlchemy, WebSockets, Framer Motion, React Three Fiber, مراقبة الشبكات, تحليل تدفقات البيانات"
    },
    "siteUrl": "https://ahmed4k4.vercel.app",
    "ogImage": "/og.png",
    "googleVerification": "",
    "bingVerification": ""
  },
  "nav": [
    {
      "id": "about",
      "label": {
        "en": "Profile",
        "ar": "نبذة عني"
      },
      "visible": true
    },
    {
      "id": "skills",
      "label": {
        "en": "Technical Expertise",
        "ar": "المهارات التقنية"
      },
      "visible": true
    },
    {
      "id": "experience",
      "label": {
        "en": "Experience",
        "ar": "الخبرة"
      },
      "visible": true
    },
    {
      "id": "work",
      "label": {
        "en": "Selected Work",
        "ar": "المشاريع"
      },
      "visible": true
    },
    {
      "id": "roadmap",
      "label": {
        "en": "Engineering Roadmap",
        "ar": "خارطة المشاريع القادمة"
      },
      "visible": true
    },
    {
      "id": "services",
      "label": {
        "en": "What I Build",
        "ar": "مجالات العمل"
      },
      "visible": true
    },
    {
      "id": "education",
      "label": {
        "en": "Education & Training",
        "ar": "التعليم والتدريب"
      },
      "visible": true
    },
    {
      "id": "achievements",
      "label": {
        "en": "Engineering Highlights",
        "ar": "محطات ومخرجات"
      },
      "visible": true
    },
    {
      "id": "contact",
      "label": {
        "en": "Contact",
        "ar": "تواصل"
      },
      "visible": true
    }
  ],
  "links": [
    {
      "label": "GitHub",
      "url": "https://github.com/ahmed4k4",
      "group": "personal"
    },
    {
      "label": "Portfolio",
      "url": "https://ahmed4k4.vercel.app",
      "group": "personal"
    },
    {
      "label": "LinkedIn",
      "url": "https://www.linkedin.com/in/ahmed-adel-4k4",
      "group": "personal"
    },
    {
      "label": "Email",
      "url": "mailto:Ahmad4k4@gmail.com",
      "group": "personal"
    },
    {
      "label": "Phone",
      "url": "tel:+201061219234",
      "group": "personal"
    },
    {
      "label": "WhatsApp",
      "url": "https://wa.me/201061219234",
      "group": "personal"
    },
    {
      "label": "Website",
      "url": "https://archai-website-navy.vercel.app",
      "group": "archai"
    },
    {
      "label": "GitHub",
      "url": "https://github.com/Archai-Solution",
      "group": "archai"
    }
  ],
  "skills": [
    {
      "id": "embedded-systems-0-arduino",
      "group": "Embedded Systems",
      "name": "Arduino",
      "level": {
        "en": "",
        "ar": ""
      }
    },
    {
      "id": "embedded-systems-1-avr--atmega32",
      "group": "Embedded Systems",
      "name": "AVR / ATmega32",
      "level": {
        "en": "",
        "ar": ""
      }
    },
    {
      "id": "embedded-systems-2-esp32--esp8266",
      "group": "Embedded Systems",
      "name": "ESP32 / ESP8266",
      "level": {
        "en": "",
        "ar": ""
      }
    },
    {
      "id": "embedded-systems-3-microcontroller-programming",
      "group": "Embedded Systems",
      "name": "Microcontroller Programming",
      "level": {
        "en": "",
        "ar": ""
      }
    },
    {
      "id": "embedded-systems-4-firmware-drivers",
      "group": "Embedded Systems",
      "name": "Firmware Drivers",
      "level": {
        "en": "",
        "ar": ""
      }
    },
    {
      "id": "embedded-systems-5-sensors--actuators",
      "group": "Embedded Systems",
      "name": "Sensors & Actuators",
      "level": {
        "en": "",
        "ar": ""
      }
    },
    {
      "id": "programming-0-c",
      "group": "Programming",
      "name": "C",
      "level": {
        "en": "",
        "ar": ""
      }
    },
    {
      "id": "programming-1-c",
      "group": "Programming",
      "name": "C++",
      "level": {
        "en": "",
        "ar": ""
      }
    },
    {
      "id": "programming-2-javascript",
      "group": "Programming",
      "name": "JavaScript",
      "level": {
        "en": "",
        "ar": ""
      }
    },
    {
      "id": "programming-3-typescript",
      "group": "Programming",
      "name": "TypeScript",
      "level": {
        "en": "",
        "ar": ""
      }
    },
    {
      "id": "programming-4-python",
      "group": "Programming",
      "name": "Python",
      "level": {
        "en": "",
        "ar": ""
      }
    },
    {
      "id": "programming-5-php",
      "group": "Programming",
      "name": "PHP",
      "level": {
        "en": "",
        "ar": ""
      }
    },
    {
      "id": "web-development-0-html5",
      "group": "Web Development",
      "name": "HTML5",
      "level": {
        "en": "",
        "ar": ""
      }
    },
    {
      "id": "web-development-1-css3",
      "group": "Web Development",
      "name": "CSS3",
      "level": {
        "en": "",
        "ar": ""
      }
    },
    {
      "id": "web-development-2-react",
      "group": "Web Development",
      "name": "React",
      "level": {
        "en": "",
        "ar": ""
      }
    },
    {
      "id": "web-development-3-next-js",
      "group": "Web Development",
      "name": "Next.js",
      "level": {
        "en": "",
        "ar": ""
      }
    },
    {
      "id": "web-development-4-tailwind-css",
      "group": "Web Development",
      "name": "Tailwind CSS",
      "level": {
        "en": "",
        "ar": ""
      }
    },
    {
      "id": "web-development-5-node-js",
      "group": "Web Development",
      "name": "Node.js",
      "level": {
        "en": "",
        "ar": ""
      }
    },
    {
      "id": "backend-&-databases-0-firebase",
      "group": "Backend & Databases",
      "name": "Firebase",
      "level": {
        "en": "",
        "ar": ""
      }
    },
    {
      "id": "backend-&-databases-1-cloud-firestore",
      "group": "Backend & Databases",
      "name": "Cloud Firestore",
      "level": {
        "en": "",
        "ar": ""
      }
    },
    {
      "id": "backend-&-databases-2-supabase",
      "group": "Backend & Databases",
      "name": "Supabase",
      "level": {
        "en": "",
        "ar": ""
      }
    },
    {
      "id": "backend-&-databases-3-postgresql",
      "group": "Backend & Databases",
      "name": "PostgreSQL",
      "level": {
        "en": "",
        "ar": ""
      }
    },
    {
      "id": "backend-&-databases-4-mysql",
      "group": "Backend & Databases",
      "name": "MySQL",
      "level": {
        "en": "",
        "ar": ""
      }
    },
    {
      "id": "backend-&-databases-5-rest-apis",
      "group": "Backend & Databases",
      "name": "REST APIs",
      "level": {
        "en": "",
        "ar": ""
      }
    },
    {
      "id": "communication-protocols-0-uart",
      "group": "Communication Protocols",
      "name": "UART",
      "level": {
        "en": "",
        "ar": ""
      }
    },
    {
      "id": "communication-protocols-1-spi",
      "group": "Communication Protocols",
      "name": "SPI",
      "level": {
        "en": "",
        "ar": ""
      }
    },
    {
      "id": "communication-protocols-2-i2c",
      "group": "Communication Protocols",
      "name": "I2C",
      "level": {
        "en": "",
        "ar": ""
      }
    },
    {
      "id": "communication-protocols-3-bluetooth",
      "group": "Communication Protocols",
      "name": "Bluetooth",
      "level": {
        "en": "",
        "ar": ""
      }
    },
    {
      "id": "communication-protocols-4-wi-fi",
      "group": "Communication Protocols",
      "name": "Wi-Fi",
      "level": {
        "en": "",
        "ar": ""
      }
    },
    {
      "id": "communication-protocols-5-serial-communication",
      "group": "Communication Protocols",
      "name": "Serial Communication",
      "level": {
        "en": "",
        "ar": ""
      }
    },
    {
      "id": "hardware-design-&-tools-0-kicad",
      "group": "Hardware Design & Tools",
      "name": "KiCad",
      "level": {
        "en": "",
        "ar": ""
      }
    },
    {
      "id": "hardware-design-&-tools-1-pcb-schematic--layout",
      "group": "Hardware Design & Tools",
      "name": "PCB Schematic & Layout",
      "level": {
        "en": "",
        "ar": ""
      }
    },
    {
      "id": "hardware-design-&-tools-2-fusion-360",
      "group": "Hardware Design & Tools",
      "name": "Fusion 360",
      "level": {
        "en": "",
        "ar": ""
      }
    },
    {
      "id": "hardware-design-&-tools-3-blender",
      "group": "Hardware Design & Tools",
      "name": "Blender",
      "level": {
        "en": "",
        "ar": ""
      }
    },
    {
      "id": "hardware-design-&-tools-4-3ds-max",
      "group": "Hardware Design & Tools",
      "name": "3ds Max",
      "level": {
        "en": "",
        "ar": ""
      }
    },
    {
      "id": "hardware-design-&-tools-5-git--github",
      "group": "Hardware Design & Tools",
      "name": "Git & GitHub",
      "level": {
        "en": "",
        "ar": ""
      }
    },
    {
      "id": "hardware-design-&-tools-6-vs-code",
      "group": "Hardware Design & Tools",
      "name": "VS Code",
      "level": {
        "en": "",
        "ar": ""
      }
    },
    {
      "id": "hardware-design-&-tools-7-arduino-ide",
      "group": "Hardware Design & Tools",
      "name": "Arduino IDE",
      "level": {
        "en": "",
        "ar": ""
      }
    },
    {
      "id": "web-development-next-intl",
      "group": "Web Development",
      "name": "next-intl",
      "level": {
        "en": "",
        "ar": ""
      }
    },
    {
      "id": "web-development-gsap",
      "group": "Web Development",
      "name": "GSAP",
      "level": {
        "en": "",
        "ar": ""
      }
    },
    {
      "id": "backend-databases-supabase-auth-row-level-security",
      "group": "Backend & Databases",
      "name": "Supabase Auth & Row Level Security",
      "level": {
        "en": "",
        "ar": ""
      }
    },
    {
      "id": "backend-databases-cloudflare-r2",
      "group": "Backend & Databases",
      "name": "Cloudflare R2",
      "level": {
        "en": "",
        "ar": ""
      }
    },
    {
      "id": "backend-databases-firebase-authentication",
      "group": "Backend & Databases",
      "name": "Firebase Authentication",
      "level": {
        "en": "",
        "ar": ""
      }
    },
    {
      "id": "embedded-systems-esp32-s3",
      "group": "Embedded Systems",
      "name": "ESP32-S3",
      "level": {
        "en": "",
        "ar": ""
      }
    },
    {
      "id": "embedded-systems-mpu6050-imu-integration",
      "group": "Embedded Systems",
      "name": "MPU6050 IMU Integration",
      "level": {
        "en": "",
        "ar": ""
      }
    },
    {
      "id": "embedded-systems-bts7960-motor-driver",
      "group": "Embedded Systems",
      "name": "BTS7960 Motor Driver",
      "level": {
        "en": "",
        "ar": ""
      }
    },
    {
      "id": "embedded-systems-servo-pwm-control",
      "group": "Embedded Systems",
      "name": "Servo & PWM Control",
      "level": {
        "en": "",
        "ar": ""
      }
    },
    {
      "id": "embedded-systems-ir-ultrasonic-sensing",
      "group": "Embedded Systems",
      "name": "IR & Ultrasonic Sensing",
      "level": {
        "en": "",
        "ar": ""
      }
    },
    {
      "id": "system-integration-esc-pos-thermal-printing",
      "group": "System Integration",
      "name": "ESC/POS Thermal Printing",
      "level": {
        "en": "",
        "ar": ""
      }
    },
    {
      "id": "system-integration-windows-local-print-agent",
      "group": "System Integration",
      "name": "Windows Local Print Agent",
      "level": {
        "en": "",
        "ar": ""
      }
    },
    {
      "id": "system-integration-signed-video-urls-hls-delivery",
      "group": "System Integration",
      "name": "Signed Video URLs & HLS Delivery",
      "level": {
        "en": "",
        "ar": ""
      }
    },
    {
      "id": "skill-framer-motion",
      "group": "Web Development",
      "name": "Framer Motion",
      "level": {
        "en": "",
        "ar": ""
      }
    },
    {
      "id": "skill-react-three-fiber",
      "group": "Web Development",
      "name": "React Three Fiber",
      "level": {
        "en": "",
        "ar": ""
      }
    },
    {
      "id": "skill-drei",
      "group": "Web Development",
      "name": "Drei",
      "level": {
        "en": "",
        "ar": ""
      }
    },
    {
      "id": "skill-fastapi",
      "group": "Backend & Databases",
      "name": "FastAPI",
      "level": {
        "en": "",
        "ar": ""
      }
    },
    {
      "id": "skill-sqlalchemy",
      "group": "Backend & Databases",
      "name": "SQLAlchemy",
      "level": {
        "en": "",
        "ar": ""
      }
    },
    {
      "id": "skill-websockets",
      "group": "Communication Protocols",
      "name": "WebSockets",
      "level": {
        "en": "",
        "ar": ""
      }
    },
    {
      "id": "skill-python---scapy-packet-capture",
      "group": "Network Systems & Analytics",
      "name": "Python / Scapy Packet Capture",
      "level": {
        "en": "",
        "ar": ""
      }
    },
    {
      "id": "skill-network-device-discovery",
      "group": "Network Systems & Analytics",
      "name": "Network Device Discovery",
      "level": {
        "en": "",
        "ar": ""
      }
    },
    {
      "id": "skill-traffic-flow-telemetry--in-development",
      "group": "Network Systems & Analytics",
      "name": "Traffic Flow Telemetry (In Development)",
      "level": {
        "en": "",
        "ar": ""
      }
    },
    {
      "id": "portfolio-python-api-development",
      "group": "AI & API Integration",
      "name": "Python API Development",
      "level": {
        "en": "",
        "ar": ""
      }
    },
    {
      "id": "portfolio-ai---ml-service-integration",
      "group": "AI & API Integration",
      "name": "AI / ML Service Integration",
      "level": {
        "en": "",
        "ar": ""
      }
    },
    {
      "id": "portfolio-e-commerce-interfaces",
      "group": "Web Engineering",
      "name": "E-Commerce Interfaces",
      "level": {
        "en": "",
        "ar": ""
      }
    },
    {
      "id": "portfolio-real-time-messaging-ui",
      "group": "Web Engineering",
      "name": "Real-Time Messaging UI",
      "level": {
        "en": "",
        "ar": ""
      }
    },
    {
      "id": "portfolio-online-assessment-workflows",
      "group": "Web Engineering",
      "name": "Online Assessment Workflows",
      "level": {
        "en": "",
        "ar": ""
      }
    },
    {
      "id": "portfolio-content-&-audio-experiences",
      "group": "Web Engineering",
      "name": "Content & Audio Experiences",
      "level": {
        "en": "",
        "ar": ""
      }
    }
  ],
  "experience": [
    {
      "id": "archai",
      "role": {
        "en": "Founder & Technical Lead",
        "ar": "المؤسس والمسؤول التقني"
      },
      "company": "Archai Solutions",
      "period": {
        "en": "Jul 2026 – Present",
        "ar": "يوليو 2026 – الآن"
      },
      "summary": {
        "en": "Founded a technology venture focused on custom software, full-stack web platforms, embedded systems and IoT. Lead technical direction, solution architecture and delivery across internal products and client-oriented work.",
        "ar": "أسست كيانًا تقنيًا يعمل على البرمجيات المخصصة ومنصات الويب والأنظمة المدمجة وإنترنت الأشياء. أقود التوجه التقني وتصميم الحلول ومتابعة تنفيذ المنتجات الداخلية ومشروعات العملاء."
      }
    },
    {
      "id": "freelance",
      "role": {
        "en": "Freelance Web & Embedded Systems Developer",
        "ar": "مطور ويب وأنظمة مدمجة مستقل"
      },
      "company": "Independent",
      "period": {
        "en": "2024 – Present",
        "ar": "2024 – الآن"
      },
      "summary": {
        "en": "Develop custom web applications, e-commerce and management platforms, and microcontroller-based prototypes. Work across requirements, interface implementation, database design, firmware, debugging and hardware integration.",
        "ar": "أطور تطبيقات ويب مخصصة ومنصات تجارة إلكترونية وإدارة، إلى جانب نماذج أولية تعتمد على المتحكمات الدقيقة. تشمل المهام تحليل المتطلبات وتنفيذ الواجهات وتصميم قواعد البيانات والـFirmware وتصحيح الأعطال وربط البرمجيات بالأجهزة."
      }
    }
  ],
  "education": [
    {
      "id": "bsc",
      "title": {
        "en": "B.Sc. in Computer Engineering",
        "ar": "بكالوريوس هندسة الحاسبات"
      },
      "place": {
        "en": "Modern Academy for Engineering · Cairo",
        "ar": "الأكاديمية الحديثة للهندسة · القاهرة"
      },
      "period": {
        "en": "Modern Academy for Engineering · Expected graduation 2027",
        "ar": "الأكاديمية الحديثة للهندسة · التخرج المتوقع 2027"
      }
    },
    {
      "id": "iti-embedded",
      "title": {
        "en": "Intensive Embedded Systems Training",
        "ar": "تدريب مكثف في الأنظمة المدمجة"
      },
      "place": {
        "en": "Information Technology Institute (ITI)",
        "ar": "معهد تكنولوجيا المعلومات (ITI)"
      },
      "period": {
        "en": "AVR, C programming, timers, ADC, UART, SPI, I2C and driver architecture",
        "ar": "AVR وبرمجة C والمؤقتات وADC وUART وSPI وI2C وبنية الـDrivers"
      }
    },
    {
      "id": "depi-frontend",
      "title": {
        "en": "Digital Egypt Pioneers Initiative (DEPI) — Front-End Development",
        "ar": "مبادرة رواد مصر الرقمية DEPI — تطوير واجهات الويب Front-End"
      },
      "place": {
        "en": "Digital Egypt Pioneers Initiative · Egypt",
        "ar": "مبادرة رواد مصر الرقمية · مصر"
      },
      "period": {
        "en": "Front-End Development learning track",
        "ar": "مسار تعلم تطوير واجهات الويب"
      }
    },
    {
      "id": "amit-ai",
      "title": {
        "en": "Artificial Intelligence Training",
        "ar": "تدريب الذكاء الاصطناعي"
      },
      "place": {
        "en": "AMIT Learning",
        "ar": "AMIT Learning"
      },
      "period": {
        "en": "Machine-learning fundamentals and Python data libraries",
        "ar": "أساسيات تعلم الآلة ومكتبات تحليل البيانات في Python"
      }
    }
  ],
  "services": [
    {
      "id": "web",
      "title": {
        "en": "Full-Stack Web Engineering",
        "ar": "هندسة وتطوير الويب المتكامل"
      },
      "summary": {
        "en": "Bilingual Next.js and React applications, SEO-aware websites, admin dashboards, authentication, role-based workflows and cloud-backed business platforms.",
        "ar": "تطبيقات Next.js وReact ثنائية اللغة ومواقع مهيأة لمحركات البحث ولوحات تحكم وتسجيل دخول وصلاحيات وأنظمة أعمال متصلة بالسحابة."
      }
    },
    {
      "id": "embedded",
      "title": {
        "en": "Embedded Firmware & IoT",
        "ar": "الأنظمة المدمجة وFirmware وإنترنت الأشياء"
      },
      "summary": {
        "en": "C/C++ firmware, Arduino/AVR/ESP32 development, sensor and actuator integration, motor control, serial protocols and connected-device prototypes.",
        "ar": "برمجة Firmware بلغة C/C++ وتطوير Arduino وAVR وESP32 وربط الحساسات والمشغلات والتحكم في المحركات وبروتوكولات الاتصال والنماذج المتصلة."
      }
    },
    {
      "id": "hardware",
      "title": {
        "en": "Circuit & PCB Prototyping",
        "ar": "تصميم الدوائر والـPCB"
      },
      "summary": {
        "en": "Circuit design, schematic capture, PCB layout and practical hardware validation for embedded projects.",
        "ar": "تصميم الدوائر والمخططات وتخطيط لوحات PCB واختبار النماذج العملية لمشروعات الأنظمة المدمجة."
      }
    },
    {
      "id": "iot",
      "title": {
        "en": "System Integration & Automation",
        "ar": "تكامل الأنظمة والأتمتة"
      },
      "summary": {
        "en": "Connecting web applications, local services, printers, devices and AI-assisted workflows into practical systems.",
        "ar": "ربط تطبيقات الويب والخدمات المحلية والطابعات والأجهزة وسير العمل المدعوم بالذكاء الاصطناعي في أنظمة عملية."
      }
    },
    {
      "id": "robotics",
      "title": {
        "en": "Robotics & Motion Control",
        "ar": "الروبوتات والتحكم في الحركة"
      },
      "summary": {
        "en": "Mobile robots, line following, obstacle avoidance, servo mechanisms, sensor feedback and control-system experiments.",
        "ar": "روبوتات متحركة وتتبع الخط وتجنب العوائق وآليات السيرفو والتغذية الراجعة من الحساسات وتجارب أنظمة التحكم."
      }
    }
  ],
  "achievements": [
    {
      "id": "fullstack",
      "title": {
        "en": "Built bilingual business platforms with role-based access, project workflows, customer management and cloud-backed data.",
        "ar": "تطوير منصات أعمال ثنائية اللغة تشمل الصلاحيات وإدارة المشروعات والعملاء والبيانات السحابية."
      }
    },
    {
      "id": "printing",
      "title": {
        "en": "Integrated browser-based POS workflows with a local Windows print agent and Arabic ESC/POS receipt rendering.",
        "ar": "ربط أنظمة نقاط البيع عبر المتصفح ببرنامج طباعة محلي على Windows مع دعم طباعة الإيصالات العربية بصيغة ESC/POS."
      }
    },
    {
      "id": "hardware",
      "title": {
        "en": "Worked across microcontroller firmware, PCB design, embedded prototypes and robotic systems.",
        "ar": "العمل على برمجة المتحكمات وتصميم لوحات PCB والنماذج المدمجة والأنظمة الروبوتية."
      }
    },
    {
      "id": "depi-training",
      "title": {
        "en": "Front-End Development learning track through the Digital Egypt Pioneers Initiative (DEPI).",
        "ar": "مسار تعلم Front-End Development ضمن مبادرة رواد مصر الرقمية DEPI."
      }
    },
    {
      "id": "robotics",
      "title": {
        "en": "Built and explored multiple Arduino/ESP32 robotics and IoT prototypes, including mobile robots and smart-home control.",
        "ar": "تنفيذ وتجربة عدة نماذج روبوتات وإنترنت أشياء باستخدام Arduino وESP32، منها روبوتات متحركة والتحكم بالمنزل الذكي."
      }
    }
  ],
  "categories": [
    {
      "id": "web",
      "name": {
        "en": "Web & Full-Stack",
        "ar": "الويب والـFull-Stack"
      }
    },
    {
      "id": "embedded",
      "name": {
        "en": "Embedded & IoT",
        "ar": "الأنظمة المدمجة وإنترنت الأشياء"
      }
    },
    {
      "id": "hardware",
      "name": {
        "en": "Hardware & PCB",
        "ar": "الهاردوير وتصميم PCB"
      }
    },
    {
      "id": "ai",
      "name": {
        "en": "AI & Automation",
        "ar": "الذكاء الاصطناعي والأتمتة"
      }
    },
    {
      "id": "robotics",
      "name": {
        "en": "Robotics & Motion Control",
        "ar": "الروبوتات والتحكم في الحركة"
      }
    }
  ],
  "projects": [
    {
      "id": "archai-hub",
      "categoryId": "web",
      "status": "published",
      "title": {
        "en": "Archai Hub — Project, Team & Workforce Management",
        "ar": "Archai Hub — إدارة المشروعات والفرق والقوى العاملة"
      },
      "summary": {
        "en": "Bilingual operations workspace combining organisation/project management, Kanban tasks, team membership, resource libraries and a substantial attendance/time-tracking module with manager reporting.",
        "ar": "مساحة عمليات ثنائية اللغة تجمع إدارة المؤسسات والمشروعات ومهام Kanban وعضويات الفريق ومكتبات الموارد ووحدة متقدمة للحضور وتتبع الوقت وتقارير الإدارة."
      },
      "tags": [
        "Next.js",
        "React",
        "TypeScript",
        "Supabase",
        "PostgreSQL",
        "Row Level Security",
        "Realtime",
        "Attendance",
        "CSV Reporting"
      ],
      "url": "https://github.com/ahmed4k4/wep_manger",
      "caseStudy": {
        "problem": {
          "en": "Teams need one controlled workspace for delivery, task ownership, resources and attendance records without exposing data across roles or organisations.",
          "ar": "تحتاج الفرق إلى مساحة عمل موحدة لتنظيم التنفيذ والمسؤوليات والموارد والحضور دون كشف البيانات خارج حدود الصلاحيات."
        },
        "solution": {
          "en": "Combines organisation profiles, project workspaces, Kanban tasks, team memberships, PDF resources, comments, activity history and fixed/flexible attendance sessions. Attendance includes start/stop/resume sessions, daily summaries, manager review and exception handling.",
          "ar": "يجمع ملفات المؤسسات ومساحات المشروعات ولوحات Kanban والعضويات وموارد PDF والتعليقات وسجل النشاط وجلسات الحضور الثابتة والمرنة. وتشمل وحدة الحضور بدء وإيقاف واستكمال الجلسات والملخصات اليومية ومراجعة المدير والاستثناءات."
        },
        "role": {
          "en": "Product architecture, full-stack implementation, database modelling and access-control design.",
          "ar": "تصميم معمارية المنتج والتنفيذ الكامل وقاعدة البيانات وتصميم صلاحيات الوصول."
        },
        "architecture": {
          "en": "Next.js App Router, React, TypeScript, Supabase Auth, PostgreSQL relational models, Row Level Security, server-timestamped attendance events, schedule rules, Realtime updates and CSV reporting.",
          "ar": "Next.js App Router وReact وTypeScript وSupabase Auth وPostgreSQL وسياسات RLS وسجلات حضور بتوقيت الخادم وقواعد الجداول وتحديثات Realtime وتقارير CSV."
        },
        "result": {
          "en": "A unified collaboration and workforce workspace with data access enforced at the database layer.",
          "ar": "مساحة موحدة للتعاون وإدارة القوى العاملة مع فرض صلاحيات البيانات على مستوى قاعدة البيانات."
        }
      },
      "stage": "in-development"
    },
    {
      "id": "archai-showcase",
      "categoryId": "web",
      "status": "published",
      "title": {
        "en": "Archai Solutions — Corporate Website & 3D Experience",
        "ar": "Archai Solutions — الموقع المؤسسي وتجربة ثلاثية الأبعاد"
      },
      "summary": {
        "en": "Bilingual corporate website with Arabic RTL and English experiences, dark/light themes, animated storytelling, service/case-study pages and page-specific WebGL scenes.",
        "ar": "موقع مؤسسي ثنائي اللغة بالعربية RTL والإنجليزية، بثيم داكن وفاتح وسرد بصري متحرك وصفحات للخدمات ودراسات الحالة ومشاهد WebGL مخصصة."
      },
      "tags": [
        "Next.js 14",
        "React",
        "TypeScript",
        "Tailwind CSS",
        "Framer Motion",
        "GSAP",
        "React Three Fiber",
        "Drei",
        "Supabase"
      ],
      "url": "https://github.com/ahmed4k4/archai-final-review",
      "caseStudy": {
        "problem": {
          "en": "A company website must communicate a clear technical identity in Arabic and English while keeping content maintainable as services and projects evolve.",
          "ar": "يحتاج الموقع التعريفي إلى عرض هوية تقنية واضحة بالعربية والإنجليزية مع سهولة تحديث المحتوى مع تطور الخدمات والمشروعات."
        },
        "solution": {
          "en": "Built a bilingual public website with dark/light themes, reusable motion components, service and case-study routes and unique 3D scenes for major pages.",
          "ar": "تطوير موقع عام ثنائي اللغة بثيم داكن وفاتح ومكونات حركة قابلة لإعادة الاستخدام وصفحات خدمات ودراسات حالة ومشاهد ثلاثية الأبعاد للصفحات الرئيسية."
        },
        "role": {
          "en": "Founder and technical lead; led the web architecture and implementation.",
          "ar": "المؤسس والمسؤول التقني؛ قيادة بنية الموقع وتنفيذه."
        },
        "architecture": {
          "en": "Next.js 14 App Router, React, TypeScript, Tailwind CSS, Framer Motion, GSAP, React Three Fiber, Drei, Supabase and Recharts. The project README documents 14 reusable motion components and 10 page-specific WebGL scenes.",
          "ar": "Next.js 14 App Router وReact وTypeScript وTailwind CSS وFramer Motion وGSAP وReact Three Fiber وDrei وSupabase وRecharts. يوثق README عدد 14 مكون حركة و10 مشاهد WebGL مخصصة للصفحات."
        },
        "result": {
          "en": "A rich bilingual corporate experience combining motion design, 3D storytelling and an extensible services/projects structure.",
          "ar": "تجربة مؤسسية ثنائية اللغة تجمع تصميم الحركة والسرد ثلاثي الأبعاد وهيكل خدمات ومشروعات قابلًا للتوسع."
        }
      },
      "stage": "built"
    },
    {
      "id": "secure-lms",
      "categoryId": "web",
      "status": "published",
      "title": {
        "en": "Secure LMS Marketplace",
        "ar": "منصة تعليم إلكتروني متعددة المدرسين"
      },
      "summary": {
        "en": "Multi-instructor learning marketplace foundation with Super Admin, instructor and student roles; course/lesson management, assessments, assignments, Q&A, announcements, learner notes, certificates and private media access.",
        "ar": "أساس منصة تعليم متعددة المدرسين بصلاحيات مدير النظام والمدرس والطالب؛ وإدارة الكورسات والدروس والتقييمات والواجبات والأسئلة والإعلانات وملاحظات الطالب والشهادات والوصول الخاص للوسائط."
      },
      "tags": [
        "Next.js 15",
        "React 19",
        "TypeScript",
        "Supabase Auth",
        "PostgreSQL",
        "RLS",
        "Cloudflare R2",
        "Signed URLs"
      ],
      "url": "https://github.com/ahmed4k4/secure-lms-marketplace",
      "caseStudy": {
        "problem": {
          "en": "A learning marketplace needs clear roles, protected course content and a scalable way to store large video assets without making private lessons public.",
          "ar": "تحتاج منصة الدورات إلى صلاحيات واضحة وحماية المحتوى التعليمي وطريقة قابلة للتوسع لتخزين الفيديوهات دون إتاحتها للعامة."
        },
        "solution": {
          "en": "Structured Super Admin, instructor and student workflows for courses, lessons, curriculum, quizzes, assignments, learner notes, lesson Q&A, announcements and certificate flows; public assets are separated from private lesson media.",
          "ar": "تنظيم مسارات مدير النظام والمدرس والطالب للكورسات والدروس والمناهج والاختبارات والواجبات وملاحظات الطالب وأسئلة الدروس والإعلانات والشهادات، مع فصل الأصول العامة عن فيديوهات الدروس الخاصة."
        },
        "role": {
          "en": "Full-stack product development and security-focused implementation.",
          "ar": "تطوير المنتج من الواجهة إلى الخلفية مع التركيز على الأمان."
        },
        "architecture": {
          "en": "Next.js 15 App Router, React 19, TypeScript, Supabase Auth/PostgreSQL, RLS, private Cloudflare R2 buckets and short-lived signed upload/playback URLs. R2 is object storage, not DRM or a transcoding service.",
          "ar": "Next.js 15 وReact 19 وTypeScript وSupabase Auth/PostgreSQL وسياسات RLS وحاويات Cloudflare R2 خاصة وروابط رفع وتشغيل موقعة قصيرة العمر. R2 تخزين ملفات وليس DRM أو خدمة تحويل فيديو."
        },
        "result": {
          "en": "An extensible LMS foundation with protected media workflows and a payment-ready data model; payment processing is reserved for a later phase and is not claimed as launched.",
          "ar": "أساس قابل للتوسع لمنصة تعليمية مع حماية مسارات الوسائط وتجهيز بنية البيانات للدفع؛ معالجة المدفوعات مؤجلة لمرحلة لاحقة ولا يتم الادعاء بإطلاقها."
        }
      },
      "stage": "in-development"
    },
    {
      "id": "archai-pos-print",
      "categoryId": "web",
      "status": "published",
      "title": {
        "en": "Arabic POS & Windows Local Print Agent",
        "ar": "نظام نقاط بيع عربي ووكيل طباعة محلي لويندوز"
      },
      "summary": {
        "en": "Arabic-first point-of-sale workflows with administrator/employee roles, customer records, invoices and sequential counters, integrated with 80 mm thermal printers through a dedicated Windows print agent.",
        "ar": "مسارات نقاط بيع عربية بصلاحيات مدير وموظف وسجلات عملاء وفواتير وعدّادات متسلسلة، مع طباعة حرارية 80 مم عبر وكيل طباعة مخصص على Windows."
      },
      "tags": [
        "Next.js",
        "TypeScript",
        "Firebase Auth",
        "Cloud Firestore",
        "ESC/POS",
        "TCP Printing",
        "Windows Agent",
        "Arabic Rasterisation"
      ],
      "url": "https://github.com/ahmed4k4/wep_dash",
      "caseStudy": {
        "problem": {
          "en": "A browser-hosted POS cannot directly depend on a server-side loopback address to reach a printer installed on the cashier computer.",
          "ar": "لا يمكن لنظام نقاط البيع المستضاف على الويب الاعتماد على عنوان loopback في السيرفر للوصول إلى الطابعة المتصلة بجهاز الكاشير."
        },
        "solution": {
          "en": "Separated cloud sales and invoice workflows from local printer access using a Windows agent that receives jobs over a local HTTP bridge and forwards ESC/POS data to the cashier printer.",
          "ar": "فصل مسارات المبيعات والفواتير السحابية عن الطابعة المحلية باستخدام وكيل Windows يستقبل المهام عبر جسر HTTP محلي ويرسل أوامر ESC/POS إلى طابعة الكاشير."
        },
        "role": {
          "en": "Designed the application workflow and printing integration.",
          "ar": "تصميم مسار عمل التطبيق وتكامل الطباعة."
        },
        "architecture": {
          "en": "Next.js, TypeScript, Firebase Authentication, Cloud Firestore, local Windows print agent, HTTP job bridge, TCP ESC/POS output and Arabic receipt rasterisation for 80 mm printers.",
          "ar": "Next.js وTypeScript وFirebase Authentication وCloud Firestore ووكيل طباعة محلي على Windows وجسر HTTP ومخرجات TCP ESC/POS ورسم الإيصالات العربية لطابعات 80 مم."
        },
        "result": {
          "en": "A practical browser-to-local printing design for Arabic POS deployments, addressing local-network isolation and Arabic shaping constraints.",
          "ar": "تصميم عملي لربط نظام نقاط البيع عبر المتصفح بالطابعة المحلية مع معالجة عزل الشبكة المحلية ومتطلبات تشكيل النص العربي."
        }
      },
      "stage": "in-development"
    },
    {
      "id": "archai-nfc",
      "categoryId": "web",
      "status": "published",
      "title": {
        "en": "Archai NFC — Multi-Brand Customer & Branch Platform",
        "ar": "Archai NFC — نظام بيانات العملاء وإدارة العلامات والفروع"
      },
      "summary": {
        "en": "Multi-brand and multi-branch customer capture platform with stable public QR/NFC links, configurable registration forms, role-scoped administration, temporary editing windows, detailed customer records, filtering and structured Excel exports.",
        "ar": "منصة لجمع بيانات العملاء لعدة علامات وفروع، بروابط QR/NFC عامة ثابتة ونماذج تسجيل قابلة للتخصيص وإدارة حسب الصلاحيات وفترات تعديل مؤقتة وسجلات عملاء وفلاتر وتصدير Excel منظم."
      },
      "tags": [
        "JavaScript",
        "Firebase Auth",
        "Cloud Firestore",
        "QR",
        "NFC",
        "Role Scoping",
        "ExcelJS",
        "Branch Data"
      ],
      "url": "https://github.com/ahmed4k4/archai-nfc-system",
      "caseStudy": {
        "problem": {
          "en": "Businesses need to collect customer details at physical branches while keeping branch records separate and public QR/NFC links stable.",
          "ar": "تحتاج الأنشطة التجارية إلى جمع بيانات العملاء داخل الفروع مع فصل سجلات كل فرع والحفاظ على ثبات روابط QR وNFC العامة."
        },
        "solution": {
          "en": "Kept each branch public link stable while isolating customer records by brand and branch; added configurable fields, temporary edit access, customer detail views, pagination, date filters, administrative delete controls and multi-sheet Excel exports.",
          "ar": "الحفاظ على رابط عام ثابت لكل فرع مع فصل سجلات العملاء حسب العلامة والفرع؛ وإضافة حقول قابلة للتخصيص وصلاحيات تعديل مؤقتة وتفاصيل العملاء وتقسيم الصفحات وفلاتر التاريخ والتحكم الإداري في الحذف وتصدير Excel متعدد الأوراق."
        },
        "role": {
          "en": "Designed the application structure and Firebase data workflows.",
          "ar": "تصميم هيكل التطبيق ومسارات البيانات على Firebase."
        },
        "architecture": {
          "en": "Vanilla HTML/CSS/JavaScript ES Modules, Firebase Authentication, Cloud Firestore, scoped brand/branch records, QR/NFC route mapping, configurable form schemas and branch-separated Excel workbooks.",
          "ar": "HTML وCSS وJavaScript ES Modules مع Firebase Authentication وCloud Firestore وسجلات حسب العلامة والفرع وروابط QR/NFC ومخططات حقول قابلة للتخصيص وملفات Excel مقسمة حسب الفروع."
        },
        "result": {
          "en": "A branch-oriented customer acquisition workflow with separate brand-level and system-level administration/export views.",
          "ar": "مسار منظم لجمع بيانات العملاء في الفروع مع عروض إدارة وتصدير منفصلة على مستوى العلامة التجارية والنظام."
        }
      },
      "stage": "built"
    },
    {
      "id": "pc-build-ai",
      "categoryId": "ai",
      "status": "published",
      "title": {
        "en": "AI-Assisted PC Build Recommender",
        "ar": "منصة اقتراح تجميعات الكمبيوتر بالذكاء الاصطناعي"
      },
      "summary": {
        "en": "PC configuration workflow built around Egyptian-pound budgets, component catalogues, compatibility checks, paginated manual selection, availability states and workload-aware AI recommendations.",
        "ar": "مسار لتجميع الكمبيوتر يعتمد على الميزانيات بالجنيه المصري وكتالوج القطع وفحص التوافق والاختيار اليدوي بالصفحات وحالات التوفر وتوصيات AI حسب طبيعة الاستخدام."
      },
      "tags": [
        "JavaScript",
        "AI Integration",
        "Component Catalogue",
        "Compatibility Rules",
        "EGP Budgeting",
        "Responsive UI"
      ],
      "url": "",
      "caseStudy": {
        "problem": {
          "en": "Choosing a balanced PC build requires matching component compatibility to a real budget and available parts.",
          "ar": "اختيار تجميعة متوازنة يحتاج إلى مراعاة توافق المكونات مع الميزانية الفعلية والقطع المتاحة."
        },
        "solution": {
          "en": "Designed a guided builder that considers budget, component compatibility and intended workload before presenting balanced build options; separates AI assistance from manual component selection.",
          "ar": "تصميم أداة إرشادية تراعي الميزانية وتوافق القطع وطبيعة الاستخدام قبل عرض التجميعات المتوازنة، مع فصل الاقتراح الذكي عن الاختيار اليدوي للمكونات."
        },
        "role": {
          "en": "Product workflow and application development.",
          "ar": "تصميم مسار المنتج وتطوير التطبيق."
        },
        "architecture": {
          "en": "JavaScript web application, structured hardware catalogue, compatibility rules, Egyptian-pound budget model, availability states and AI build-generation endpoint.",
          "ar": "تطبيق ويب بجافاسكريبت وكتالوج منظم لمكونات الكمبيوتر وقواعد توافق ونموذج ميزانية بالجنيه المصري وحالات توفر وواجهة لتوليد الاقتراحات بالذكاء الاصطناعي."
        },
        "result": {
          "en": "A configurable build-planning experience; live stock and offers depend on supplier data freshness.",
          "ar": "تجربة قابلة للتخصيص لتخطيط التجميعات؛ ويعتمد توفر القطع والعروض الحية على تحديث بيانات الموردين."
        }
      },
      "stage": "in-development"
    },
    {
      "id": "python-ai-api",
      "categoryId": "ai",
      "status": "published",
      "stage": "prototype",
      "title": {
        "en": "Python AI API — Machine-Learning Integration Experiments",
        "ar": "Python AI API — تجارب تكامل الذكاء الاصطناعي والتعلم الآلي"
      },
      "summary": {
        "en": "An earlier Python API project exploring how AI and machine-learning capabilities can be exposed to applications through service endpoints. Kept as an exploratory integration project rather than a claim of a deployed AI platform.",
        "ar": "مشروع Python API سابق لاستكشاف إتاحة إمكانات الذكاء الاصطناعي والتعلم الآلي للتطبيقات من خلال واجهات خدمات. يُعرض كتجربة تكامل واستكشاف، وليس كمنصة ذكاء اصطناعي منشورة أو مكتملة."
      },
      "tags": [
        "Python",
        "AI / ML Integration",
        "API Development",
        "Service Endpoints"
      ],
      "url": "https://github.com/ahmed4k4/ai-api",
      "caseStudy": {
        "problem": {
          "en": "Application features that depend on AI need a clear service boundary so the interface can request model-backed or data-processing operations.",
          "ar": "تحتاج التطبيقات التي تعتمد على الذكاء الاصطناعي إلى طبقة خدمات واضحة تسمح للواجهة بطلب عمليات المعالجة أو التكامل."
        },
        "solution": {
          "en": "Explored a Python API structure for exposing AI/ML-oriented operations to consuming applications, keeping this work classified as an earlier prototype.",
          "ar": "استكشاف بنية Python API لإتاحة عمليات مرتبطة بالذكاء الاصطناعي والتعلم الآلي للتطبيقات المستهلكة، مع تصنيف العمل كنموذج أولي سابق."
        },
        "role": {
          "en": "Python API implementation and AI integration exploration.",
          "ar": "تنفيذ واجهة Python API واستكشاف تكامل الذكاء الاصطناعي."
        },
        "architecture": {
          "en": "Python-based service/API layer; the exact model, deployment and production characteristics are not asserted in this portfolio entry.",
          "ar": "طبقة خدمة وواجهات API مبنية باستخدام Python؛ لا يتم الادعاء بنموذج محدد أو نشر إنتاجي أو مواصفات تشغيل غير موثقة."
        },
        "result": {
          "en": "An exploratory AI/API project that demonstrates cross-disciplinary work between application development and AI integration.",
          "ar": "مشروع استكشافي يجمع بين تطوير التطبيقات وتكامل خدمات الذكاء الاصطناعي."
        }
      }
    },
    {
      "id": "network-monitor",
      "categoryId": "web",
      "status": "published",
      "title": {
        "en": "NetworkMonitor — Network Control & Traffic Intelligence Center",
        "ar": "NetworkMonitor — مركز مراقبة الشبكات وتحليل حركة البيانات"
      },
      "summary": {
        "en": "Development-stage network operations platform combining packet capture, device discovery, traffic-flow processing, REST/WebSocket services, PostgreSQL persistence and a real-time Next.js dashboard for device, traffic and network intelligence views.",
        "ar": "منصة قيد التطوير لمراقبة الشبكات تجمع التقاط الحزم واكتشاف الأجهزة ومعالجة تدفقات الاتصال وخدمات REST وWebSocket وتخزين PostgreSQL ولوحة Next.js لمتابعة الأجهزة وحركة البيانات وتحليلات الشبكة."
      },
      "tags": [
        "Python",
        "Scapy",
        "FastAPI",
        "Next.js",
        "React",
        "TypeScript",
        "PostgreSQL",
        "SQLAlchemy",
        "WebSockets",
        "Network Discovery",
        "Traffic Flows"
      ],
      "url": "https://github.com/ahmed4k4/NetworkMonitor",
      "caseStudy": {
        "problem": {
          "en": "Network operators need a unified view of connected devices, active flows, traffic direction, throughput, application/domain attribution and device-level policies.",
          "ar": "يحتاج مسؤول الشبكة إلى رؤية موحدة للأجهزة المتصلة وتدفقات الاتصال واتجاه حركة البيانات والسرعة وتحليل التطبيقات والنطاقات وسياسات كل جهاز."
        },
        "solution": {
          "en": "Developed a multi-service monitoring foundation with continuous device discovery, packet/flow collection, traffic samples, device and analytics APIs, WebSocket updates, dashboards for devices/flows/domains/protocols/alerts and controls for limits, quotas and blocking.",
          "ar": "تطوير أساس متعدد الخدمات يضم اكتشاف الأجهزة باستمرار وجمع الحزم والتدفقات وعينات السرعة وواجهات للأجهزة والتحليلات وتحديثات WebSocket ولوحات للأجهزة والتدفقات والنطاقات والبروتوكولات والتنبيهات، مع أدوات للحدود والحصص والحظر."
        },
        "role": {
          "en": "System architecture, network-engine integration, API/dashboard development and data-flow debugging.",
          "ar": "تصميم معمارية النظام ودمج محرك الشبكة وتطوير الواجهات ولوحة التحكم وتتبع مشكلات تدفق البيانات."
        },
        "architecture": {
          "en": "Python network engine using Scapy and psutil, FastAPI services, WebSockets, SQLAlchemy/PostgreSQL persistence, and a Next.js 16 / React 19 / TypeScript dashboard with data tables, charts and device-control views.",
          "ar": "محرك شبكة بـPython باستخدام Scapy وpsutil، وخدمات FastAPI وWebSockets وتخزين SQLAlchemy/PostgreSQL، ولوحة Next.js 16 وReact 19 وTypeScript مع جداول ورسوم بيانية وصفحات تحكم بالأجهزة."
        },
        "result": {
          "en": "A substantial active-development project. Traffic-direction classification, flow attribution, confidence/SNI contracts and aggregation correctness remain under audit; it is not presented as a production-verified monitoring product.",
          "ar": "مشروع كبير قيد التطوير. ما زالت دقة تصنيف اتجاه الحركة وربط التدفقات ومستويات الثقة وبيانات SNI وتجميع الإحصاءات قيد المراجعة؛ لذلك لا يتم تقديمه كمنتج مراقبة إنتاجي تم التحقق من دقته بالكامل."
        }
      },
      "stage": "in-development"
    },
    {
      "id": "hazo-stor-platform",
      "categoryId": "web",
      "status": "published",
      "title": {
        "en": "Hazo Stor — E-Commerce Platform",
        "ar": "Hazo Stor — منصة تجارة إلكترونية"
      },
      "summary": {
        "en": "Responsive e-commerce storefront and product-discovery experience, structured around reusable product sections and mobile-first browsing flows.",
        "ar": "متجر إلكتروني متجاوب وتجربة لاستكشاف المنتجات، تعتمد على أقسام منتجات قابلة لإعادة الاستخدام ومسارات تصفح تبدأ من الهاتف."
      },
      "tags": [
        "HTML5",
        "CSS3",
        "JavaScript",
        "Responsive Design",
        "E-Commerce UI"
      ],
      "url": "https://github.com/ahmed4k4/Hazo_Stor",
      "caseStudy": {
        "problem": {
          "en": "A storefront needs clear product presentation and a usable browsing experience across mobile and desktop screens.",
          "ar": "يحتاج المتجر إلى عرض واضح للمنتجات وتجربة تصفح عملية على الهاتف والكمبيوتر."
        },
        "solution": {
          "en": "Built a responsive storefront experience with structured product presentation and reusable page sections.",
          "ar": "تطوير واجهة متجر متجاوبة مع عرض منظم للمنتجات وأقسام صفحات قابلة لإعادة الاستخدام."
        },
        "role": {
          "en": "Front-end development and responsive UI implementation.",
          "ar": "تطوير الواجهة الأمامية وتنفيذ التصميم المتجاوب."
        },
        "architecture": {
          "en": "HTML, CSS and JavaScript with responsive layouts and reusable product-oriented sections.",
          "ar": "HTML وCSS وJavaScript مع تخطيطات متجاوبة وأقسام قابلة لإعادة الاستخدام لعرض المنتجات."
        },
        "result": {
          "en": "A focused e-commerce storefront project included among the main web portfolio items.",
          "ar": "مشروع متجر إلكتروني مركز ضمن الأعمال الرئيسية لتطوير الويب."
        }
      },
      "stage": "built"
    },
    {
      "id": "smart-home-platform",
      "categoryId": "embedded",
      "status": "published",
      "title": {
        "en": "ESP32 Smart Home — Manual, Voice & Intelligent Automation",
        "ar": "المنزل الذكي باستخدام ESP32 — تحكم يدوي وصوتي وذكي"
      },
      "summary": {
        "en": "Modular smart-home prototype with three distinct operating modes: direct manual control, assistant-style voice-command input and sensor/rule-based automation for connected appliances.",
        "ar": "نموذج منزل ذكي مقسم إلى ثلاثة أنماط تشغيل: التحكم اليدوي المباشر، واستقبال الأوامر الصوتية بأسلوب المساعد الذكي، والأتمتة المعتمدة على الحساسات والقواعد."
      },
      "tags": [
        "ESP32",
        "C/C++",
        "Wi-Fi",
        "Sensors",
        "Relay Outputs",
        "Voice Input",
        "Automation Rules"
      ],
      "url": "",
      "caseStudy": {
        "problem": {
          "en": "Home devices often rely on isolated switches and disconnected control methods.",
          "ar": "غالبًا ما تعتمد أجهزة المنزل على مفاتيح منفصلة وطرق تحكم غير مترابطة."
        },
        "solution": {
          "en": "Organised device operation into manual switching, voice-command interaction and automatic routines driven by sensor values and configurable rules.",
          "ar": "تنظيم تشغيل الأجهزة إلى تحكم يدوي وتفاعل عبر الأوامر الصوتية وروتينات تلقائية تعتمد على قراءات الحساسات وقواعد قابلة للضبط."
        },
        "role": {
          "en": "Embedded firmware, hardware integration and control-logic design.",
          "ar": "برمجة الأنظمة المدمجة وتكامل الهاردوير وتصميم منطق التحكم."
        },
        "architecture": {
          "en": "ESP32 firmware, Wi-Fi connectivity, relay outputs, sensor inputs, manual control interface, assistant-style voice input path and rule-based automation. No official Alexa skill/integration is claimed.",
          "ar": "Firmware على ESP32 واتصال Wi-Fi ومخارج Relay ومدخلات حساسات وواجهة تحكم يدوي ومسار إدخال أوامر صوتية بأسلوب المساعد وأتمتة قائمة على القواعد. لا يتم الادعاء بوجود مهارة أو تكامل Alexa رسمي."
        },
        "result": {
          "en": "A modular smart-home prototype that separates direct control, voice-oriented interaction and automatic behaviour.",
          "ar": "نموذج منزل ذكي قابل للتقسيم يفصل التحكم المباشر عن التفاعل الصوتي والسلوك التلقائي."
        }
      },
      "stage": "prototype"
    },
    {
      "id": "fire-fighting-robot",
      "categoryId": "embedded",
      "status": "published",
      "title": {
        "en": "Fire-Fighting Robot Car",
        "ar": "عربة روبوت لمكافحة الحريق"
      },
      "summary": {
        "en": "Mobile fire-response prototype combining differential-drive movement, flame-sensor feedback, motor-driver control and a separately controlled pump/extinguishing actuator.",
        "ar": "نموذج روبوت متحرك للاستجابة للحريق يجمع الحركة التفاضلية وقراءة حساس اللهب والتحكم في المحركات ومخرج مستقل لمضخة أو آلية الإطفاء."
      },
      "tags": [
        "Arduino / ESP32",
        "C/C++",
        "Flame Sensor",
        "H-Bridge",
        "DC Motors",
        "Pump Control"
      ],
      "url": "",
      "caseStudy": {
        "problem": {
          "en": "Fire response in risky or confined areas can expose people to danger.",
          "ar": "قد يعرض التدخل في الأماكن الخطرة أو الضيقة الأشخاص للخطر."
        },
        "solution": {
          "en": "Separated drive commands from the extinguishing output and used sensor feedback to support controlled movement toward a detected flame source.",
          "ar": "فصل أوامر الحركة عن مخرج الإطفاء واستخدام قراءة الحساس لدعم حركة موجهة نحو مصدر اللهب المكتشف."
        },
        "role": {
          "en": "Firmware development, sensor integration and motor/actuator control.",
          "ar": "تطوير Firmware وربط الحساسات والتحكم في المحركات والمشغلات."
        },
        "architecture": {
          "en": "Arduino/ESP32 controller, flame-sensor input, H-bridge motor driver, differential-drive DC motors and pump/actuator output.",
          "ar": "متحكم Arduino أو ESP32 ومدخل حساس لهب ودرايفر محركات H-Bridge ومحركات DC بنظام حركة تفاضلي ومخرج للمضخة أو المشغل."
        },
        "result": {
          "en": "A robotics prototype for exploring remote and sensor-assisted fire-response behaviour.",
          "ar": "نموذج روبوت لتجربة الاستجابة للحريق عن بُعد وبمساعدة الحساسات."
        }
      },
      "stage": "prototype"
    },
    {
      "id": "interactive-robot",
      "categoryId": "embedded",
      "status": "published",
      "title": {
        "en": "Interactive Voice & Gesture Robot",
        "ar": "روبوت تفاعلي بالصوت والإيماءات"
      },
      "summary": {
        "en": "Interactive robotics prototype exploring voice/gesture inputs, sensor feedback and responsive movement through modular microcontroller firmware and servo actuators.",
        "ar": "نموذج روبوت تفاعلي يستكشف استقبال الصوت والإيماءات والتغذية الراجعة من الحساسات والحركة المستجيبة عبر Firmware مقسم ومشغلات Servo."
      },
      "tags": [
        "ESP32-S3",
        "Arduino",
        "C/C++",
        "Sensor Inputs",
        "Voice Input",
        "Servo Actuators"
      ],
      "url": "",
      "caseStudy": {
        "problem": {
          "en": "A basic robot needs richer interaction than fixed movement commands.",
          "ar": "يحتاج الروبوت إلى تفاعل يتجاوز أوامر الحركة الثابتة."
        },
        "solution": {
          "en": "Organised interaction as an input–interpretation–response pipeline so supported voice or gesture events can trigger motion and device behaviours.",
          "ar": "تنظيم التفاعل في مسار استقبال ثم تفسير ثم استجابة، بحيث تؤدي أوامر الصوت أو الإيماءات المدعومة إلى الحركة وسلوكيات الجهاز."
        },
        "role": {
          "en": "Firmware architecture, interaction logic and actuator integration.",
          "ar": "تصميم Firmware ومنطق التفاعل وربط المشغلات."
        },
        "architecture": {
          "en": "ESP32-S3/Arduino controller, sensor inputs, microphone/voice-command interface where supported, servo outputs and modular firmware.",
          "ar": "متحكم ESP32-S3 أو Arduino ومدخلات حساسات وواجهة ميكروفون وأوامر صوتية حسب تجهيز النموذج ومخارج Servo وFirmware مقسم لوحدات."
        },
        "result": {
          "en": "A modular base for interactive educational and assistive robotics experiments.",
          "ar": "قاعدة قابلة للتطوير لتجارب الروبوتات التعليمية والتفاعلية والمساعدة."
        }
      },
      "stage": "prototype"
    },
    {
      "id": "line-follower-robot",
      "categoryId": "embedded",
      "status": "published",
      "title": {
        "en": "Autonomous Mobile Robotics Suite",
        "ar": "منظومة الروبوتات المتحركة ذاتية التحكم"
      },
      "summary": {
        "en": "Consolidated robotics track covering PID line following, ultrasonic obstacle avoidance and Bluetooth phone control, combining sensor feedback, motor control and wireless command modes.",
        "ar": "منظومة روبوتات متحركة تجمع تتبع الخط باستخدام PID وتجنب العوائق بالموجات فوق الصوتية والتحكم عبر Bluetooth من الهاتف، مع دمج قراءة الحساسات والتحكم في المحركات والاتصال اللاسلكي."
      },
      "tags": [
        "Arduino",
        "C/C++",
        "IR Reflectance Array",
        "PID Control",
        "Ultrasonic Sensing",
        "Bluetooth Serial",
        "H-Bridge"
      ],
      "url": "",
      "caseStudy": {
        "problem": {
          "en": "Mobile robots need reliable sensor feedback and clearly separated operating modes; open-loop motor commands are not sufficient for tracking or obstacle-aware movement.",
          "ar": "تحتاج الروبوتات المتحركة إلى تغذية راجعة موثوقة وأنماط تشغيل واضحة؛ أوامر المحركات المفتوحة وحدها لا تكفي للتتبع أو تجنب العوائق."
        },
        "solution": {
          "en": "Grouped related prototype work into three modes: reflectance-based line tracking with PID steering correction, ultrasonic distance checks for obstacle decisions and Bluetooth serial commands for manual phone operation.",
          "ar": "تجميع الأعمال المتشابهة في ثلاثة أنماط: تتبع الخط بحساسات الانعكاس وتصحيح PID، وقياس المسافة بالموجات فوق الصوتية لاتخاذ قرارات تجنب العوائق، وأوامر Bluetooth للتحكم اليدوي من الهاتف."
        },
        "role": {
          "en": "Sensor calibration, embedded programming, motor-driver integration and control tuning.",
          "ar": "معايرة الحساسات وبرمجة المتحكم وربط درايفرات المحركات وضبط التحكم."
        },
        "architecture": {
          "en": "Arduino firmware, IR reflectance sensors, ultrasonic distance sensor, Bluetooth serial module, differential-drive chassis and H-bridge motor driver.",
          "ar": "Firmware على Arduino وحساسات انعكاس IR وحساس مسافة Ultrasonic ووحدة Bluetooth Serial وهيكل حركة تفاضلية ودرايفر محركات H-Bridge."
        },
        "result": {
          "en": "A reusable learning platform for feedback control, obstacle-aware movement and wireless robot operation.",
          "ar": "منصة قابلة لإعادة الاستخدام لتعلم التحكم بالتغذية الراجعة والحركة الواعية بالعوائق وتشغيل الروبوت لاسلكيًا."
        }
      },
      "stage": "prototype"
    },
    {
      "id": "robotic-arm",
      "categoryId": "robotics",
      "status": "published",
      "title": {
        "en": "Programmable Multi-Axis Robotic Arm",
        "ar": "ذراع روبوتية متعددة المحاور قابلة للبرمجة"
      },
      "summary": {
        "en": "Multi-axis robotic-arm prototype for calibrated servo positioning, manual control and coordinated motion sequences, forming a base for pick-and-place experiments.",
        "ar": "نموذج ذراع روبوتية متعددة المحاور لمعايرة مواضع السيرفو والتحكم اليدوي وتسلسلات الحركة المتناسقة، كأساس لتجارب الالتقاط والوضع."
      },
      "tags": [
        "Arduino / ESP32",
        "C/C++",
        "PWM",
        "Servo Motors",
        "Motion Sequencing"
      ],
      "url": "",
      "caseStudy": {
        "problem": {
          "en": "Precise object positioning requires coordinated actuator control.",
          "ar": "يتطلب تحديد موضع الأجسام بدقة تنسيق عمل المشغلات."
        },
        "solution": {
          "en": "Integrated multiple servo axes with defined position commands and manual movement controls for coordinated arm positioning.",
          "ar": "دمج عدة محاور Servo مع أوامر مواضع محددة وتحكم يدوي لإحداث حركة متناسقة للذراع."
        },
        "role": {
          "en": "Actuator-control firmware, motion sequencing and mechanical integration.",
          "ar": "برمجة التحكم في المشغلات وتسلسل الحركة والتكامل الميكانيكي."
        },
        "architecture": {
          "en": "Arduino/ESP32 controller, PWM servo outputs, multi-joint structure, calibrated position commands and manual control inputs.",
          "ar": "متحكم Arduino أو ESP32 ومخارج PWM لمحركات Servo وهيكل متعدد المفاصل وأوامر مواضع معايرة ومدخلات تحكم يدوي."
        },
        "result": {
          "en": "A foundation for more advanced motion sequencing and pick-and-place routines; industrial precision is not claimed.",
          "ar": "قاعدة لتطوير تسلسلات حركة وأعمال التقاط ووضع أكثر تقدمًا دون ادعاء دقة صناعية."
        }
      },
      "stage": "prototype"
    },
    {
      "id": "avr-rov",
      "categoryId": "hardware",
      "status": "published",
      "title": {
        "en": "ATmega32 Development Board & ROV Manipulator Assembly",
        "ar": "لوحة تطوير ATmega32 وتجميع ذراع مناور ROV"
      },
      "summary": {
        "en": "Cross-discipline electronics and mechanical-design work covering an ATmega32 development-board design and an ROV manipulator assembly, from circuit schematics and PCB layout to 3D mechanical parts.",
        "ar": "عمل يجمع تصميم الإلكترونيات والميكانيكا ويشمل لوحة تطوير ATmega32 وتجميع ذراع مناور ROV، من المخططات وتخطيط PCB إلى الأجزاء الميكانيكية ثلاثية الأبعاد."
      },
      "tags": [
        "AVR",
        "ATmega32",
        "C",
        "KiCad",
        "PCB Layout",
        "Fusion 360",
        "Blender",
        "ROV"
      ],
      "url": "https://github.com/ahmed4k4/AVR_Cproj",
      "caseStudy": {
        "problem": {
          "en": "Embedded development and underwater robotics require a suitable controller board and mechanical parts that fit the intended assembly.",
          "ar": "يتطلب تطوير الأنظمة المدمجة والروبوتات تحت الماء لوحة تحكم مناسبة وأجزاء ميكانيكية متوافقة مع التجميع المطلوب."
        },
        "solution": {
          "en": "Designed controller-board circuitry and PCB routing, then modelled mechanical parts and enclosure geometry for an underwater manipulator assembly.",
          "ar": "تصميم دائرة لوحة التحكم ومسارات PCB، ثم نمذجة الأجزاء الميكانيكية والغلاف الخاص بتجميع ذراع المناورة تحت الماء."
        },
        "role": {
          "en": "Electronics design, schematic capture, PCB layout and 3D mechanical modelling.",
          "ar": "تصميم الإلكترونيات ورسم المخططات وتخطيط PCB والنمذجة الميكانيكية ثلاثية الأبعاد."
        },
        "architecture": {
          "en": "ATmega32/AVR platform, KiCad schematic and PCB design, Fusion 360 and Blender mechanical models and ROV manipulator assembly.",
          "ar": "منصة ATmega32/AVR وتصميم المخططات والـPCB باستخدام KiCad ونماذج Fusion 360 وBlender وتجميع ذراع مناور ROV."
        },
        "result": {
          "en": "A cross-discipline hardware project connecting embedded electronics with practical mechanical design.",
          "ar": "مشروع هاردوير متعدد التخصصات يربط الإلكترونيات المدمجة بالتصميم الميكانيكي العملي."
        }
      },
      "stage": "prototype"
    },
    {
      "id": "web-chat-application",
      "categoryId": "web",
      "status": "published",
      "stage": "built",
      "title": {
        "en": "Real-Time Chat Web Application",
        "ar": "تطبيق محادثة فورية عبر الويب"
      },
      "summary": {
        "en": "An earlier browser-based chat application focused on the messaging interface and the user flow for exchanging and viewing conversation messages.",
        "ar": "تطبيق محادثة سابق يعمل عبر المتصفح، ويركز على واجهة الرسائل ومسار إرسال المحادثات وعرضها للمستخدم."
      },
      "tags": [
        "HTML5",
        "CSS3",
        "JavaScript",
        "Web UI",
        "Messaging Workflow"
      ],
      "url": "",
      "caseStudy": {
        "problem": {
          "en": "Users need a direct and understandable browser interface for exchanging messages and following a conversation.",
          "ar": "يحتاج المستخدم إلى واجهة متصفح واضحة ومباشرة لتبادل الرسائل ومتابعة المحادثة."
        },
        "solution": {
          "en": "Built an earlier chat experience around a focused conversation view and message interaction workflow.",
          "ar": "تنفيذ تجربة محادثة سابقة تتمحور حول شاشة المحادثة والتفاعل مع الرسائل."
        },
        "role": {
          "en": "Web interface and application implementation.",
          "ar": "تنفيذ واجهة الويب والتطبيق."
        },
        "architecture": {
          "en": "Browser-based web application using the foundational HTML, CSS and JavaScript stack; backend choices varied across early projects.",
          "ar": "تطبيق ويب يعمل عبر المتصفح باستخدام HTML وCSS وJavaScript، مع اختلاف اختيارات الـBackend بين المشروعات السابقة."
        },
        "result": {
          "en": "A completed supporting web project that contributed to later experience with interactive application workflows.",
          "ar": "مشروع ويب مساند تم تنفيذه وأسهم في اكتساب خبرة مبكرة في مسارات التطبيقات التفاعلية."
        }
      }
    },
    {
      "id": "online-exam-quiz-platform",
      "categoryId": "web",
      "status": "published",
      "stage": "built",
      "title": {
        "en": "Online Examination & Quiz Platform",
        "ar": "منصة الامتحانات والاختبارات الإلكترونية"
      },
      "summary": {
        "en": "An earlier web application for online quizzes and examination workflows, presenting questions and an interactive assessment experience in the browser.",
        "ar": "تطبيق ويب سابق للاختبارات القصيرة والامتحانات الإلكترونية، يعرض الأسئلة ويوفر تجربة تقييم تفاعلية داخل المتصفح."
      },
      "tags": [
        "HTML5",
        "CSS3",
        "JavaScript",
        "Assessment UI",
        "Web Application"
      ],
      "url": "",
      "caseStudy": {
        "problem": {
          "en": "Paper-style assessment workflows need a digital interface where learners can access questions and complete a quiz online.",
          "ar": "تحتاج الاختبارات التقليدية إلى واجهة رقمية تتيح للمتعلم الوصول إلى الأسئلة وإتمام الاختبار عبر الإنترنت."
        },
        "solution": {
          "en": "Developed an earlier examination and quiz application focused on question presentation and the online assessment flow.",
          "ar": "تطوير تطبيق سابق للامتحانات والاختبارات يركز على عرض الأسئلة ومسار التقييم الإلكتروني."
        },
        "role": {
          "en": "Frontend and application workflow implementation.",
          "ar": "تنفيذ الواجهة الأمامية ومسار عمل التطبيق."
        },
        "architecture": {
          "en": "Responsive browser UI built with core web technologies; detailed assessment and server-side features are not claimed beyond the recorded project scope.",
          "ar": "واجهة متجاوبة مبنية بتقنيات الويب الأساسية؛ ولا يتم ادعاء وظائف تقييم أو خصائص خادمية تتجاوز نطاق المشروع المعروف."
        },
        "result": {
          "en": "A completed supporting education-oriented web application.",
          "ar": "تطبيق ويب تعليمي مساند تم تنفيذه."
        }
      }
    },
    {
      "id": "cv-portfolio-websites",
      "categoryId": "web",
      "status": "published",
      "stage": "built",
      "title": {
        "en": "Personal CV & Portfolio Websites",
        "ar": "مواقع السيرة الذاتية وملفات الأعمال الشخصية"
      },
      "summary": {
        "en": "A set of earlier personal-profile websites created to present professional information, skills, selected work and contact details through structured web pages.",
        "ar": "مجموعة من مواقع الملفات الشخصية السابقة لعرض البيانات المهنية والمهارات والأعمال المختارة ووسائل التواصل من خلال صفحات ويب منظمة."
      },
      "tags": [
        "HTML5",
        "CSS3",
        "JavaScript",
        "Responsive Design",
        "Personal Branding"
      ],
      "url": "",
      "caseStudy": {
        "problem": {
          "en": "Professional information and project work need a clear public format that is easier to browse than a static document alone.",
          "ar": "تحتاج المعلومات المهنية والمشروعات إلى طريقة عرض عامة ومنظمة يسهل تصفحها إلى جانب المستندات الثابتة."
        },
        "solution": {
          "en": "Built personal CV and portfolio pages that organise profile details, skills, projects and contact information.",
          "ar": "تنفيذ صفحات للسيرة الذاتية وملفات الأعمال تنظم بيانات الملف الشخصي والمهارات والمشروعات ووسائل التواصل."
        },
        "role": {
          "en": "Web design and frontend implementation.",
          "ar": "تصميم الويب وتنفيذ الواجهة الأمامية."
        },
        "architecture": {
          "en": "HTML, CSS and JavaScript pages with responsive presentation patterns.",
          "ar": "صفحات باستخدام HTML وCSS وJavaScript مع أساليب عرض متجاوبة."
        },
        "result": {
          "en": "Completed personal-branding web work that established the foundation for the current multi-page engineering portfolio.",
          "ar": "أعمال ويب مكتملة للهوية الشخصية شكّلت أساسًا لتطوير ملف الأعمال الهندسي متعدد الصفحات الحالي."
        }
      }
    },
    {
      "id": "quran-reading-audio-site",
      "categoryId": "web",
      "status": "published",
      "stage": "built",
      "title": {
        "en": "Quran Reading & Audio Website",
        "ar": "موقع قراءة القرآن الكريم والاستماع الصوتي"
      },
      "summary": {
        "en": "An earlier content-focused website for Quran reading and audio access, combining a reading-oriented page structure with listening content.",
        "ar": "موقع محتوى سابق لقراءة القرآن الكريم والوصول إلى التلاوات الصوتية، يجمع بين تنظيم صفحات القراءة ومحتوى الاستماع."
      },
      "tags": [
        "HTML5",
        "CSS3",
        "JavaScript",
        "Content UI",
        "Audio Experience"
      ],
      "url": "https://github.com/ahmed4k4/quran",
      "caseStudy": {
        "problem": {
          "en": "Reading and audio content benefit from a simple interface that keeps the primary content easy to reach.",
          "ar": "يستفيد محتوى القراءة والصوت من واجهة بسيطة تسهّل الوصول إلى المحتوى الأساسي."
        },
        "solution": {
          "en": "Created a Quran-oriented website with reading and audio-focused content presentation.",
          "ar": "إنشاء موقع متخصص في القرآن الكريم مع عرض يركز على القراءة والمحتوى الصوتي."
        },
        "role": {
          "en": "Website implementation and content presentation.",
          "ar": "تنفيذ الموقع وتنظيم عرض المحتوى."
        },
        "architecture": {
          "en": "A web frontend using core browser technologies; no unverified recitation catalogue or streaming infrastructure is claimed.",
          "ar": "واجهة ويب باستخدام تقنيات المتصفح الأساسية؛ ولا يتم ادعاء مكتبة تلاوات أو بنية بث غير موثقة."
        },
        "result": {
          "en": "A completed content-oriented web project in the supporting portfolio.",
          "ar": "مشروع ويب مكتمل يركز على المحتوى ضمن الأعمال السابقة."
        }
      }
    },
    {
      "id": "restaurant-websites",
      "categoryId": "web",
      "status": "published",
      "stage": "built",
      "title": {
        "en": "Restaurant Websites & Digital Presence",
        "ar": "مواقع المطاعم والحضور الرقمي"
      },
      "summary": {
        "en": "A collection of earlier small-business restaurant websites with responsive menus, brand presentation and customer-facing contact or inquiry flows.",
        "ar": "مجموعة من مواقع المطاعم والمشروعات الصغيرة السابقة، مع قوائم متجاوبة وعرض للهوية ووسائل تواصل أو استفسار للعملاء."
      },
      "tags": [
        "HTML5",
        "CSS3",
        "JavaScript",
        "Business Websites",
        "Responsive UI"
      ],
      "url": "",
      "caseStudy": {
        "problem": {
          "en": "Small businesses need a clear online presence to introduce the venue and make key information accessible.",
          "ar": "تحتاج الأنشطة الصغيرة إلى حضور رقمي واضح للتعريف بالمكان وإتاحة المعلومات الأساسية."
        },
        "solution": {
          "en": "Built restaurant-oriented web pages with structured business content and responsive presentation.",
          "ar": "تنفيذ صفحات ويب مخصصة للمطاعم مع تنظيم محتوى النشاط وعرض متجاوب."
        },
        "role": {
          "en": "Website design and frontend implementation.",
          "ar": "تصميم المواقع وتنفيذ الواجهة الأمامية."
        },
        "architecture": {
          "en": "Responsive web pages using HTML, CSS and JavaScript.",
          "ar": "صفحات ويب متجاوبة باستخدام HTML وCSS وJavaScript."
        },
        "result": {
          "en": "The individual restaurant-site efforts are now listed as distinct supporting portfolio work, with clear scope and without describing them as enterprise-scale platforms.",
          "ar": "تم عرض أعمال مواقع المطاعم كمشروعات مساندة مستقلة داخل الملف، مع توضيح نطاقها دون وصفها كمنصات مؤسسية ضخمة."
        }
      }
    },
    {
      "id": "early-ecommerce-storefronts",
      "categoryId": "web",
      "status": "published",
      "stage": "built",
      "title": {
        "en": "Earlier E-Commerce Storefront Interfaces",
        "ar": "واجهات متاجر إلكترونية سابقة"
      },
      "summary": {
        "en": "Earlier e-commerce website experiences centred on presenting products and organising browsing journeys, separate from the later Hazo Stor storefront.",
        "ar": "تجارب سابقة لمواقع تجارة إلكترونية ركزت على عرض المنتجات وتنظيم التصفح، وهي منفصلة عن متجر Hazo Stor الأحدث."
      },
      "tags": [
        "HTML5",
        "CSS3",
        "JavaScript",
        "E-Commerce UI",
        "Product Presentation"
      ],
      "url": "",
      "caseStudy": {
        "problem": {
          "en": "Online storefronts need clear product presentation and predictable navigation so visitors can explore a catalogue.",
          "ar": "تحتاج المتاجر الإلكترونية إلى عرض واضح للمنتجات وتنقل منظم يسمح للزائر بتصفح الكتالوج."
        },
        "solution": {
          "en": "Developed earlier e-commerce interfaces and product browsing experiences as supporting web projects.",
          "ar": "تطوير واجهات تجارة إلكترونية وتجارب تصفح منتجات ضمن مشروعات الويب السابقة."
        },
        "role": {
          "en": "Frontend website implementation.",
          "ar": "تنفيذ واجهات المواقع."
        },
        "architecture": {
          "en": "Responsive web frontend built with HTML, CSS and JavaScript; payment or fulfilment capabilities are not claimed.",
          "ar": "واجهة ويب متجاوبة باستخدام HTML وCSS وJavaScript؛ ولا يتم ادعاء إمكانات دفع أو تنفيذ طلبات غير موثقة."
        },
        "result": {
          "en": "A set of completed supporting storefront experiments that precede the Hazo Stor platform.",
          "ar": "مجموعة من تجارب المتاجر المساندة التي سبقت منصة Hazo Stor."
        }
      }
    }
  ],
  "roadmap": [
    {
      "id": "uav-autopilot",
      "title": {
        "en": "Autonomous UAV & Ground Station",
        "ar": "درون ذاتي التحكم ومحطة أرضية"
      },
      "summary": {
        "en": "Simulation-first UAV platform combining flight-controller integration, IMU/GNSS sensing, telemetry, mission planning and safety monitoring.",
        "ar": "منصة درون تبدأ بالمحاكاة وتجمع بين وحدة التحكم بالطيران وحساسات IMU/GNSS والاتصالات عن بعد وتخطيط المهام ومراقبة السلامة."
      },
      "level": {
        "en": "Advanced · Research / Planned",
        "ar": "متقدم · بحث وتخطيط"
      },
      "stack": {
        "en": "PX4 or ArduPilot · STM32/ESP32 companion · IMU · GNSS · ESC telemetry · QGroundControl",
        "ar": "PX4 أو ArduPilot · STM32/ESP32 · IMU · GNSS · Telemetry · ESC · QGroundControl"
      },
      "focus": {
        "en": "Sensor fusion, state estimation, PID tuning, telemetry, failsafe logic, geofencing and simulation validation.",
        "ar": "دمج الحساسات وتقدير الحالة وضبط PID والاتصالات ومنطق الفشل الآمن وتحديد النطاق واختبارات المحاكاة."
      },
      "deliverables": {
        "en": "Simulation model, ground-station dashboard, telemetry logger, safety checklist and staged prototype documentation.",
        "ar": "نموذج محاكاة ولوحة محطة أرضية ومسجل Telemetry وقائمة سلامة وتوثيق مراحل النموذج."
      }
    },
    {
      "id": "edge-ai-rover",
      "title": {
        "en": "Edge-AI Vision Rover",
        "ar": "روبوت متحرك للرؤية والذكاء الاصطناعي الطرفي"
      },
      "summary": {
        "en": "Camera-equipped mobile robot performing on-device object detection/tracking while a dedicated microcontroller handles deterministic motor and sensor control.",
        "ar": "روبوت متحرك مزود بكاميرا يكتشف ويتتبع الأجسام على الجهاز، بينما يتولى متحكم منفصل التحكم في المحركات والحساسات."
      },
      "level": {
        "en": "Advanced · Planned",
        "ar": "متقدم · مخطط"
      },
      "stack": {
        "en": "Raspberry Pi or Jetson · ESP32 · ROS 2 · OpenCV · object detection · encoders · ToF/LiDAR",
        "ar": "Raspberry Pi أو Jetson · ESP32 · ROS 2 · OpenCV · اكتشاف الأجسام · Encoders · ToF/LiDAR"
      },
      "focus": {
        "en": "Computer vision, inference latency, ROS 2 messaging, odometry, path planning and emergency-stop behaviour.",
        "ar": "الرؤية الحاسوبية وزمن الاستدلال ورسائل ROS 2 وقياس الحركة وتخطيط المسار والتوقف الطارئ."
      },
      "deliverables": {
        "en": "Modular rover, camera pipeline, motor firmware, navigation demo and telemetry dashboard.",
        "ar": "روبوت وحدات ومسار كاميرا وFirmware للمحركات وتجربة ملاحة ولوحة Telemetry."
      }
    },
    {
      "id": "iiot-maintenance",
      "title": {
        "en": "IIoT Predictive-Maintenance Node",
        "ar": "وحدة صيانة تنبؤية صناعية IIoT"
      },
      "summary": {
        "en": "Industrial node monitoring vibration, temperature and current, streaming time-series data and flagging abnormal machine behaviour.",
        "ar": "وحدة صناعية تراقب الاهتزاز والحرارة والتيار وترسل بيانات زمنية وتحدد السلوك غير الطبيعي للآلات."
      },
      "level": {
        "en": "Advanced · Planned",
        "ar": "متقدم · مخطط"
      },
      "stack": {
        "en": "ESP32 · vibration IMU · current/temperature sensors · MQTT · InfluxDB/PostgreSQL · Next.js",
        "ar": "ESP32 · حساس اهتزاز IMU · حساسات تيار وحرارة · MQTT · InfluxDB/PostgreSQL · Next.js"
      },
      "focus": {
        "en": "Signal filtering, sampling strategy, anomaly detection, device provisioning and OTA updates.",
        "ar": "فلترة الإشارات وأخذ العينات واكتشاف الشذوذ وتجهيز الأجهزة والتحديث عبر الهواء."
      },
      "deliverables": {
        "en": "Sensor PCB, enclosure, firmware, MQTT gateway, trend charts, alert rules and maintenance report.",
        "ar": "لوحة PCB وعلبة وFirmware وبوابة MQTT ورسوم اتجاهات وقواعد تنبيه وتقرير صيانة."
      }
    },
    {
      "id": "smart-energy",
      "title": {
        "en": "Smart Energy Monitor & Home EMS",
        "ar": "مراقبة الطاقة وإدارة الأحمال الذكية"
      },
      "summary": {
        "en": "Safe low-voltage energy-monitoring and load-management system measuring consumption, tracking trends and scheduling controllable loads.",
        "ar": "نظام آمن بجهد منخفض لمراقبة الطاقة وإدارة الأحمال وقياس الاستهلاك ومتابعة الاتجاهات وجدولة الأحمال."
      },
      "level": {
        "en": "Advanced · Planned",
        "ar": "متقدم · مخطط"
      },
      "stack": {
        "en": "ESP32 · isolated voltage/current sensing · Modbus/RS485 · MQTT · time-series DB · dashboard",
        "ar": "ESP32 · حساسات جهد وتيار معزولة · Modbus/RS485 · MQTT · قاعدة بيانات زمنية · لوحة ويب"
      },
      "focus": {
        "en": "Calibration, electrical isolation, power calculations, energy analytics, alarms and schedule optimisation.",
        "ar": "المعايرة والعزل الكهربائي وحسابات القدرة وتحليلات الطاقة والتنبيهات وتحسين الجداول."
      },
      "deliverables": {
        "en": "Low-voltage demonstrator, measurement firmware, energy dashboard and reports.",
        "ar": "نموذج بجهد منخفض وFirmware قياس ولوحة طاقة وتقارير استهلاك."
      }
    },
    {
      "id": "warehouse-agv",
      "title": {
        "en": "Autonomous Warehouse AGV & Fleet",
        "ar": "عربة مستودعات ذاتية ونظام إدارة أسطول"
      },
      "summary": {
        "en": "Warehouse robot following mapped routes, localising, avoiding obstacles and reporting state to a fleet-management console.",
        "ar": "روبوت مستودعات يتبع مسارات ويحدد موقعه ويتجنب العوائق ويرسل حالته إلى لوحة إدارة أسطول."
      },
      "level": {
        "en": "Advanced · Planned",
        "ar": "متقدم · مخطط"
      },
      "stack": {
        "en": "ESP32/STM32 · encoders · ToF/LiDAR · AprilTag/QR · ROS 2 · MQTT · Next.js",
        "ar": "ESP32/STM32 · Encoders · ToF/LiDAR · AprilTag/QR · ROS 2 · MQTT · Next.js"
      },
      "focus": {
        "en": "Odometry, PID motion, localisation, route planning, docking, collision zones and multi-device state.",
        "ar": "قياس الحركة والتحكم PID وتحديد الموقع وتخطيط المسار والالتحام ومناطق التصادم وإدارة عدة أجهزة."
      },
      "deliverables": {
        "en": "AGV prototype, route map, docking station, fleet API, operator dashboard and simulation.",
        "ar": "نموذج AGV وخريطة مسار ومحطة التحام وFleet API ولوحة مشغل وبيئة محاكاة."
      }
    },
    {
      "id": "mini-scada",
      "title": {
        "en": "Industrial IoT Gateway & Mini-SCADA",
        "ar": "بوابة إنترنت أشياء صناعية ونظام SCADA مصغر"
      },
      "summary": {
        "en": "Multi-protocol industrial gateway reading Modbus/RS485 devices, buffering offline data and visualising alarms and trends.",
        "ar": "بوابة صناعية متعددة البروتوكولات تقرأ Modbus/RS485 وتخزن البيانات عند انقطاع الاتصال وتعرض التنبيهات والاتجاهات."
      },
      "level": {
        "en": "Advanced · Planned",
        "ar": "متقدم · مخطط"
      },
      "stack": {
        "en": "ESP32/Linux SBC · RS485 · Modbus RTU/TCP · MQTT · PostgreSQL · Next.js",
        "ar": "ESP32 أو Linux SBC · RS485 · Modbus RTU/TCP · MQTT · PostgreSQL · Next.js"
      },
      "focus": {
        "en": "Protocol parsing, store-and-forward queues, device identity, access control and reconnect logic.",
        "ar": "تحليل البروتوكولات وتخزين وإعادة إرسال البيانات وهوية الأجهزة والتحكم في الوصول وإعادة الاتصال."
      },
      "deliverables": {
        "en": "Gateway service, device registry, SCADA-style dashboard, alarm history and deployment guide.",
        "ar": "خدمة بوابة وسجل أجهزة ولوحة SCADA وسجل تنبيهات ودليل نشر."
      }
    },
    {
      "id": "can-logger",
      "title": {
        "en": "CAN Bus / OBD-II Read-Only Logger",
        "ar": "مسجل CAN Bus وOBD-II للقراءة فقط"
      },
      "summary": {
        "en": "Read-only automotive diagnostics gateway capturing CAN frames, timestamping events and decoding selected OBD-II parameters.",
        "ar": "بوابة تشخيص سيارات للقراءة فقط تلتقط إطارات CAN وتؤرخ الأحداث وتفك بعض معلمات OBD-II."
      },
      "level": {
        "en": "Advanced · Planned",
        "ar": "متقدم · مخطط"
      },
      "stack": {
        "en": "ESP32/STM32 · CAN transceiver · OBD-II · SD storage · Python decoder · dashboard",
        "ar": "ESP32/STM32 · CAN Transceiver · OBD-II · تخزين SD · محلل Python · لوحة ويب"
      },
      "focus": {
        "en": "CAN framing, filtering, timestamps, DBC decoding, logging and strict read-only safety limits.",
        "ar": "إطارات CAN والفلترة والطوابع الزمنية وفك DBC والتسجيل وحدود الأمان للقراءة فقط."
      },
      "deliverables": {
        "en": "Bench-test harness, CAN logger, decoded views, exports and safety notes.",
        "ar": "منصة اختبار مكتبية ومسجل CAN وعرض المعلمات وأدوات تصدير وتوثيق السلامة."
      }
    },
    {
      "id": "offline-attendance-terminal",
      "title": {
        "en": "Offline-First RFID Attendance Terminal",
        "ar": "وحدة حضور RFID تعمل دون اتصال"
      },
      "summary": {
        "en": "Branch-ready terminal identifying cards locally, timestamping events with RTC, queuing offline and securely synchronising after connectivity returns.",
        "ar": "وحدة حضور للفروع تتعرف على البطاقات محليًا وتسجل الوقت باستخدام RTC وتحفظ العمليات دون اتصال ثم تزامنها عند عودة الشبكة."
      },
      "level": {
        "en": "Advanced · Planned",
        "ar": "متقدم · مخطط"
      },
      "stack": {
        "en": "ESP32/STM32 · RFID/NFC · RTC · encrypted queue · Wi-Fi/Ethernet · Supabase/Firebase",
        "ar": "ESP32/STM32 · RFID/NFC · RTC · سجل مشفر · Wi-Fi/Ethernet · Supabase/Firebase"
      },
      "focus": {
        "en": "Offline integrity, duplicate prevention, clock drift, device identity and sync retries.",
        "ar": "سلامة البيانات دون اتصال ومنع التكرار وانحراف الساعة وهوية الجهاز وإعادة محاولات المزامنة."
      },
      "deliverables": {
        "en": "Reader prototype, firmware, offline queue, sync API and admin dashboard.",
        "ar": "نموذج قارئ وFirmware وسجل Offline وواجهة مزامنة ولوحة إدارة."
      }
    },
    {
      "id": "smart-greenhouse",
      "title": {
        "en": "Smart Agriculture & Greenhouse Automation",
        "ar": "الزراعة الذكية وأتمتة البيوت الزراعية"
      },
      "summary": {
        "en": "Distributed greenhouse platform for environmental sensing, irrigation scheduling, edge automation and remote farm operations.",
        "ar": "منصة موزعة للبيوت الزراعية لمراقبة البيئة وجدولة الري والأتمتة الطرفية وإدارة المزرعة."
      },
      "level": {
        "en": "Advanced · IoT + Control",
        "ar": "متقدم · إنترنت الأشياء والتحكم"
      },
      "stack": {
        "en": "ESP32 · LoRa · soil moisture/EC/pH · climate sensors · MQTT · PostgreSQL · Next.js",
        "ar": "ESP32 · LoRa · رطوبة التربة وEC وpH · حساسات المناخ · MQTT · PostgreSQL · Next.js"
      },
      "focus": {
        "en": "Sensor calibration, zone-based irrigation, local fail-safe, low-power telemetry and crop analytics.",
        "ar": "معايرة الحساسات والري حسب المناطق والأمان المحلي والاتصالات منخفضة الطاقة وتحليلات المحصول."
      },
      "deliverables": {
        "en": "Sensor nodes, gateway, irrigation prototype, farm dashboard and alert reports.",
        "ar": "عقد حساسات وبوابة ونموذج ري ولوحة مزرعة وتقارير تنبيه."
      }
    },
    {
      "id": "edge-vision-inspection",
      "title": {
        "en": "Edge-AI Industrial Vision Inspection",
        "ar": "فحص صناعي بالرؤية والذكاء الاصطناعي الطرفي"
      },
      "summary": {
        "en": "Machine-vision station detecting product defects on a controlled bench conveyor and reporting traceable inspection outcomes.",
        "ar": "محطة رؤية آلية لاكتشاف عيوب المنتجات على سير تجريبي مضبوط وإرسال نتائج فحص قابلة للتتبع."
      },
      "level": {
        "en": "Advanced · Edge AI",
        "ar": "متقدم · الذكاء الاصطناعي الطرفي"
      },
      "stack": {
        "en": "Raspberry Pi/Jetson · Camera · OpenCV · YOLO · Python · ESP32 I/O · MQTT",
        "ar": "Raspberry Pi أو Jetson · كاميرا · OpenCV · YOLO · Python · ESP32 I/O · MQTT"
      },
      "focus": {
        "en": "Dataset quality, lighting, inference latency, false positives, actuator timing and quality records.",
        "ar": "جودة البيانات والإضاءة وزمن الاستدلال والإنذارات الخاطئة وتوقيت المشغل وسجلات الجودة."
      },
      "deliverables": {
        "en": "Inspection cell, labelled dataset, edge service, actuator demo and quality dashboard.",
        "ar": "خلية فحص وبيانات مصنفة وخدمة طرفية وتجربة مشغل ولوحة جودة."
      }
    },
    {
      "id": "logic-analyzer",
      "title": {
        "en": "Portable Multi-Protocol Analyzer",
        "ar": "محلل محمول متعدد البروتوكولات"
      },
      "summary": {
        "en": "USB-connected embedded instrument capturing and decoding UART, I2C and SPI with waveform/trace viewing and export.",
        "ar": "أداة قياس مدمجة تتصل عبر USB لالتقاط وفك UART وI2C وSPI مع عرض الموجات والإشارات والتصدير."
      },
      "level": {
        "en": "Advanced · Embedded Tools",
        "ar": "متقدم · أدوات الأنظمة المدمجة"
      },
      "stack": {
        "en": "RP2040/STM32 · DMA · USB CDC · C/C++ · Python trace viewer",
        "ar": "RP2040/STM32 · DMA · USB CDC · C/C++ · عارض إشارات Python"
      },
      "focus": {
        "en": "Sampling accuracy, triggers, ring buffers, timestamps, protocol decoders and input protection.",
        "ar": "دقة أخذ العينات وشروط التفعيل ومخازن الحلقات والطوابع الزمنية وفك البروتوكولات وحماية المداخل."
      },
      "deliverables": {
        "en": "Analyzer board, capture firmware, decoder library, trace viewer and CSV/VCD export.",
        "ar": "لوحة محلل وFirmware للالتقاط ومكتبة فك بروتوكولات وواجهة عرض وتصدير CSV/VCD."
      }
    },
    {
      "id": "ros2-fleet",
      "title": {
        "en": "ROS 2 Robot Fleet & Telemetry Supervisor",
        "ar": "منصة إشراف واتصالات لأسطول روبوتات ROS 2"
      },
      "summary": {
        "en": "Supervisory platform monitoring multiple mobile robots, visualising telemetry/maps, assigning missions and auditing events.",
        "ar": "منصة إشراف لمراقبة عدة روبوتات متحركة وعرض القياسات والخرائط وتوزيع المهام ومراجعة الأحداث."
      },
      "level": {
        "en": "Advanced · Robotics + Distributed Systems",
        "ar": "متقدم · روبوتات وأنظمة موزعة"
      },
      "stack": {
        "en": "ROS 2 · Nav2 · micro-ROS · ESP32 · Raspberry Pi · MQTT/WebSockets · PostgreSQL · Next.js",
        "ar": "ROS 2 · Nav2 · micro-ROS · ESP32 · Raspberry Pi · MQTT/WebSockets · PostgreSQL · Next.js"
      },
      "focus": {
        "en": "Robot identity, mission states, telemetry, map visualisation, reconnect handling, command authorization and safe stops.",
        "ar": "هوية الروبوت وحالات المهام والقياسات وعرض الخرائط وإعادة الاتصال وصلاحيات الأوامر والتوقف الآمن."
      },
      "deliverables": {
        "en": "Two-robot simulation, fleet API, mission queue, live dashboard and event history.",
        "ar": "محاكاة روبوتين وواجهة Fleet API وطابور مهام ولوحة مباشرة وسجل أحداث."
      }
    },
    {
      "id": "esp32-ai-voice-terminal",
      "title": {
        "en": "ESP32-S3 AI Voice Terminal",
        "ar": "وحدة مساعد صوتي ذكي باستخدام ESP32-S3"
      },
      "summary": {
        "en": "A compact voice-first desk terminal with wake-word detection, push-to-talk, local device commands, optional cloud AI conversations, spoken responses and a small visual status interface.",
        "ar": "وحدة مكتبية تعتمد على التفاعل الصوتي، مع اكتشاف كلمة التنبيه والتحكم بالضغط للتحدث وأوامر محلية للأجهزة ومحادثات ذكاء اصطناعي سحابية اختيارية وردود صوتية وواجهة حالة مرئية."
      },
      "level": {
        "en": "Advanced · Embedded AI / Voice UX",
        "ar": "متقدم · الذكاء الاصطناعي المدمج وتجربة الصوت"
      },
      "stack": {
        "en": "ESP32-S3-N16R8, I2S microphone, I2S audio codec/amplifier, wake-word/VAD, Wi-Fi, MQTT/HTTPS, optional cloud STT/LLM/TTS, TFT/OLED",
        "ar": "ESP32-S3-N16R8 وميكروفون I2S وكودك/مكبر صوت I2S واكتشاف كلمة التنبيه وVAD وWi-Fi وMQTT/HTTPS وخدمات STT/LLM/TTS اختيارية وشاشة TFT/OLED"
      },
      "focus": {
        "en": "Audio capture and buffering, echo/noise handling, wake-word latency, command authentication, privacy controls, offline local intents, cloud fallback, OTA updates and secure provisioning.",
        "ar": "التقاط الصوت وتخزينه المؤقت وتقليل الصدى والضوضاء وزمن اكتشاف كلمة التنبيه وتوثيق الأوامر وضوابط الخصوصية والأوامر المحلية دون إنترنت والاتصال السحابي الاحتياطي والتحديثات الآمنة وتجهيز الأجهزة."
      },
      "deliverables": {
        "en": "Working voice terminal prototype, local command set, audio pipeline, device-control API, conversation state UI, secure settings and latency/power benchmark report.",
        "ar": "نموذج وحدة صوتية يعمل ومجموعة أوامر محلية ومسار صوتي وواجهة للتحكم بالأجهزة وواجهة حالة المحادثة وإعدادات آمنة وتقرير قياس زمن الاستجابة واستهلاك الطاقة."
      }
    },
    {
      "id": "assistive-vision-audio-device",
      "title": {
        "en": "Assistive Vision & Audio Navigation Device",
        "ar": "جهاز مساعد للرؤية والتوجيه الصوتي"
      },
      "summary": {
        "en": "A wearable or handheld assistive prototype that combines a camera, microphone and a single-ear audio interface to describe selected objects, read short text and announce nearby obstacles or navigation cues.",
        "ar": "نموذج مساعد قابل للارتداء أو الحمل يجمع كاميرا وميكروفونًا وسماعة أذن واحدة لوصف بعض العناصر وقراءة نصوص قصيرة والتنبيه للعوائق القريبة وإرشادات الاتجاه."
      },
      "level": {
        "en": "Advanced · Human-Centred Embedded AI",
        "ar": "متقدم · ذكاء اصطناعي مدمج متمحور حول الإنسان"
      },
      "stack": {
        "en": "Camera, microphone, ESP32-S3 or Raspberry Pi companion, local/laptop AI inference, OCR, object detection, BLE/Wi-Fi, one-ear audio output and optional haptic feedback",
        "ar": "كاميرا وميكروفون وESP32-S3 أو Raspberry Pi للمعالجة المساعدة واستدلال AI محلي أو على اللابتوب وOCR واكتشاف الأجسام وBLE/Wi-Fi ومخرج صوت لأذن واحدة واهتزاز اختياري"
      },
      "focus": {
        "en": "Low-latency perception, voice-triggered capture, OCR/object confidence, concise audio prompts, privacy-by-design, battery life, fail-safe feedback and user testing in controlled environments.",
        "ar": "تقليل زمن الإدراك والتقاط الصور بالأوامر الصوتية وثقة OCR واكتشاف الأجسام ورسائل صوتية قصيرة والخصوصية من التصميم وعمر البطارية والتنبيه الآمن واختبار المستخدم في بيئات مضبوطة."
      },
      "deliverables": {
        "en": "Camera/audio prototype, perception pipeline, spoken feedback layer, command interface, power profile, usability test plan and safety limitations document.",
        "ar": "نموذج كاميرا وصوت ومسار إدراك وطبقة تغذية راجعة صوتية وواجهة أوامر وملف استهلاك الطاقة وخطة اختبار الاستخدام ووثيقة حدود السلامة."
      }
    }
  ]
}
$portfolio_content$::jsonb)
on conflict (site_id) do update
set content = excluded.content, updated_at = now();
