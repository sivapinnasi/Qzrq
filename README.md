<div align="center">

# ⚛️ Qzrq — Independent Quantum Software Development Environment (QSDE)

**Design quantum circuits visually, edit OpenQASM 2.0 in real time, and run on live quantum hardware.**

[![License: MIT](https://img.shields.io/badge/License-MIT-F3AE4D?style=for-the-badge)](LICENSE)
[![React 19](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tauri v2](https://img.shields.io/badge/Tauri-v2-FFC131?style=for-the-badge&logo=tauri&logoColor=black)](https://tauri.app/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)

<br />

[![Download Desktop App](https://img.shields.io/badge/Download_App-Windows_%7C_macOS_%7C_Linux-F3AE4D?style=for-the-badge&logo=github)](https://github.com/sivapinnasi/qzrq/releases)
[![Say Thanks (India)](https://img.shields.io/badge/Say_Thanks-India-35C98B?style=for-the-badge&logo=heart&logoColor=white)](https://justathanks.com/pinnasisivakumar)
[![Buy Me a Coffee](https://img.shields.io/badge/Buy_Me_a_Coffee-Global-FFDD00?style=for-the-badge&logo=buy-me-a-coffee&logoColor=black)](https://www.buymeacoffee.com/sivakumarpinnasi)

</div>

---

## ✨ Features

| Feature | Description |
| :--- | :--- |
| 🎨 **Visual Circuit Composer** | Drag and drop single-qubit, rotation, phase, and multi-qubit gates onto qubit wires. |
| 💻 **Live OpenQASM 2.0 Editor** | Real-time two-way sync between the visual circuit canvas and OpenQASM 2.0 code. |
| 🔌 **Multi-Provider Hardware** | Connect **Ojanvu Planck 2**, **IBM Quantum**, **IonQ**, **Rigetti QCS**, or any **Custom QASM Endpoint**. |
| 🔒 **Local-First & Private** | Circuits and API keys stay on your device (`localStorage`). No backend server required. |
| 🖥️ **Native Desktop App** | Lightweight ~8 MB installers for Windows (`.exe`), macOS (`.dmg`), and Linux (`.AppImage`). |

---

## 🚀 Quick Start

<details>
<summary><b>🌐 Run Web Version Locally</b></summary>

```bash
git clone https://github.com/sivapinnasi/Qzrq.git
cd Qzrq
npm install
npm run dev
```

</details>

<details>
<summary><b>🖥️ Build Native Desktop App (Tauri)</b></summary>

Prerequisites: [Node.js 22+](https://nodejs.org/) and [Rust](https://www.rust-lang.org/tools/install).

```bash
npm install
npm run build
npx @tauri-apps/cli build
```

Installers are generated in `src-tauri/target/release/bundle/`.

</details>

---

## 👨‍💻 Developer

**Pinnasi Siva Kumar**

[![Email](https://img.shields.io/badge/Email-pinnasishivakumar2004%40gmail.com-EA4335?style=flat-square&logo=gmail&logoColor=white)](mailto:pinnasishivakumar2004@gmail.com)
[![GitHub](https://img.shields.io/badge/GitHub-sivapinnasi-181717?style=flat-square&logo=github&logoColor=white)](https://github.com/sivapinnasi)

---

## 📄 License

Licensed under the **MIT License**.
