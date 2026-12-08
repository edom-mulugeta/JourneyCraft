# JourneyCraft

### Discover the world. Plan your story.

JourneyCraft is a full-stack travel discovery and itinerary planning application that helps users explore destinations, discover nearby attractions, and create personalized day-by-day travel itineraries.

The application brings destination discovery and trip planning together in one place, allowing users to organize their travel experiences with a simple and intuitive interface.

**Live Application:** [https://journeycraft-frontend.onrender.com](https://journeycraft-frontend.onrender.com)

## Features

- **Destination Discovery:** Search for cities and explore nearby attractions, landmarks, museums, parks, and restaurants.
- **Attraction Exploration:** View information about places of interest and discover activities for upcoming trips.
- **Trip Management:** Create, view, update, and delete vacation plans.
- **Day-by-Day Itineraries:** Organize attractions into individual travel days.
- **User Authentication:** Register, log in, and securely manage personal trips.
- **Persistent Storage:** Save travel plans and retrieve them across sessions.
- **Responsive Interface:** Navigate the application through a clean, user-friendly design.

## Tech Stack

| Layer            | Technology                            |
| ---------------- | ------------------------------------- |
| Frontend         | Angular, TypeScript, HTML, CSS        |
| Backend          | Java 17, Spring Boot, Spring Security |
| Database         | PostgreSQL                            |
| External APIs    | Geoapify, Wikimedia Commons           |
| Authentication   | Session-based authentication, BCrypt  |
| Containerization | Docker, Docker Compose                |
| Web Server       | Nginx                                 |
| Cloud Hosting    | Render                                |
| Build Tools      | Maven, npm                            |
| Testing          | JUnit                                 |

## Architecture

JourneyCraft follows a full-stack client-server architecture.

**Frontend — Angular**

Provides the user interface for discovering destinations, managing trips, and building itineraries.

**Backend — Spring Boot**

Exposes REST APIs, handles authentication, processes business logic, and manages communication with external APIs and the database.

**Database — PostgreSQL**

Stores user accounts, trips, and itinerary activities.

**External Services**

Geoapify provides destination and attraction information, while Wikimedia Commons is used for location imagery.

**Deployment**

The Angular frontend and Spring Boot backend run as separate Docker-based services on Render. Nginx serves the frontend and forwards API requests to the backend. PostgreSQL is hosted using Render's managed database service.

## Security

JourneyCraft uses Spring Security for authentication and endpoint protection.

- BCrypt password hashing
- Session-based authentication
- Protected trip and itinerary endpoints
- Environment variables for sensitive configuration
- Server-side access controls

## Containerization and Deployment

JourneyCraft uses multistage Docker builds for both the frontend and backend.

The frontend is built using Node.js and served through Nginx. The backend is built using Maven and runs on Java 17.

Docker Compose is used to run the frontend, backend, and PostgreSQL together in the local development environment.

The cloud deployment uses Render with separate Docker services and a managed PostgreSQL instance.

## Live Demo

[**Launch JourneyCraft**](https://journeycraft-frontend.onrender.com)

Explore destinations, discover attractions, and create personalized travel itineraries.

*Note: The application is hosted on Render's free tier, so the first request after inactivity may take additional time.*

## Future Enhancements

- Interactive itinerary maps
- Trip sharing and collaboration
- Budget planning and expense tracking
- Improved destination recommendations
- Additional itinerary customization options

## Project Background

JourneyCraft was developed as an individual full-stack software engineering capstone project for Western Governors University.

The project demonstrates practical experience in REST API development, frontend engineering, relational database design, application security, containerization, and cloud deployment.

## Author

**Edom Hailemariam**

Software Engineer


