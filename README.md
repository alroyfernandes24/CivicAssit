# CivicAssist
### Government Services Made Simple

**CivicAssist** is a web-based platform designed to make Indian government services easier to understand and access.

Finding information about government services can sometimes be confusing. Details about eligibility, required documents, application procedures and fees are often scattered across multiple government websites.

CivicAssist aims to simplify this experience by bringing important information together in one organised platform, helping citizens understand different government services without having to search through multiple sources.

🌐 **Live Website:** [Visit CivicAssist](https://civic-assit.vercel.app/)

---

## ✨ Features

- **Explore Government Services:** Browse information about popular Indian government services and schemes.
- **Search Services:** Quickly find services such as PAN Card, Aadhaar, Passport, Voter ID and more.
- **Detailed Service Information:** Understand eligibility criteria, required documents, application steps and other important details.
- **Document Checklist:** Keep track of the documents required for different applications.
- **Bookmarks:** Save useful government services for quick access.
- **Application Guides:** Follow organised steps to understand different application procedures.
- **Official Government Portals:** Access relevant official websites to complete applications.
- **Image Upload Support:** Select images and documents directly through your device's file picker wherever required.
- **Responsive Design:** Access the platform across desktops, laptops, tablets and mobile devices.

---

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| HTML5 | Website structure |
| CSS3 | Styling and responsive design |
| TypeScript | Frontend functionality |
| Vite | Frontend development and build tool |
| Node.js | Backend runtime |
| Express.js | Backend API |
| JSON | Government service data storage |
| localStorage | Bookmarks and checklist progress |
| Git & GitHub | Version control and source code hosting |
| Vercel | Frontend hosting |
| Render | Backend hosting |

---

## 🏗️ Project Architecture

CivicAssist follows a frontend-backend architecture.

### Frontend
- Built using HTML, CSS and TypeScript.
- Handles the user interface, navigation and interactions.
- Communicates with the backend through API requests.
- Uses browser localStorage to maintain bookmarks and document checklist progress.

### Backend
- Built using Node.js, Express.js and TypeScript.
- Manages government service information stored in JSON files.
- Provides REST API endpoints.
- Processes requests and sends the required information to the frontend.

### How It Works

1. A user visits the CivicAssist website.
2. The frontend sends an API request to the backend.
3. The backend retrieves the relevant information from JSON files.
4. The backend sends the response to the frontend.
5. The frontend displays the requested information to the user.

---

## 📁 Project Structure

```text
CivicAssist/
│
├── frontend/
│   ├── index.html
│   ├── package.json
│   ├── tsconfig.json
│   ├── vite.config.ts
│   ├── css/
│   │   ├── style.css
│   │   └── responsive.css
│   └── src/
│       ├── main.ts
│       ├── api.ts
│       ├── navigation.ts
│       ├── services.ts
│       ├── bookmarks.ts
│       ├── checklist.ts
│       └── imageUpload.ts
│
├── backend/
│   ├── package.json
│   ├── tsconfig.json
│   └── src/
│       ├── server.ts
│       ├── routes/
│       ├── controllers/
│       ├── services/
│       ├── data/
│       └── types/
│
├── README.md
└── .gitignore
```

---

## 🌍 Live Deployment

CivicAssist is deployed using the following platforms:

| Platform | Usage |
|---|---|
| Vercel | Frontend hosting |
| Render | Backend API hosting |
| GitHub | Source code repository |

The frontend and backend are deployed separately and communicate through REST API requests.

Users can access CivicAssist directly through the live website without installing any software or configuring a development environment.

**🚀 [Explore CivicAssist](https://civic-assit.vercel.app/)**

---

## 🎯 Project Objective

The main objective of CivicAssist is to make government service information more accessible, understandable and organised for citizens.

Instead of navigating through multiple websites just to understand an application process, users can explore important information in one place, prepare their required documents and access the relevant official government portals when they are ready to apply.

The project focuses on simplifying access to information rather than replacing official government platforms.

---

## 🔮 Future Improvements

Some improvements planned for future versions include:

- Adding more government services and schemes.
- Introducing multilingual support for Indian languages.
- Improving information verification and update tracking.
- Expanding application guides and document assistance.
- Adding more accessibility features.
- Improving the overall user experience.

---

## ⚠️ Disclaimer

CivicAssist is an independent informational platform and is not affiliated with, endorsed by or operated by the Government of India or any government department.

The information provided is intended for general guidance only. Eligibility criteria, required documents, fees and processing times may change. Users should always verify the latest information through the relevant official government portals before applying.

CivicAssist does not directly process government applications or issue government documents.

---

### Built with the goal of making government services simpler and more accessible for everyone.
