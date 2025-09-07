# IncidentFlow - Incident Reporting System Prototype

A modern, UI-first incident reporting and management system built with Next.js, TypeScript, and Tailwind CSS. This prototype demonstrates the complete user experience for incident reporting, analysis, and management using static dummy data.

## 🚀 Features

- **Modern Dashboard**: Clean, responsive dashboard with incident filtering and search
- **Detailed Incident Views**: Comprehensive incident details with chronology timeline
- **Root Cause Analysis**: Interactive 5-Why analysis with visual flow
- **Action Management**: Corrective and preventive action tracking with progress indicators
- **Report Generation**: Professional report preview with download functionality
- **Role-Based UI**: Toggle between Reporter and Reviewer perspectives
- **Smooth Animations**: Framer Motion powered transitions and micro-interactions
- **Responsive Design**: Mobile-first design that works on all devices

## 🛠️ Tech Stack

- **Framework**: Next.js 15 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Animations**: Framer Motion
- **Icons**: Lucide React
- **State Management**: React Context

## 📦 Installation

1. Clone the repository:
\`\`\`bash
git clone <repository-url>
cd incident-reporting-prototype
\`\`\`

2. Install dependencies:
\`\`\`bash
npm install
\`\`\`

3. Start the development server:
\`\`\`bash
npm run dev
\`\`\`

4. Open your browser and navigate to `http://localhost:3000`

## 🏗️ Project Structure

\`\`\`
├── app/                    # Next.js App Router pages
│   ├── dashboard/         # Dashboard page
│   ├── incidents/[id]/    # Dynamic incident detail pages
│   ├── layout.tsx         # Root layout
│   ├── page.tsx          # Home page (redirects to dashboard)
│   └── globals.css       # Global styles
├── components/            # Reusable React components
│   ├── ActionsTable.tsx   # Action management component
│   ├── Chronology.tsx     # Timeline component
│   ├── ExecutiveSummary.tsx
│   ├── FilterBar.tsx      # Dashboard filters
│   ├── Header.tsx         # Navigation header
│   ├── IncidentHeader.tsx # Incident detail header
│   ├── IncidentTable.tsx  # Dashboard table
│   ├── Observations.tsx   # Observations tab
│   ├── ReportPreview.tsx  # Report generation
│   ├── RootCause.tsx      # 5-Why analysis
│   └── TabNavigation.tsx  # Tab component
├── contexts/              # React Context providers
│   └── IncidentContext.tsx
├── data/                  # Static dummy data
│   └── incidents.ts
├── types/                 # TypeScript type definitions
│   └── incident.ts
└── README.md
\`\`\`

## 🎨 Design System

The application uses a custom design system built on Tailwind CSS with:

- **Primary Colors**: Emerald and Teal gradients
- **Typography**: Inter font family
- **Spacing**: Consistent 8px grid system
- **Shadows**: Subtle elevation system
- **Animations**: Smooth transitions and micro-interactions

## 📊 Dummy Data

The prototype includes 3 comprehensive incident examples:

1. **Critical Database Outage** - Complete system failure scenario
2. **Network Latency Issues** - Performance degradation incident
3. **Security Breach Attempt** - Cybersecurity incident

Each incident includes:
- Complete chronology timeline
- Executive summary with impact metrics
- Detailed observations with evidence
- 5-Why root cause analysis
- Corrective and preventive actions
- Full report preview

## 🔧 Customization

### Adding New Incidents

Edit `data/incidents.ts` to add new incident data following the `Incident` interface defined in `types/incident.ts`.

### Styling

The design system can be customized in:
- `tailwind.config.js` - Colors, spacing, animations
- `app/globals.css` - Global styles and CSS variables

### Components

All components are modular and can be easily customized or extended. Key components:

- **IncidentTable**: Main dashboard table with filtering
- **Chronology**: Timeline visualization
- **RootCause**: 5-Why analysis with arrows
- **ActionsTable**: Action management with progress tracking
- **ReportPreview**: Professional report layout

## 🎯 User Roles

The header includes a role toggle between:

- **Reporter**: Focus on incident documentation and initial analysis
- **Reviewer**: Emphasis on analysis validation and action approval

## 📱 Responsive Design

The application is fully responsive with breakpoints:

- **Mobile**: < 768px - Stacked layouts, simplified navigation
- **Tablet**: 768px - 1024px - Adaptive grid layouts
- **Desktop**: > 1024px - Full multi-column layouts

## 🚀 Deployment

To build for production:

\`\`\`bash
npm run build
npm start
\`\`\`

The application can be deployed to any platform that supports Next.js, including:
- Vercel (recommended)
- Netlify
- AWS Amplify
- Docker containers

## 🔮 Future Enhancements

This prototype provides the foundation for:

- Real-time collaboration features
- Integration with ticketing systems
- Advanced analytics and reporting
- Mobile app development
- API integration for live data
- User authentication and authorization
- Notification systems
- Document management integration

## 📄 License

This project is for demonstration purposes. Please ensure compliance with your organization's policies before using in production.

---

Built with ❤️ using Next.js, TypeScript, and Tailwind CSS
