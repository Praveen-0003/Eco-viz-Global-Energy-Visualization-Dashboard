import { jsPDF } from "jspdf";

const doc = new jsPDF();

// Header
doc.setFont("helvetica", "bold");
doc.setFontSize(22);
doc.setTextColor(16, 185, 129); // Green
doc.text("EcoViz Setup Guide", 20, 25);

// Subtitle
doc.setFont("helvetica", "normal");
doc.setFontSize(12);
doc.setTextColor(100, 100, 100);
doc.text("A step-by-step guide to running the EcoViz Dashboard locally.", 20, 33);

// Line separator
doc.setDrawColor(200, 200, 200);
doc.setLineWidth(0.5);
doc.line(20, 38, 190, 38);

// Content
let y = 50;

doc.setFont("helvetica", "bold");
doc.setFontSize(14);
doc.setTextColor(40, 40, 40);
doc.text("1. Prerequisites", 20, y);
y += 8;

doc.setFont("helvetica", "normal");
doc.setFontSize(12);
doc.setTextColor(60, 60, 60);
const preReqText = [
  "Before running the project, you must install Node.js.",
  "- Download Node.js from https://nodejs.org/ (version 18 or higher recommended).",
  "- Install it and ensure 'npm' is available in your command prompt."
];
doc.text(preReqText, 25, y);
y += 25;

doc.setFont("helvetica", "bold");
doc.setFontSize(14);
doc.setTextColor(40, 40, 40);
doc.text("2. Install Dependencies", 20, y);
y += 8;

doc.setFont("helvetica", "normal");
doc.setFontSize(12);
const installText = [
  "Open a terminal (Command Prompt, PowerShell, or VS Code Terminal), navigate",
  "into the 'ecoviz' project folder, and run:",
  "",
  "    npm install",
  "",
  "This will download and install all necessary packages (React, Vite, Tailwind, etc.)."
];
doc.text(installText, 25, y);
y += 40;

doc.setFont("helvetica", "bold");
doc.setFontSize(14);
doc.setTextColor(40, 40, 40);
doc.text("3. Run the Development Server", 20, y);
y += 8;

doc.setFont("helvetica", "normal");
doc.setFontSize(12);
const runText = [
  "Once the installation is complete, start the local server by running:",
  "",
  "    npm run dev",
  "",
  "The dashboard will automatically become available. Open your web browser",
  "and go to: http://localhost:5173/"
];
doc.text(runText, 25, y);
y += 45;

doc.setFont("helvetica", "bold");
doc.setFontSize(14);
doc.setTextColor(40, 40, 40);
doc.text("4. (Optional) Build for Android", 20, y);
y += 8;

doc.setFont("helvetica", "normal");
doc.setFontSize(12);
const androidText = [
  "This project is pre-configured with Capacitor to build an Android APK.",
  "1. Make sure Android Studio is installed.",
  "2. Build the web app:   npm run build",
  "3. Sync with Android:   npx cap sync android",
  "4. Open the project:    npx cap open android",
  "   (From Android Studio, you can then build the APK)."
];
doc.text(androidText, 25, y);

doc.save("EcoViz_Setup_Guide.pdf");
console.log("PDF generated successfully!");
