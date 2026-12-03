# Build a Professional AI Business Waste Intelligence Platform

Act as a senior full-stack software engineer, UI/UX designer and AI systems architect. Build a complete, production-quality **AI Business Waste Intelligence Directory** designed to help waste collection companies discover businesses, identify waste collection opportunities, analyse potential waste volumes, prioritise sales leads and convert businesses into long-term B2B customers.

The application must feel like a serious commercial SaaS product. It should have a polished, modern interface, professional data visualisations, interactive maps, meaningful analytics and a well-organised user experience.

Do not build a simple landing page or static dashboard. Build the actual application with functional navigation, working interactions, realistic data and properly structured components.

## 1. Technology Stack

### Frontend
- React
- TypeScript
- Vite
- Tailwind CSS
- Lucide React
- React Router
- Zustand
- Axios
- Recharts
- React Hook Form
- Zod
- React Hot Toast

### Backend
- Node.js
- Express.js
- PostgreSQL
- PostGIS for geospatial queries
- JWT authentication
- OpenAI API for AI-powered intelligence

Keep the frontend and backend separate. Use clean API service layers and reusable components.

## 2. Visual Design and User Experience

Create a professional enterprise SaaS interface.

Design direction:
- Clean, modern and sophisticated.
- Light dashboard interface with white and subtle neutral backgrounds.
- Deep forest green as the primary brand colour, supported by muted green accents.
- Dark charcoal typography.
- Subtle borders, refined shadows and carefully controlled spacing.
- Professional typography and consistent iconography.
- Responsive layouts for desktop, tablet and mobile.

The interface should prioritise information clarity and data visibility.

Avoid excessive gradients, oversized cards, unnecessary animations, decorative elements and generic AI-generated dashboard styling.

Use consistent spacing, alignment, chart styling, buttons, tables, filters and navigation throughout the application.

Create a fixed collapsible sidebar with:
1. Dashboard
2. Business Discovery
3. Business Intelligence
4. Lead Management
5. AI Intelligence
6. CRM / Customers
7. Quotations
8. Reports & Analytics
9. Settings

Include a professional top navigation bar with global search, notifications, profile menu and page-specific actions.

## 3. Dashboard

Build a comprehensive business intelligence dashboard.

Display KPI cards for:
- Total discovered businesses.
- Total potential leads.
- High-priority leads.
- Businesses contacted.
- Converted customers.
- Estimated waste collection potential.

Each KPI should show its value, comparison with the previous period and percentage change where historical data exists.

### Dashboard visualisations

Include the following professional interactive charts:

**A. Business Discovery Trend**
- Line chart showing businesses discovered over time.
- Date filters for 7 days, 30 days, 90 days and custom ranges.

**B. Lead Pipeline**
- Funnel chart showing discovered, qualified, contacted, negotiating and converted leads.

**C. Waste Composition**
- Donut chart showing estimated waste distribution:
  - Organic waste
  - Plastic
  - Paper and cardboard
  - Glass
  - Metal
  - General waste

**D. Waste Collection Forecast**
- Area or line chart showing predicted waste volumes over the next 7, 14 or 30 days.

**E. Lead Conversion Performance**
- Bar chart comparing leads generated, contacted and converted.

**F. Business Category Distribution**
- Horizontal bar chart showing the number of businesses by category.

**G. Collection Opportunity Overview**
- Chart showing potential collection opportunities by location or business category.

Also include:
- Recent business discoveries.
- Recent lead activities.
- High-value opportunities.
- AI-generated recommendations.
- Upcoming follow-ups.

Charts must use consistent formatting, readable axes, tooltips, legends and meaningful labels. They must update when relevant filters or data change.

## 4. Business Discovery

This is the central feature of the platform.

Build a three-panel discovery interface:

**Left panel: Search and filters**
- Location search.
- Search radius selection.
- Business category selection.
- Business size.
- Estimated waste category.
- Lead opportunity score.
- Distance filters.

**Centre panel: Interactive map**
- Use Leaflet or Google Maps.
- Display discovered businesses using location markers.
- Use different marker colours to indicate lead priority.
- Support zooming, panning and map interaction.
- Show business information when a marker is selected.
- Include map controls and a search-area boundary.

**Right panel: Business results**
- List discovered businesses.
- Show business name, category, location and opportunity score.
- Display estimated waste potential.
- Include quick actions to view details or save leads.

Provide a prominent Scan Area button.

The discovery workflow must allow users to:
1. Select a location.
2. Set a search radius.
3. Choose business categories.
4. Scan the selected area.
5. View discovered businesses.
6. Select individual businesses on the map.
7. Open detailed intelligence profiles.
8. Save businesses as leads.

Support searching, sorting, filtering and pagination.

## 5. Business Intelligence Profiles

Every discovered business should have a detailed intelligence profile.

Include:
- Business name.
- Business category.
- Business address.
- Geographic coordinates.
- Distance from collection centre.
- Public contact information where available.
- Business size estimate.
- Estimated waste categories.
- Estimated waste quantity range.
- AI opportunity score.
- Recommended collection frequency.
- Suggested collection approach.
- Lead status.
- Notes and interaction history.

Provide two primary actions:

- Contact Business.
- Save as Lead.

Clearly distinguish verified business information from AI-generated estimates.

Never present estimated waste volumes or predictions as verified measurements.

## 6. Lead Management

Build a complete CRM-style lead management interface.

Include two viewing modes:

**Kanban Pipeline**
- New
- Qualified
- Contacted
- Negotiation
- Converted
- Lost

