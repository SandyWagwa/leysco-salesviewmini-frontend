# L-SalesView Mini - Sales Automation Dashboard

A comprehensive Vue.js 3 application for sales automation, inventory management, and customer relationship management.

## Project Overview

This is a mini Sales Automation Portal built with Vue.js 3, featuring:
- **Authentication Module** with login and password reset
- **Dashboard Overview** with metrics and data visualizations
- **Inventory Management** with filtering, sorting, and product details
- **Sales Transaction Module** for creating and managing sales orders
- **Customer Map View** showing customer locations
- **Notifications System** with toast notifications and notification center

## Technology Stack

- **Vue.js 3** (Composition API)
- **Vue Router** for navigation
- **Pinia** for state management
- **Vuelidate** for form validation
- **Chart.js** for data visualizations
- **Leaflet** for map integration
- **Vite** as build tool
- **SCSS** for styling

## Prerequisites

Before you begin, ensure you have the following installed:
- **Node.js** (version 16 or higher)
- **npm** (version 7 or higher) or **yarn**

## Installation

1. **Clone or download the repository**

2. **Install dependencies**
   ```bash
   npm install
   ```
   or
   ```bash
   yarn install
   ```

## Running the Application

### Development Mode

To start the development server:

```bash
npm run dev
```

or

```bash
yarn dev
```

The application will be available at `http://localhost:5173` (or the port shown in the terminal).

### Production Build

To create a production build:

```bash
npm run build
```

or

```bash
yarn build
```

The built files will be in the `dist` directory.

### Preview Production Build

To preview the production build locally:

```bash
npm run preview
```

or

```bash
yarn preview
```

## Default Login Credentials

The application includes mock user data. You can use the following credentials to log in:

**Sales Manager:**
- Username: `LEYS-1001`
- Password: `Admin@123`

**Senior Sales Representative:**
- Username: `LEYS-1002`
- Password: `User@123`

## Project Structure

```
l-salesview-mini/
├── public/
│   └── data/              # JSON data files (mock API responses)
│       ├── user_data.json
│       ├── products.json
│       ├── customers.json
│       ├── warehouses.json
│       └── sales_data.json
├── src/
│   ├── assets/
│   │   └── styles/
│   │       └── main.scss   # Global styles
│   ├── components/
│   │   ├── charts/         # Chart components
│   │   ├── layout/         # Layout components
│   │   └── notifications/  # Notification components
│   ├── layouts/            # Layout wrappers
│   ├── router/             # Vue Router configuration
│   ├── stores/             # Pinia stores
│   ├── utils/              # Utility functions
│   │   ├── api.js          # API simulation
│   │   └── leysSalesFormatter.js  # Currency formatter
│   ├── views/              # Page components
│   │   ├── auth/           # Authentication views
│   │   ├── dashboard/      # Dashboard view
│   │   ├── inventory/      # Inventory views
│   │   ├── sales/          # Sales views
│   │   └── customers/      # Customer views
│   ├── App.vue
│   └── main.js
├── index.html
├── package.json
├── vite.config.js
└── README.md
```

## Key Features

### 1. Authentication Module
- Login with form validation
- Password requirements: 8+ characters, uppercase, number, special character
- "Remember me" functionality
- Password reset request form
- Route guards for protected routes

### 2. Dashboard
- Key metrics cards (Sales, Orders, Customers, Inventory)
- Sales performance chart (daily/weekly toggle)
- Inventory status by category (doughnut chart)
- Top 5 selling products (horizontal bar chart)
- Time period selection
- Theme toggle (light/dark)

### 3. Inventory Management
- Filterable and sortable product table
- Quick search functionality
- Pagination
- Product detail view with tabs:
  - Overview
  - Stock Information (multi-warehouse)
  - Specifications
  - Related Products

### 4. Sales Transaction
- Multi-step order creation:
  1. Customer selection with search
  2. Product selection with real-time stock check
  3. Order review and submission
- Real-time inventory validation
- Order summary with calculations
- Discount and tax support

### 5. Customer Map View
- Interactive map with customer markers
- Customer list sidebar
- Customer detail popup
- Location-based visualization

### 6. Notifications System
- Toast notifications (auto-dismiss)
- Notification center with unread count
- Multiple notification types (success, error, warning, info)
- Mark as read functionality

## Custom Components

All custom components follow the "L-" prefix naming convention:
- `LLogin` - Login component
- `LDashboard` - Dashboard view
- `LInventoryList` - Inventory listing
- `LProductDetail` - Product details
- `LSalesOrder` - Sales order creation
- `LCustomerMap` - Customer map view
- And more...

## Utility Functions

### leysSalesFormatter

Custom currency formatter function that formats values according to Leysco format:

```javascript
import { leysSalesFormatter } from '@/utils/leysSalesFormatter'

// Regular format: 10,000.00 KES
// Leysco format: KES 10,000.00 /=
leysSalesFormatter(10000) // Returns: "KES 10,000.00 /="
```

## Component Comment Format

All component files include a header comment in this format:

