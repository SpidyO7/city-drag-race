# 🛺 Rickshaw Rush: Desi Drag

A fast-paced, meme-powered 3D Indian auto-rickshaw drag racing game built for the web. Race head-to-head down iconic historical streets in **Kolkata**, **Hyderabad**, and **Delhi**, nail your gear shifts, dodge street obstacles, and trigger classic desi meme voices and horns.

### 🚀 [Play Live Now → city-drag-race.vercel.app](https://city-drag-race.vercel.app)

---

## ✨ Features

* **3 Iconic Historical City Tracks**
  * **Kolkata — Heritage Stretch:** Cobblestone streets, inlaid tram tracks, colonial architecture, golden-hour lighting, and silhouettes of Howrah Bridge & Victoria Memorial.
  * **Hyderabad — Old City Run:** Glowing evening bazaar lanterns, Laad Bazaar-style storefronts, and a towering Charminar framing the finish line.
  * **Delhi — Purani Dilli Dash:** Red sandstone arches, dusk skyline, and Red Fort / India Gate monuments.
* **Arcade Drag-Race Mechanics**
  * **Launch Control:** Rev in the green RPM sweet spot during the 3-2-1 countdown for a Perfect Launch.
  * **5-Speed Manual Shifting:** Hit the green zone on the tachometer for a speed surge; redlining causes engine sputter.
  * **3-Lane Street Dodging:** Weave around potholes, handcarts, wandering cows, and vintage taxis.
  * **Chai-CNG Nitro Boost:** Fill the boost meter to unleash blue exhaust flames, camera warp, and screen shake.
* **Meme Voice & Desi Audio System**
  * Built-in Web Audio API synthesizer + custom SFX pack (auto-rickshaw horn, musical truck horn, turbo whoosh, crash thud).
  * Event-triggered meme voice lines (*"Jaldi waha se hato!"*, *"System phaad denge!"*, *"Moye Moye..."*, *"Khatam, tata, bye-bye!"*) with comic on-screen popups.

---

## 🎮 Controls

| Action | Keyboard |
| :--- | :--- |
| **Rev / Accelerate** | `Space` or `↑` (Up Arrow) |
| **Shift Gear Up** | `Shift` or `W` |
| **Switch Lanes** | `A` / `D` or `←` / `→` |
| **Chai-CNG Nitro** | `N` or `E` |
| **Desi Horn** | `H` |

*(Mobile-friendly on-screen touch controls are also supported.)*

---

## 🛠️ Tech Stack

* **Frontend:** React, TypeScript, Vite, Tailwind CSS
* **3D Engine:** Three.js (`@react-three/fiber`, `@react-three/drei`)
* **State Management:** Zustand
* **Audio:** Web Audio API + SpeechSynthesis / Custom MP3 & WAV Audio Manager
* **Deployment:** Vercel

---

## 💻 Run Locally

```bash
# 1. Clone the repository
git clone [https://github.com/spidy07/city-drag-race.git](https://github.com/spidy07/city-drag-race.git)
cd city-drag-race

# 2. Install dependencies
npm install

# 3. Start the dev server
npm run dev
