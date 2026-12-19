# Qzrq - Quantum Circuit Builder & IDE

**Qzrq** is a modern, dark-themed Quantum Circuit Builder and OpenQASM 2.0 IDE. Design quantum circuits visually with drag-and-drop gates, edit OpenQASM 2.0 in real time, and run jobs on quantum hardware providers using your own API keys.

## Features

- **Visual Circuit Composer**: Drag-and-drop single-qubit, rotation, phase, and multi-qubit gates onto qubit wires with live parameter editing.
- **OpenQASM 2.0 Editor**: Real-time two-way synchronization between the visual circuit canvas and OpenQASM 2.0 code.
- **Multi-Provider Hardware Execution**: Connect **Ojanvu Planck 2**, **IBM Quantum**, **IonQ**, **Rigetti QCS**, or any **Custom QASM Endpoint** using your own API key.
- **Local-First & Private**: Circuits and API keys are stored locally in your browser/app (`localStorage`) and sent directly to your selected quantum provider.
- **Desktop App (Tauri)**: Lightweight native desktop installers for Windows (`.exe`/`.msi`), macOS (`.dmg`), and Linux (`.AppImage`/`.deb`).

## Tech Stack

- **Frontend**: React 19, TypeScript, TanStack Router/Start, Zustand, Tailwind CSS v4, Lucide Icons
- **Desktop Packaging**: Tauri v2 (`src-tauri/tauri.conf.json`)
- **Quantum Standard**: OpenQASM 2.0

## Getting Started (Web / Dev)

```bash
npm install
npm run dev
```

## Building the Downloadable Desktop App (Tauri)

Prerequisites: [Node.js 22+](https://nodejs.org/) and [Rust](https://www.rust-lang.org/tools/install).

```bash
npm install
npm run build
npx @tauri-apps/cli build
```

The native installers (`.exe`, `.msi`, `.dmg`, `.AppImage`) will be generated in `src-tauri/target/release/bundle/`.

## Developer

Developed by **Pinnasi Siva Kumar**

- Email: `pinnasishivakumar2004@gmail.com`
- GitHub: [github.com/sivapinnasi](https://github.com/sivapinnasi)

## Support

- **India**: [Say Thanks on JustAThanks](https://justathanks.com/pinnasisivakumar)
- **Global**: [Buy Me a Coffee](https://www.buymeacoffee.com/sivakumarpinnasi)

## License

MIT License. See [LICENSE](LICENSE) for details.