**Table View**
- Business name.
- Category.
- Contact information.
- Opportunity score.
- Estimated waste volume.
- Lead status.
- Assigned collector.
- Last contact.
- Next follow-up.

Users should be able to:
- Create leads.
- Edit lead information.
- Move leads between pipeline stages.
- Assign leads to team members.
- Add notes.
- Schedule follow-ups.
- Record interactions.
- Filter by priority and status.
- Search and export leads.

Include a detailed lead profile with complete activity history.

## 7. AI Intelligence

Build a dedicated AI intelligence centre.

This section should provide:

**A. AI Lead Scoring**

Score businesses from 0–100 using:
- Business type score: 25%.
- Business size score: 15%.
- Waste compatibility score: 30%.
- Distance score: 15%.
- Collection potential score: 15%.

Display the score visually and explain the factors behind it.

**B. Waste Type Prediction**

Analyse business categories and available information to estimate:
- Likely waste materials.
- Estimated waste quantities.
- Potential recyclable materials.
- Recommended collection frequency.

**C. Lead Recommendations**

Identify the most promising businesses based on:
- Waste generation potential.
- Geographic proximity.
- Collection compatibility.
- Estimated commercial opportunity.

**D. AI Business Insights**

Generate concise, actionable insights explaining:
- Why a business is a good opportunity.
- Which waste categories are most relevant.
- Suggested collection arrangements.
- Potential business value.
- Recommended next action.

**E. AI Assistant**

Provide a conversational assistant that can answer questions about discovered businesses, leads, waste forecasts and collection opportunities using the application's available data.

Do not fabricate intelligence. Clearly identify assumptions, missing information and estimates.

## 8. Waste Analytics and Forecasting

Create a dedicated analytics section for waste intelligence.

Include:
- Total estimated waste volume.
- Waste distribution by category.
- Waste generation by business category.
- Waste generation by location.
- Daily, weekly and monthly trends.
- Forecasted collection volumes.
- Recyclable material potential.
- Collection frequency analysis.

Provide interactive charts:
- Time-series line charts.
- Stacked bar charts.
- Donut charts.
- Comparative bar charts.
- Forecast area charts.

Include date filters, category filters and location filters.

Provide a What-If Analysis feature where users can adjust collection frequency, target waste reduction and forecast periods to compare projected outcomes.

Clearly distinguish historical recorded data from model-generated forecasts.

## 9. CRM and Customers

Build a customer management section for converted businesses.

Include:
- Customer directory.
- Customer profiles.
- Contact information.
- Collection agreements.
- Collection history.
- Waste records.
- Customer notes.
- Interaction history.
- Customer status.

Show customer performance analytics and retention indicators.

## 10. Quotations

Create a quotation management module.

Users should be able to:
- Generate quotations for businesses.
- Add waste collection services.
- Specify collection frequency.
- Add estimated quantities.
- Set service pricing.
- Calculate totals.
- Apply discounts.
- Save quotations.
- Track quotation status.

Support quotation statuses:
- Draft
- Sent
- Accepted
- Rejected
- Expired

Provide professional quotation previews and PDF export.

## 11. Reports and Analytics

Build a dedicated reporting centre.

Provide reports for:
- Business discovery performance.
- Lead generation.
- Lead conversion.
- Customer acquisition.
- Waste composition.
- Waste volume forecasting.
- Geographic opportunity distribution.
- Collection performance.

Each report should contain relevant KPIs, charts and data tables.

Allow users to select reporting periods and export reports in PDF and CSV formats.

Use clear report titles, reporting dates and professional layouts.

## 12. Backend and Data Architecture

Organise the backend into separate modules for:

- Authentication.
- Users.
- Businesses.
- Business discovery.
- Geospatial queries.
- Lead management.
- AI intelligence.
- Waste predictions.
- CRM.
- Quotations.
- Analytics.
- Reports.

Use PostgreSQL with PostGIS for location-based discovery.

Create proper database relationships, validation, error handling and API response structures.

Keep external integrations on the backend. The React application must communicate with the backend through Axios services.

Use environment variables for API keys and configuration. Never expose private API credentials in frontend code.

## 13. Data and Functionality Requirements

The application must be interactive and usable.

Implement:
- Working navigation.
- Functional filters.
- Search and sorting.
- Interactive charts.
- Working map markers.
- Business detail views.
- Lead creation and editing.
- Kanban interactions.
- Customer management.
- Quotation generation.
- Reporting and export.
- Loading states.
- Empty states.
- Error handling.
- Toast notifications.

If external APIs or backend services are not configured, use a clearly separated realistic demonstration dataset.

Do not make buttons that appear functional but do nothing.

Do not hardcode dashboard metrics independently of the underlying data. Derive KPIs and charts from shared application data.

Do not pretend that external business discovery, AI predictions or database operations are live when they are running on demonstration data.

## 14. Final Quality Requirements

The finished product must look and behave like a professional commercial waste intelligence and business management platform.

Prioritise:
1. Dashboard quality and data visualisation.
2. Business discovery and interactive maps.
3. Business intelligence profiles.
4. Lead management.
5. AI scoring and waste intelligence.
6. CRM and quotations.
7. Reporting and analytics.

Ensure all pages share a consistent design system.

Use realistic sample businesses and waste data to demonstrate the entire application.

Build reusable components, maintainable TypeScript code and a scalable feature-based project structure.

**Final instruction:** Do not stop after creating the dashboard. Implement the complete application, ensure all navigation destinations have real pages, and make every major feature demonstrable with working interactions and meaningful data visualisations. Deliver a polished, coherent product rather than a collection of disconnected screens.