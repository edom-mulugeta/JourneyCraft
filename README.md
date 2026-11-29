**DO NOT DISTRIBUTE OR PUBLICLY POST SOLUTIONS TO THESE LABS. MAKE ALL FORKS OF THIS REPOSITORY WITH SOLUTION CODE PRIVATE. PLEASE REFER TO THE STUDENT CODE OF CONDUCT AND ETHICAL EXPECTATIONS FOR COLLEGE OF INFORMATION TECHNOLOGY STUDENTS FOR SPECIFICS.**

# JourneyCraft — Vacation Discovery and Itinerary Planner

**Western Governors University (WGU)**  
**D424 — Software Engineering Capstone**

## 1. Project Overview

JourneyCraft is a full-stack web application developed to help travelers discover destinations, explore nearby attractions, and organize vacation itineraries.

Planning a vacation often involves using several websites to research attractions, manage travel dates, and organize activities. JourneyCraft addresses this problem by combining destination discovery and vacation planning in one application.

Users can create an account, search for destinations, discover attractions, create vacations, add activities to specific days, and manage their saved itineraries.

## 2. Application Features

JourneyCraft provides the following functionality:

- **User registration:** Create an account with validated registration information.
- **Login and logout:** Access personal travel plans using session-based authentication.
- **Destination search:** Search for travel destinations and nearby attractions through Geoapify.
- **Attraction details:** View attraction information and available Wikimedia Commons photographs.
- **Vacation management:** Create, view, update, and delete saved vacations.
- **Itinerary management:** Add, view, update, and remove activities for a vacation.
- **Activity categories:** Organize activities as sightseeing, dining, or other.
- **Date validation:** Prevent invalid vacation dates and activities outside a vacation's date range.
- **Personal data protection:** Prevent users from modifying vacations belonging to other accounts.
- **Printable itinerary:** Generate a printable view of a vacation itinerary.
- **Responsive user interface:** Provide a visually consistent interface for managing travel plans.

## 3. Technology Stack

| Component | Technology |
|---|---|
| Frontend | Angular, TypeScript, HTML, CSS |
| Backend | Java, Spring Boot |
| Database | PostgreSQL |
| Database access | Spring Data JPA / Hibernate |
| Security | Spring Security |
| Unit testing | JUnit 5 and Mockito |
| Location discovery | Geoapify API |
| Attraction photographs | Wikimedia Commons API |
| Backend build tool | Maven |
| Frontend build tool | npm |
| Development environment | IntelliJ IDEA |
| Version control | Git and WGU GitLab |

## 4. Application Architecture

JourneyCraft follows a layered full-stack architecture.

### Frontend

The Angular frontend is responsible for the application's graphical interface, including destination searches, account forms, vacation management, activity editing, attraction details, and printable itineraries.

It communicates with the backend using HTTP requests to the `/api` endpoints.

### Backend

The Spring Boot backend contains the application's REST API and business logic.

The backend is organized into:

- **Controllers:** Receive HTTP requests and return responses.
- **Services:** Handle application business logic and validation.
- **Repositories:** Provide database access through Spring Data JPA.
- **Entities:** Represent persistent application data.
- **DTOs:** Define request and response data.
- **Security configuration:** Configure authentication and endpoint access.
- **Exception handling:** Manage application errors.
- **Model classes:** Support activity-specific descriptions using object-oriented programming.

### Database

PostgreSQL stores application data, including registered users, saved vacations, and itinerary activities.

The main entity relationships are:

- One user can own multiple trips.
- Each trip belongs to a user.
- One trip can contain multiple itinerary activities.
- Each itinerary activity belongs to a trip.

### External APIs

**Geoapify** supplies destination and nearby-place information.

**Wikimedia Commons** supplies attraction photographs when matching images are available.

Photo availability depends on the external service and the existence of suitable photographs.

## 5. Project Directory Structure

```text
d424-software-engineering-capstone/
│
├── backend/
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/com/journeycraft/backend/
│   │   │   │   ├── config/
│   │   │   │   ├── controller/
│   │   │   │   ├── dto/
│   │   │   │   ├── entity/
│   │   │   │   ├── exception/
│   │   │   │   ├── model/
│   │   │   │   ├── repository/
│   │   │   │   └── service/
│   │   │   └── resources/
│   │   │       └── application.properties
│   │   └── test/java/com/journeycraft/backend/
│   ├── pom.xml
│   └── mvnw
│
├── frontend/
│   ├── src/
│   │   └── app/
│   ├── public/
│   ├── angular.json
│   ├── package.json
│   └── proxy.conf.json
│
├── docs/
│   ├── JourneyCraft_Final_UML.drawio
│   ├── JourneyCraft_Final_UML.png
│   └── Other design documents
│
└── README.md
```