```javascript
/*** @component: [Component Name]
* @created-date: [DD-MM-YYYY]
* @leysco-version: 1.0.0
* @description: [Brief description]
*/
```

## State Management

The application uses Pinia for state management with the following stores:

- **auth** - Authentication state and user information
- **inventory** - Products and warehouses data
- **sales** - Sales orders and customers
- **notifications** - Notification management

## Styling

- Global styles in `src/assets/styles/main.scss`
- Component-scoped styles
- Dark/light theme support
- Responsive design
- CSS custom properties for theming

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Architecture Decisions

### 1. State Management with Pinia

**Decision**: Used Pinia instead of Vuex for state management.

**Rationale**:
- Pinia is the official state management solution for Vue 3
- Better TypeScript support (if migrating in future)
- Simpler API and less boilerplate code
- Better DevTools integration
- Modular store structure allows for better code organization

**Implementation**:
- Separate stores for different domains: `auth`, `inventory`, `sales`, `notifications`
- Each store manages its own state, getters, and actions
- Stores are composable and can be easily extended

### 2. Component Architecture

**Decision**: Component-based architecture with reusable components following "L-" prefix convention.

**Rationale**:
- Promotes code reusability and maintainability
- Clear component hierarchy: Layout → Views → Components
- Consistent naming convention makes components easily identifiable
- Separation of concerns: Layout components, feature components, and utility components

**Structure**:
```
components/
  ├── layout/        # Reusable layout components (Navigation, Sidebar, Breadcrumbs)
  ├── charts/        # Data visualization components
  └── notifications/ # Notification system components
```

### 3. Routing Strategy

**Decision**: Nested routes with route guards and meta fields.

**Rationale**:
- Centralized route configuration in `router/index.js`
- Route guards protect authenticated routes
- Meta fields allow for flexible route configuration
- Lazy loading of route components improves initial load time

**Implementation**:
- Main layout route wraps all authenticated routes
- Auth routes are separate and unprotected
- Route guards check authentication state before navigation

### 4. Form Validation Approach

**Decision**: Used Vuelidate v2 with Composition API.

**Rationale**:
- Declarative validation rules
- Reactive validation state
- Easy integration with Vue 3 Composition API
- Supports custom validators for complex requirements (password validation)
- Real-time validation feedback

**Implementation**:
- Validation rules defined as reactive objects
- Custom validators for password requirements (uppercase, number, special character)
- Form-level and field-level validation

### 5. Data Fetching Strategy

**Decision**: Simulated API calls with JSON files and async/await pattern.

**Rationale**:
- Mimics real API structure for easy backend integration
- Centralized API service (`utils/api.js`) makes migration straightforward
- Async/await provides clean error handling
- Simulated delays provide realistic loading states

**Implementation**:
- All API calls go through `utils/api.js`
- JSON files in `public/data/` simulate backend responses
- Stores handle data loading and caching
- Loading states managed at store level

### 6. Styling Approach

**Decision**: SCSS with component-scoped styles and CSS custom properties.

**Rationale**:
- Component-scoped styles prevent style conflicts
- CSS custom properties enable easy theme switching
- SCSS provides nesting and variables for maintainability
- Global styles in `main.scss` for shared utilities
- Dark theme support through CSS variable overrides

**Implementation**:
- Scoped styles in each component
- CSS custom properties for colors and spacing
- Theme toggle updates root CSS variables
- Responsive design with CSS Grid and Flexbox

### 7. Chart Library Selection

**Decision**: Chart.js with direct Canvas API usage.

**Rationale**:
- Lightweight and performant
- Extensive chart type support
- Good documentation and community support
- Easy to customize and style
- No wrapper library needed (direct integration)

**Implementation**:
- Chart components create Chart.js instances
- Reactive updates when props change
- Responsive configuration for different screen sizes

### 8. Map Library Selection

**Decision**: Leaflet.js for map visualization.

**Rationale**:
- Open-source and free
- No API key required (uses OpenStreetMap)
- Lightweight and performant
- Easy marker and popup integration
- Good mobile support

**Implementation**:
- Map initialized in component lifecycle
- Markers created from customer location data
- Popups show customer information
- Map cleanup on component unmount

### 9. Notification System Design

**Decision**: Centralized notification store with toast and center components.

**Rationale**:
- Single source of truth for notifications
- Reusable notification components
- Easy to trigger notifications from anywhere in the app
- Supports different notification types
- Auto-dismiss and manual dismiss options

**Implementation**:
- Pinia store manages notification state
- Toast component for transient notifications
- Notification center for persistent notifications
- Notification actions dispatched from stores

### 10. Component Communication Pattern

**Decision**: Props down, events up, with Pinia for shared state.

**Rationale**:
- Follows Vue.js best practices
- Clear data flow
- Easy to debug and maintain
- Stores handle cross-component communication
- Events for parent-child communication

**Implementation**:
- Props for passing data to child components
- Emit events for child-to-parent communication
- Pinia stores for shared application state
- Provide/inject avoided in favor of stores

## Assumptions Made

### 1. No Backend Integration Required

**Assumption**: All data operations are simulated using JSON files.

**Impact**:
- Data is loaded from `public/data/` directory
- No actual API endpoints exist
- Authentication is simulated by checking against `user_data.json`
- No real-time data synchronization

**Future Migration**:
- Replace `utils/api.js` functions with actual API calls
- Update store actions to handle API responses
- Add error handling for network failures
- Implement retry logic and request cancellation

### 2. Authentication Simulation

**Assumption**: Login process checks credentials against local JSON data.

**Impact**:
- Passwords are stored in plain text in JSON (for demo purposes only)
- No token refresh mechanism
- Session management uses localStorage/sessionStorage
- No actual security measures implemented

**Production Considerations**:
- Never store passwords in plain text
- Implement JWT or session-based authentication
- Add token refresh mechanism
- Use secure HTTP-only cookies for tokens

### 3. Data Persistence

**Assumption**: User preferences and auth state persist in browser storage.

**Impact**:
- Data persists across browser sessions
- No server-side session management
- Data is lost if browser storage is cleared
- No multi-device synchronization

**Production Considerations**:
- Implement server-side session management
- Use secure, HTTP-only cookies
- Add session timeout and refresh logic
- Implement multi-device session handling

### 4. Map Integration

**Assumption**: Uses OpenStreetMap tiles (no API key required).

**Impact**:
- Free to use but may have usage limitations
- No advanced map features (geocoding, routing)
- Relies on third-party tile service

**Production Considerations**:
- Consider Google Maps or Mapbox for production
- Implement geocoding for address search
- Add route planning if needed
- Handle map tile loading errors

### 5. Chart Data Generation

**Assumption**: Some chart data is generated dynamically for demonstration.

**Impact**:
- Sales performance chart uses generated data
- Data doesn't reflect actual business metrics
- Charts update based on time period selection

**Production Considerations**:
- Connect charts to real data sources
- Implement data aggregation on backend
- Add caching for performance
- Handle empty data states

### 6. Form Validation

**Assumption**: Client-side validation only.

**Impact**:
- No server-side validation
- Validation rules may differ from backend
- No validation of business rules

**Production Considerations**:
- Always validate on server side
- Keep client and server validation in sync
- Add async validation for uniqueness checks
- Implement proper error handling

### 7. Error Handling

**Assumption**: Basic error handling with user-friendly messages.

**Impact**:
- Errors are displayed via notifications
- No error logging or tracking
- No retry mechanisms for failed operations

**Production Considerations**:
- Implement error logging service (e.g., Sentry)
- Add retry logic for network failures
- Create error boundary components
- Track errors for monitoring

### 8. Performance Optimization

**Assumption**: Basic optimization sufficient for demo purposes.

**Impact**:
- No code splitting beyond route-level
- No image optimization
- No lazy loading of components
- No virtual scrolling for large lists

**Production Considerations**:
- Implement route-based code splitting
- Add image lazy loading and optimization
- Use virtual scrolling for large data tables
- Implement service workers for offline support
- Add caching strategies

### 9. Browser Compatibility

**Assumption**: Modern browsers only (Chrome, Firefox, Safari, Edge latest versions).

**Impact**:
- May not work in older browsers
- Uses modern JavaScript features
- CSS Grid and Flexbox required

**Production Considerations**:
- Add polyfills for older browsers if needed
- Test across different browser versions
- Consider progressive enhancement

### 10. Responsive Design

**Assumption**: Responsive design implemented but not extensively tested on all devices.

**Impact**:
- Works on desktop and tablet sizes
- Mobile experience may need refinement
- Touch interactions not fully optimized

**Production Considerations**:
- Test on various device sizes
- Optimize touch interactions
- Consider mobile-first approach
- Add mobile-specific features

## Known Limitations

1. **No Backend Integration**: All operations are simulated
2. **No Real-time Updates**: Data doesn't update automatically
3. **No Email Functionality**: Password reset doesn't send actual emails
4. **Limited Error Handling**: Basic error messages only
5. **No Data Persistence**: Changes don't persist to a database
6. **No User Permissions**: Permission checks are simulated
7. **No Audit Logging**: No tracking of user actions
8. **No Export Functionality**: Cannot export reports or data
9. **No Print Support**: No print-optimized views
10. **No Offline Support**: Requires internet connection for map tiles

## Troubleshooting

### Port Already in Use

If port 5173 is already in use, Vite will automatically try the next available port. Check the terminal output for the actual port.

### Dependencies Installation Issues

If you encounter issues installing dependencies:

1. Delete `node_modules` folder
2. Delete `package-lock.json` or `yarn.lock`
3. Run `npm install` or `yarn install` again

### Map Not Displaying

Ensure Leaflet CSS is loaded. The application includes it in `index.html`. If issues persist, check browser console for errors.

## Future Enhancements

Potential improvements for production:
- Backend API integration
- Real-time data updates
- Unit and integration tests
- TypeScript migration
- Advanced filtering and search
- Export functionality
- Print capabilities
- Mobile app version