## 6. Software Requirements

To run JourneyCraft locally, the following software is required:

- Java compatible with the project's Maven configuration
- Node.js and npm compatible with the Angular project
- PostgreSQL database server
- Git
- IntelliJ IDEA or another Java-compatible development environment
- An internet connection for external destination and photograph APIs
- A valid Geoapify API key

The Java and Node.js versions used should be compatible with the existing `pom.xml` and `package.json` files.

## 7. Cloning the Repository

Clone the private WGU GitLab repository using its assigned URL.

```bash
git clone <YOUR_PRIVATE_GITLAB_REPOSITORY_URL>
```

Navigate into the project directory:

```bash
cd d424-software-engineering-capstone
```

To work on the existing development branch:

```bash
git checkout development
```

The repository should remain private in accordance with WGU academic integrity requirements.

## 8. PostgreSQL Database Configuration

JourneyCraft uses PostgreSQL for persistent data storage.

The confirmed local database configuration is:

| Setting | Value |
|---|---|
| Database name | `journeycraft` |
| Host | `localhost` |
| Port | `5432` |
| Username | `journeycraft_app` |
| Password | Provided by `DB_PASSWORD` |

The configuration file is located at:

`backend/src/main/resources/application.properties`

The local database settings are:

```properties
spring.application.name=JourneyCraft

# PostgreSQL connection
spring.datasource.url=jdbc:postgresql://localhost:5432/journeycraft
spring.datasource.username=journeycraft_app
spring.datasource.password=${DB_PASSWORD}

# Database management
spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true
```

Before running the backend, ensure PostgreSQL is running and that the `journeycraft` database and `journeycraft_app` database user have been created with the required permissions.

Set the local database password in the terminal:

```bash
export DB_PASSWORD="YOUR_LOCAL_DATABASE_PASSWORD"
```

Replace the placeholder with the actual local database password.

The `ddl-auto=update` configuration allows Hibernate to update the schema during local development. For production use, controlled database migrations are preferred.

The current configuration is intended for local development and must be adapted before cloud deployment.

## 9. External API Configuration

JourneyCraft uses Geoapify and Wikimedia Commons for destination discovery and attraction photographs.

### Geoapify

The application requires a valid Geoapify API key.

Set the environment variable:

```bash
export GEOAPIFY_API_KEY="YOUR_GEOAPIFY_API_KEY"
```

### Wikimedia Commons

The application identifies itself when requesting photograph information from Wikimedia Commons.

Set the environment variable:

```bash
export WIKIMEDIA_USER_AGENT="JourneyCraft/1.0 (your-contact-email)"
```

The User-Agent should contain valid application identification and contact information.

### Security of credentials

API keys and database passwords must not be committed to the repository.

Environment variables should be configured in the terminal or through an appropriate secrets-management system.

If a new terminal session is opened, the variables may need to be set again before starting the backend.

The backend source should be reviewed to verify the exact external API configuration bindings when changing providers or deployment environments.

## 10. Running the Backend

Open a terminal in the project directory.

Navigate to the backend:

```bash
cd backend
```

Ensure that PostgreSQL is running and that all required environment variables are set.

Start Spring Boot:

```bash
./mvnw spring-boot:run
```

The backend uses port `8080` in the local development environment.

The health endpoint is:

`http://localhost:8080/api/health`

A successful application startup indicates that Spring Boot has initialized. The health endpoint can be used as an additional check.

Keep this terminal open while using the application.

## 11. Running the Frontend

Open a separate terminal.

Navigate to the frontend directory:

```bash
cd frontend
```

Install the required dependencies:

```bash
npm ci
```

Start the Angular development server with the API proxy:

```bash
npm start -- --proxy-config proxy.conf.json
```

Open the application in a web browser:

`http://localhost:4200`

The Angular frontend uses the development proxy to forward `/api` requests to the Spring Boot backend.

Both the Angular and Spring Boot development servers must be running for the complete application to function locally.

## 12. REST API Overview

The backend provides the following API endpoints:

| Endpoint | Function |
|---|---|
| `GET /api/health` | Application health check |
| `GET /api/csrf` | Retrieve CSRF information |
| `POST /api/auth/register` | Register a user |
| `POST /api/auth/login` | Authenticate a user |
| `GET /api/auth/me` | Retrieve the authenticated user |
| `POST /api/auth/logout` | End the authenticated session |
| `GET /api/trips` | Retrieve saved vacations |
| `POST /api/trips` | Create a vacation |
| `GET /api/trips/{id}` | Retrieve a vacation |
| `PUT /api/trips/{id}` | Update a vacation |
| `DELETE /api/trips/{id}` | Delete a vacation |
| `GET /api/trips/{id}/activities` | Retrieve itinerary activities |
| `POST /api/trips/{id}/activities` | Add an itinerary activity |
| `PUT /api/trips/{id}/activities/{activityId}` | Update an itinerary activity |
| `DELETE /api/trips/{id}/activities/{activityId}` | Delete an itinerary activity |
| `GET /api/discovery/search` | Search destinations and attractions |
| `GET /api/discovery/photo` | Retrieve available attraction photo information |

Protected endpoints require an authenticated session. Requests that change protected data may also require a valid CSRF token.

## 13. Object-Oriented Programming

JourneyCraft demonstrates inheritance, polymorphism, and encapsulation.

### Encapsulation

Classes such as `User`, `Trip`, and `ItineraryItem` contain private fields and expose controlled access through methods.

For example, the `ItineraryItem` class stores activity details in private fields and provides getters and setters to access or update them.

### Inheritance

The application includes an abstract parent class:

`ActivityDescription`

Three subclasses extend it:

- `SightseeingDescription`
- `DiningDescription`
- `OtherActivityDescription`

These subclasses share common behavior through the parent class.

### Polymorphism

The abstract `ActivityDescription` class declares the `getDescription()` method.

Each subclass provides a different implementation.

For example:

- Sightseeing produces a description about exploring an attraction.
- Dining produces a description about a dining experience.
- Other produces a general planned-activity description.

The `ItineraryResponse` class selects an activity-description object based on the activity type and invokes `getDescription()` through the parent type.

This demonstrates runtime polymorphism while keeping the existing database structure unchanged.

## 14. Application Security

JourneyCraft includes security controls appropriate for an authenticated travel-planning application.

### Authentication

Spring Security manages user authentication through server-side sessions.

### Password protection

User passwords are encoded before being stored.

### Authorization

Vacation and itinerary operations validate ownership to prevent users from accessing or modifying another user's saved data.

### Input validation

The application validates registration information, vacation dates, and itinerary activity dates.

For example, the backend rejects a vacation whose end date occurs before its start date.

### CSRF protection

The application uses Spring Security's CSRF protection and includes a CSRF endpoint for frontend requests.

### Credential management

Sensitive values, including database passwords and Geoapify API credentials, are managed outside source code.

## 15. Database Operations

JourneyCraft supports the following persistent operations:

**Create:** Register users, create vacations, and add itinerary activities.

**Read:** Retrieve the authenticated user's vacations and itinerary information.

**Update:** Modify vacation details and itinerary activities.

**Delete:** Remove vacations and itinerary activities.

Database access is implemented using Spring Data JPA repositories.

The application applies business rules and authorization checks before completing protected operations.

## 16. Report Generation

JourneyCraft allows users to generate a printable vacation itinerary.

The frontend provides a **Print itinerary** action that calls the browser's print functionality.

The report presents the selected vacation and its itinerary information in a printable layout.

Users can print the report or select a PDF destination through their browser's print dialog, where supported.

## 17. Unit Testing

JourneyCraft includes automated backend testing using JUnit 5 and Mockito.

The following test classes are included:

| Test class | Area covered |
|---|---|
| `UserServiceTest` | Registration, password protection, and authentication |
| `TripServiceTest` | Vacation operations, validation, and ownership |
| `ItineraryServiceTest` | Itinerary operations, date validation, and ownership |
| `ActivityDescriptionTest` | Inheritance, polymorphism, and activity descriptions |
| `BackendApplicationTests` | Spring Boot application context initialization |

The original test suite completed 18 tests successfully.

Four additional activity-description tests were created to verify the object-oriented implementation. The final consolidated test count should be taken from the latest Maven test execution.

### Running the tests

Navigate to the backend folder:

```bash
cd backend
```

Execute:

```bash
./mvnw clean test
```

Maven displays the test results, including the number of tests executed, failures, errors, and skipped tests.

A successful execution ends with:

`BUILD SUCCESS`

Detailed reports are stored in:

`backend/target/surefire-reports/`

The separate Task 3 testing report documents the test plan, scripts, screenshots, results, and changes made during development.

## 18. Building the Angular Application

Navigate to the frontend folder:

```bash
cd frontend
```

Run:

```bash
npm run build
```

Angular creates the application build in the configured output directory.

The output location is controlled by `frontend/angular.json`.

A successful build should be verified before committing major frontend changes or preparing a production release.

## 19. Updating and Maintaining the Application

The following process should be followed when updating JourneyCraft.

### Step 1 — Retrieve the latest code

```bash
git checkout development
git pull origin development
```

### Step 2 — Identify the component to update

Frontend changes are generally made within:

`frontend/src/`

Backend changes are generally made within:

`backend/src/main/java/`

Unit tests are stored within:

`backend/src/test/java/`

### Step 3 — Make the required changes

Developers should follow the existing layered application structure.

Business rules belong in service classes.

Controllers should handle HTTP requests and responses.

Repositories should handle database access.

Frontend components should manage presentation and user interaction.

### Step 4 — Update tests

When application logic changes, existing unit tests should be reviewed and new tests added where necessary.

### Step 5 — Run backend tests

```bash
cd backend
./mvnw clean test
```

### Step 6 — Build the frontend

From the project root:

```bash
cd frontend
npm run build
```

### Step 7 — Perform manual testing

Verify that affected features work in the browser.

For example, changes to vacation management should be tested by creating, editing, viewing, and deleting a vacation.

### Step 8 — Review changes

Inspect the modified files and ensure that no passwords, tokens, or API keys were added to source control.

```bash
git status
git diff --check
```

### Step 9 — Commit and push

```bash
git add <CHANGED_FILES>
git commit -m "Describe the completed change"
git push origin development
```

Use meaningful commit messages so the development history remains understandable.

## 20. Troubleshooting

### Backend does not start

Verify that PostgreSQL is running, the `journeycraft` database exists, and `DB_PASSWORD` is correctly configured.

Check whether another application is already using port `8080`.

### Frontend cannot connect to backend

Verify that the Spring Boot backend is running.

Confirm that the Angular development server was started using the proxy configuration.

### Destination search fails

Check that the Geoapify API key is valid and available to the backend process.

Confirm that the external service is responding.

### Attraction photograph is unavailable

A matching photograph may not exist in Wikimedia Commons. Some attractions may display a photo-unavailable message.

### Login or protected operations fail

Verify that the backend is available and that the user is authenticated.

For modifying requests, ensure CSRF handling is functioning correctly.

### Tests fail

Review Maven's error output and the detailed test reports in:

`backend/target/surefire-reports/`

## 21. Design Documentation

JourneyCraft includes design documentation in the `docs` directory.

The final UML class diagram describes the application entities and the activity-description inheritance hierarchy.

The entity relationship diagram documents the database relationships among users, vacations, and itinerary activities.

These files support the architecture and object-oriented programming requirements of the capstone.

## 22. Version Control and Submission Version

JourneyCraft is maintained in a private WGU GitLab repository.

The development branch contains multiple commits documenting implementation and testing milestones, including:

- Initial application setup
- Database and design documentation
- User registration
- Authentication and logout
- Vacation CRUD operations
- Unit testing
- User interface development
- Activity-description inheritance and polymorphism

The repository URL, specific submission commit identifier, and complete branch history are provided separately with the Task 3 submission.

## 23. Deployment

JourneyCraft is currently documented for local execution with Angular, Spring Boot, and PostgreSQL.

Cloud deployment with Docker and a hosted PostgreSQL database is planned as part of the capstone deployment task.

Production configuration must address database connectivity, secure environment variables, application hosting, and publicly accessible HTTPS service.

The production website URL should be added to the project documentation when deployment is complete.

## 24. Known Limitations

- Destination discovery depends on the availability of the Geoapify API.
- Attraction photographs depend on matching results from Wikimedia Commons.
- The application requires network access for external discovery services.
- Local execution requires the backend, frontend development server, and PostgreSQL to be available.
- Production deployment requires additional environment-specific configuration.

## 25. References and Resources

The application uses the following technologies and services:

- Angular documentation: https://angular.dev/
- Spring Boot documentation: https://docs.spring.io/spring-boot/
- Spring Security documentation: https://docs.spring.io/spring-security/reference/
- Spring Data JPA documentation: https://docs.spring.io/spring-data/jpa/reference/
- PostgreSQL documentation: https://www.postgresql.org/docs/
- Geoapify documentation: https://apidocs.geoapify.com/
- Wikimedia Commons: https://commons.wikimedia.org/
- JUnit 5 documentation: https://junit.org/junit5/docs/current/user-guide/
- Mockito documentation: https://site.mockito.org/

## 26. Academic Integrity

JourneyCraft was developed as part of the Western Governors University D424 Software Engineering Capstone.

The source code and assessment materials are intended for the authorized academic submission process.

The GitLab repository should remain private, and the application should not be distributed in violation of WGU's academic integrity policies.