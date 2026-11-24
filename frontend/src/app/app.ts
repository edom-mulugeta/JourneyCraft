
import { CommonModule } from '@angular/common';
import {
  HttpClient,
  HttpErrorResponse
} from '@angular/common/http';
import {
  ChangeDetectorRef,
  Component,
  inject,
  OnInit
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  Observable,
  switchMap,
  timeout
} from 'rxjs';

// =====================================
// DATA MODELS
// =====================================

interface User {
  id: number;
  name: string;
  email: string;
}

interface Trip {
  id: number;
  tripName: string;
  destination: string;
  startDate: string;
  endDate: string;
}

interface Activity {
  id: number;
  tripId: number;
  placeName: string;
  activityType: string;
  activityDate: string;
  startTime: string | null;
  notes: string | null;
}

interface CsrfToken {
  headerName: string;
  token: string;
}

interface DiscoveryPlace {
  name: string;
  address: string;
  lat: number;
  lon: number;
}

interface DiscoveryResponse {
  destination: string;
  places: DiscoveryPlace[];
}

interface AttractionPhoto {
  imageUrl: string;
  pageUrl: string;
  artist: string;
  license: string;
  licenseUrl: string;
}

// =====================================
// JOURNEYCRAFT
// =====================================

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule
  ],

  template: `

    <!-- HEADER -->

    <header class="topbar">

      <div class="brand">
        ✈ JourneyCraft
      </div>

      <div *ngIf="user" class="account">

        <span>
          Hello, {{ user.name }}
        </span>

        <button
          type="button"
          class="secondary"
          (click)="logout()"
        >
          Log out
        </button>

      </div>

    </header>

    <main>

      <!-- ERROR MESSAGE -->

      <div
        *ngIf="error"
        class="alert"
        role="alert"
      >
        {{ error }}
      </div>

      <!-- ================================= -->
      <!-- DESTINATION DISCOVERY -->
      <!-- ================================= -->

      <section class="panel discovery">

        <div class="section-header">

          <div>

            <h2>Explore destinations</h2>

            <p>
              Discover amazing attractions and
              create your next adventure.
            </p>

          </div>

          <span class="feature-tag">
            Powered by Geoapify
          </span>

        </div>

        <!-- SEARCH FORM -->

        <form
          class="discovery-form"
          (ngSubmit)="searchPlaces()"
        >

          <label for="searchDestination">
            Where would you like to go?
          </label>

          <div class="search-row">

            <input
              id="searchDestination"
              name="searchDestination"
              [(ngModel)]="searchDestination"
              placeholder="Paris, France"
              maxlength="150"
              required
            />

            <button
              type="submit"
              [disabled]="searchLoading"
            >
              {{
                searchLoading
                  ? 'Searching...'
                  : 'Discover places'
              }}
            </button>

          </div>

        </form>

        <!-- SEARCH LOADING -->

        <p
          *ngIf="searchLoading"
          class="search-message"
          role="status"
        >
          Finding attractions near your destination...
        </p>

        <!-- NO RESULTS -->

        <p
          *ngIf="
            searchCompleted &&
            !searchLoading &&
            discoveredPlaces.length === 0
          "
          class="empty-message"
        >
          No attractions found.
          Try another destination.
        </p>

        <!-- ================================= -->
        <!-- ATTRACTION DETAILS -->
        <!-- ================================= -->

        <div
          *ngIf="selectedPlace as place"
          class="place-details"
        >

          <button
            type="button"
            class="secondary back-button"
            (click)="closePlaceDetails()"
          >
            ← Back to attractions
          </button>

          <div class="details-header">

            <span class="place-category">
              DESTINATION ATTRACTION
            </span>

            <h2>
              {{ place.name }}
            </h2>

            <p>
              📍
              {{
                place.address ||
                searchedDestination
              }}
            </p>

          </div>

          <!-- ATTRACTION PHOTO -->

          <div class="attraction-photo">

            <div
              *ngIf="photoLoading"
              class="photo-placeholder"
              role="status"
            >
              <span>📷</span>
              <p>Loading attraction photo...</p>
            </div>

            <ng-container *ngIf="selectedPhoto as photo">

              <img
                [src]="photo.imageUrl"
                [alt]="'Photo of ' + place.name"
                loading="lazy"
                (error)="onPhotoError()"
              />

              <p class="photo-credit">

                Photo:
                {{ photo.artist }}

                ·

                <a
                  [href]="photo.licenseUrl"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {{ photo.license }}
                </a>

                ·

                <a
                  [href]="photo.pageUrl"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Wikimedia Commons
                </a>

              </p>

            </ng-container>

            <div
              *ngIf="photoUnavailable"
              class="photo-placeholder"
            >

              <span>📷</span>

              <p>
                Photo not available for this attraction.
              </p>

            </div>

          </div>

          <!-- ATTRACTION INFORMATION -->

          <div class="details-content">

            <h3>Explore this attraction</h3>

            <p>
              Discover {{ place.name }}
              during your vacation in
              {{ searchedDestination }}.
              Check its location and add it
              to your travel itinerary.
            </p>

            <h3>Location details</h3>

            <p>
              <strong>Address:</strong>
              {{
                place.address ||
                'Address not available'
              }}
            </p>

            <div class="coordinates">

              <p>
                <strong>Latitude:</strong>
                {{ place.lat }}
              </p>

              <p>
                <strong>Longitude:</strong>
                {{ place.lon }}
              </p>

            </div>

            <a
              class="map-link"
              [href]="getMapUrl(place)"
              target="_blank"
              rel="noopener noreferrer"
            >
              🗺 View on Google Maps
            </a>

            <!-- ADD TO ITINERARY -->

            <div class="details-actions">

              <button
                *ngIf="user && selectedTrip"
                type="button"
                (click)="choosePlace(place)"
              >
                + Add to itinerary
              </button>

              <p
                *ngIf="user && !selectedTrip"
                class="helper-text"
              >
                Select a vacation below to
                add this attraction.
              </p>

              <p
                *ngIf="!user"
                class="helper-text"
              >
                Log in or create an account
                to add this attraction to
                a vacation.
              </p>

            </div>

          </div>

        </div>

        <!-- ================================= -->
        <!-- ATTRACTION SEARCH RESULTS -->
        <!-- ================================= -->

        <ng-container
          *ngIf="
            !selectedPlace &&
            discoveredPlaces.length > 0
          "
        >

          <div class="results-header">

            <h3>
              Attractions near
              {{ searchedDestination }}
            </h3>

            <span>
              {{ discoveredPlaces.length }}
              places found
            </span>

          </div>

          <div class="discovery-results">

            <div
              *ngFor="let place of discoveredPlaces"
              class="place-card"
            >

              <span class="place-category">
                📍 ATTRACTION
              </span>

              <button
                type="button"
                class="place-title-button"
                (click)="viewPlace(place)"
              >
                {{ place.name }}
              </button>

              <p>
                {{
                  place.address ||
                  'Address not available'
                }}
              </p>

              <button
                type="button"
                class="secondary"
                (click)="viewPlace(place)"
              >
                View details & photo
              </button>

              <button
                *ngIf="user && selectedTrip"
                type="button"
                class="add-place-button"
                (click)="choosePlace(place)"
              >
                + Add to itinerary
              </button>

              <p
                *ngIf="user && !selectedTrip"
                class="helper-text"
              >
                Select a vacation to
                add this place.
              </p>

              <p
                *ngIf="!user"
                class="helper-text"
              >
                Log in to save this attraction.
              </p>

            </div>

          </div>

        </ng-container>

      </section>

      <!-- ================================= -->
      <!-- LOGIN AND REGISTRATION -->
      <!-- ================================= -->

      <section
        *ngIf="!user"
        class="auth-card"
      >

        <h1>
          Plan your next adventure
        </h1>

        <p>
          Create vacations, discover attractions,
          and build your perfect itinerary.
        </p>

        <h2>
          {{
            registering
              ? 'Create your account'
              : 'Welcome back'
          }}
        </h2>

        <form
          (ngSubmit)="submitAuth()"
        >

          <ng-container *ngIf="registering">

            <label for="name">
              Your name
            </label>

            <input
              id="name"
              name="name"
              [(ngModel)]="name"
              placeholder="Full name"
              required
            />

          </ng-container>

          <label for="email">
            Email
          </label>

          <input
            id="email"
            name="email"
            type="email"
            [(ngModel)]="email"
            placeholder="you@example.com"
            required
          />

          <label for="password">
            Password
          </label>

          <input
            id="password"
            name="password"
            type="password"
            [(ngModel)]="password"
            placeholder="Password"
            required
          />

          <button
            type="submit"
            [disabled]="loading"
          >
            {{
              loading
                ? 'Please wait...'
                : registering
                  ? 'Create account'
                  : 'Log in'
            }}
          </button>

        </form>

        <button
          type="button"
          class="text-button"
          (click)="toggleRegistration()"
        >
          {{
            registering
              ? 'Already have an account? Log in'
              : 'New here? Create an account'
          }}
        </button>

      </section>

      <!-- ================================= -->
      <!-- DASHBOARD -->
      <!-- ================================= -->

      <section
        *ngIf="user"
        class="dashboard"
      >

        <div class="hero">

          <h1>
            Your adventures start here.
          </h1>

          <p>
            Explore destinations and create
            unforgettable vacation plans.
          </p>

        </div>

        <div class="layout">

          <!-- CREATE VACATION -->

          <div class="panel">

            <h2>Create a vacation</h2>

            <form
              (ngSubmit)="createTrip()"
            >

              <label for="tripName">
                Trip name
              </label>

              <input
                id="tripName"
                name="tripName"
                [(ngModel)]="tripName"
                placeholder="Summer Vacation"
                required
              />

              <label for="destination">
                Destination
              </label>

              <input
                id="destination"
                name="destination"
                [(ngModel)]="destination"
                placeholder="Paris, France"
                required
              />

              <label for="startDate">
                Start date
              </label>

              <input
                id="startDate"
                name="startDate"
                type="date"
                [(ngModel)]="startDate"
                required
              />

              <label for="endDate">
                End date
              </label>

              <input
                id="endDate"
                name="endDate"
                type="date"
                [(ngModel)]="endDate"
                [min]="startDate || null"
                required
              />

              <button
                type="submit"
                [disabled]="loading"
              >
                {{
                  loading
                    ? 'Saving...'
                    : 'Save vacation'
                }}
              </button>

            </form>

          </div>

          <!-- MY VACATIONS -->

          <div class="panel">

            <h2>My vacations</h2>

            <p
              *ngIf="trips.length === 0"
            >
              You haven't created any vacations yet.
            </p>

            <div
              *ngFor="let trip of trips"
              class="trip-card"
              [class.selected]="selectedTrip?.id === trip.id"
            >

              <h3>
                {{ trip.tripName }}
              </h3>

              <p>
                📍 {{ trip.destination }}
              </p>

              <p>
                📅
                {{ trip.startDate }}
                –
                {{ trip.endDate }}
              </p>

              <button
                type="button"
                class="secondary"
                (click)="selectTrip(trip)"
              >
                View itinerary
              </button>

              <button
                type="button"
                class="danger"
                (click)="deleteTrip(trip)"
              >
                Delete
              </button>

            </div>

          </div>

        </div>

        <!-- ================================= -->
        <!-- SELECTED ITINERARY -->
        <!-- ================================= -->

        <section
          *ngIf="selectedTrip"
          class="panel itinerary"
        >

          <div class="section-header">

            <div>

              <h2>
                {{ selectedTrip.tripName }}
                — Itinerary
              </h2>

              <p>
                {{ selectedTrip.destination }}
                ·
                {{ selectedTrip.startDate }}
                to
                {{ selectedTrip.endDate }}
              </p>

            </div>

            <button
              type="button"
              class="secondary"
              (click)="printItinerary()"
            >
              Print itinerary
            </button>

          </div>

          <div class="layout">

            <!-- ADD / EDIT ACTIVITY -->

            <form
              class="activity-form"
              (ngSubmit)="saveActivity()"
            >

              <h3>
                {{
                  editingActivityId !== null
                    ? 'Edit activity'
                    : 'Add an activity'
                }}
              </h3>

              <label for="placeName">
                Place or activity
              </label>

              <input
                id="placeName"
                name="placeName"
                [(ngModel)]="placeName"
                placeholder="Eiffel Tower"
                required
              />

              <label for="activityType">
                Activity type
              </label>

              <select
                id="activityType"
                name="activityType"
                [(ngModel)]="activityType"
              >

                <option value="SIGHTSEEING">
                  Sightseeing
                </option>

                <option value="DINING">
                  Dining
                </option>

                <option value="OTHER">
                  Other
                </option>

              </select>

              <label for="activityDate">
                Activity date
              </label>

              <input
                id="activityDate"
                name="activityDate"
                type="date"
                [(ngModel)]="activityDate"
                [min]="selectedTrip.startDate"
                [max]="selectedTrip.endDate"
                required
              />

              <label for="activityTime">
                Start time (optional)
              </label>

              <input
                id="activityTime"
                name="activityTime"
                type="time"
                [(ngModel)]="activityTime"
              />

              <label for="notes">
                Notes (optional)
              </label>

              <textarea
                id="notes"
                name="notes"
                rows="3"
                [(ngModel)]="notes"
                placeholder="Additional activity information"
              ></textarea>

              <button
                type="submit"
                [disabled]="loading"
              >
                {{
                  loading
                    ? 'Saving...'
                    : editingActivityId !== null
                      ? 'Save changes'
                      : 'Add activity'
                }}
              </button>

              <button
                *ngIf="editingActivityId !== null"
                type="button"
                class="secondary"
                (click)="cancelEdit()"
              >
                Cancel edit
              </button>

            </form>

            <!-- PLANNED ACTIVITIES -->

            <div>

              <h3>
                Planned activities
              </h3>

              <p
                *ngIf="activities.length === 0"
              >
                No activities planned yet.
              </p>

              <div
                *ngFor="let activity of activities"
                class="activity-card"
              >

                <span class="activity-type">
                  {{ activity.activityType }}
                </span>

                <h3>
                  {{ activity.placeName }}
                </h3>

                <p>
                  📅 {{ activity.activityDate }}
                  {{ activity.startTime || '' }}
                </p>

                <p *ngIf="activity.notes">
                  {{ activity.notes }}
                </p>

                <button
                  type="button"
                  class="secondary"
                  (click)="editActivity(activity)"
                >
                  Edit
                </button>

                <button
                  type="button"
                  class="danger"
                  (click)="deleteActivity(activity)"
                >
                  Remove
                </button>

              </div>

            </div>

          </div>

        </section>

      </section>

    </main>
  `,

  styles: [`

    /* BASE */

    :host {
      display: block;
      min-height: 100vh;
      background: #f5f7fb;
      color: #17243b;
      font-family: Arial, sans-serif;
    }

    * {
      box-sizing: border-box;
    }

    h1 {
      font-size: 32px;
      margin-bottom: 12px;
    }

    h2 {
      font-size: 23px;
    }

    h3 {
      margin-top: 8px;
    }

    p {
      color: #69758a;
      line-height: 1.6;
    }

    /* HEADER */

    .topbar {
      background: white;
      padding: 20px 6%;
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-bottom: 1px solid #e1e6ee;
    }

    .brand {
      font-size: 23px;
      font-weight: 800;
      color: #176b91;
    }

    .account {
      display: flex;
      align-items: center;
      gap: 15px;
    }

    main {
      max-width: 1200px;
      margin: auto;
      padding: 30px 20px;
    }

    /* FORMS */

    form {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    label {
      font-weight: 600;
      font-size: 14px;
      margin-top: 8px;
    }

    input,
    select,
    textarea {
      width: 100%;
      padding: 12px;
      border: 1px solid #d7dfe9;
      border-radius: 9px;
      background: white;
      font: inherit;
    }

    button {
      background: #176b91;
      color: white;
      border: none;
      border-radius: 9px;
      padding: 12px 16px;
      font-weight: 600;
      cursor: pointer;
      margin-top: 8px;
      font: inherit;
    }

    button:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    .secondary {
      background: #e6f1f7;
      color: #176b91;
    }

    .danger {
      background: #fff0f0;
      color: #b32626;
      margin-left: 8px;
    }

    .text-button {
      background: none;
      color: #176b91;
    }

    /* LAYOUT */

    .panel {
      background: white;
      padding: 25px;
      border-radius: 16px;
      border: 1px solid #e4e9f1;
    }

    .layout {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 24px;
    }

    .section-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 15px;
      margin-bottom: 20px;
    }

    .hero {
      padding: 40px;
      background: linear-gradient(
        120deg,
        #176b91,
        #15a0a0
      );
      border-radius: 18px;
      color: white;
      margin-bottom: 25px;
    }

    .hero h1,
    .hero p {
      color: white;
    }

    .dashboard {
      margin-top: 25px;
    }

    .auth-card {
      max-width: 450px;
      margin: 30px auto;
      padding: 35px;
      background: white;
      border-radius: 18px;
      box-shadow: 0 10px 35px #15243b12;
    }

    /* TRIPS AND ACTIVITIES */

    .trip-card,
    .activity-card {
      border: 1px solid #e0e6ee;
      padding: 18px;
      border-radius: 12px;
      margin: 15px 0;
    }

    .trip-card.selected {
      border: 2px solid #176b91;
    }

    .trip-card h3,
    .activity-card h3 {
      margin: 4px 0;
    }

    .itinerary {
      margin-top: 25px;
      scroll-margin-top: 24px;
    }

    .activity-type,
    .place-category {
      color: #176b91;
      font-size: 12px;
      font-weight: 800;
      letter-spacing: 1px;
    }

    .alert {
      background: #ffeded;
      color: #9c2525;
      padding: 14px;
      border-radius: 9px;
      margin-bottom: 15px;
    }

    /* DESTINATION DISCOVERY */

    .discovery {
      margin-bottom: 25px;
    }

    .feature-tag {
      color: #176b91;
      font-size: 12px;
      font-weight: 600;
      background: #e6f1f7;
      padding: 8px 12px;
      border-radius: 20px;
    }

    .discovery-form {
      max-width: 800px;
    }

    .search-row {
      display: flex;
      gap: 12px;
      align-items: stretch;
    }

    .search-row input {
      flex: 1;
      min-width: 0;
    }

    .search-row button {
      white-space: nowrap;
      margin-top: 0;
    }

    .search-message,
    .empty-message {
      margin-top: 20px;
    }

    .results-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 15px;
      margin-top: 25px;
    }

    .results-header span {
      color: #69758a;
      font-size: 13px;
    }

    .discovery-results {
      display: grid;
      grid-template-columns:
        repeat(auto-fit, minmax(240px, 1fr));
      gap: 15px;
      margin-top: 20px;
    }

    .place-card {
      border: 1px solid #e0e6ee;
      padding: 20px;
      border-radius: 12px;
      background: white;
      transition:
        box-shadow 0.2s ease,
        transform 0.2s ease;
    }

    .place-card:hover {
      box-shadow: 0 8px 24px #15243b14;
      transform: translateY(-2px);
    }

    .place-title-button {
      display: block;
      padding: 0;
      margin: 12px 0 8px;
      background: transparent;
      color: #17243b;
      font-size: 18px;
      font-weight: 700;
      text-align: left;
    }

    .place-card .secondary {
      margin-right: 8px;
    }

    .add-place-button {
      background: #176b91;
      color: white;
    }

    .helper-text {
      font-size: 12px;
    }

    /* ATTRACTION DETAILS */

    .place-details {
      margin-top: 25px;
      padding: 25px;
      border: 1px solid #dce6ef;
      border-radius: 16px;
      background: #f8fbfe;
    }

    .back-button {
      margin-bottom: 15px;
    }

    .details-header {
      padding: 10px 0 20px;
      border-bottom: 1px solid #dce6ef;
    }

    .details-header h2 {
      font-size: 30px;
      margin: 12px 0;
    }

    .details-content {
      padding-top: 20px;
    }

    .coordinates {
      background: white;
      border: 1px solid #e0e6ee;
      border-radius: 9px;
      padding: 12px 18px;
      margin: 15px 0;
    }

    .coordinates p {
      margin: 5px 0;
      font-size: 13px;
    }

    .map-link {
      display: inline-block;
      padding: 12px 18px;
      margin-top: 10px;
      border-radius: 9px;
      background: #e6f1f7;
      color: #176b91;
      font-weight: 600;
      text-decoration: none;
    }

    .details-actions {
      margin-top: 25px;
    }

    /* ATTRACTION PHOTOS */

    .attraction-photo {
      width: 100%;
      margin: 25px 0;
    }

    .attraction-photo img {
      display: block;
      width: 100%;
      max-height: 440px;
      object-fit: cover;
      border-radius: 14px;
      background: #e9eef4;
    }

    .photo-credit {
      font-size: 12px;
      line-height: 1.6;
      margin-top: 9px;
      overflow-wrap: anywhere;
    }

    .photo-credit a {
      color: #176b91;
    }

    .photo-placeholder {
      min-height: 230px;
      border-radius: 14px;
      background: #e9eef4;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      text-align: center;
      padding: 20px;
    }

    .photo-placeholder span {
      font-size: 45px;
    }

    /* RESPONSIVE */

    @media (max-width: 750px) {

      .layout {
        grid-template-columns: 1fr;
      }

      .hero {
        padding: 25px;
      }

      .section-header {
        flex-direction: column;
        align-items: flex-start;
      }

      .search-row {
        flex-direction: column;
      }

      .search-row button {
        width: 100%;
      }

      .details-header h2 {
        font-size: 24px;
      }

      .account {
        gap: 6px;
        font-size: 12px;
      }

      .topbar {
        padding: 15px;
      }

      .brand {
        font-size: 18px;
      }

    }

    /* PRINT ITINERARY */

    @media print {

      .topbar,
      .hero,
      .auth-card,
      .dashboard > .layout,
      .activity-form,
      .discovery,
      button,
      .alert {
        display: none !important;
      }

      main {
        padding: 0;
      }

      .itinerary {
        border: none;
        margin: 0;
      }

      .itinerary .layout {
        display: block;
      }

      .activity-card {
        break-inside: avoid;
      }

    }

  `]
})

export class App implements OnInit {

  // =====================================
  // DEPENDENCIES
  // =====================================

  private http = inject(HttpClient);
  private cdr = inject(ChangeDetectorRef);

  // =====================================
  // AUTHENTICATION
  // =====================================

  user: User | null = null;

  registering = false;
  loading = false;
  error = '';

  name = '';
  email = '';
  password = '';

  // =====================================
  // TRIPS
  // =====================================

  trips: Trip[] = [];
  selectedTrip: Trip | null = null;

  tripName = '';
  destination = '';
  startDate = '';
  endDate = '';

  // =====================================
  // ACTIVITIES
  // =====================================

  activities: Activity[] = [];

  placeName = '';
  activityType = 'SIGHTSEEING';
  activityDate = '';
  activityTime = '';
  notes = '';

  editingActivityId: number | null = null;

  // =====================================
  // GEOAPIFY DISCOVERY
  // =====================================

  searchDestination = '';
  searchedDestination = '';

  discoveredPlaces: DiscoveryPlace[] = [];

  searchLoading = false;
  searchCompleted = false;

  selectedPlace: DiscoveryPlace | null = null;

  // =====================================
  // WIKIMEDIA PHOTOS
  // =====================================

  selectedPhoto: AttractionPhoto | null = null;

  photoLoading = false;
  photoUnavailable = false;

  // =====================================
  // INITIALIZATION
  // =====================================

  ngOnInit(): void {

    this.http.get<User>(
      '/api/auth/me'
    ).pipe(timeout(10000)).subscribe({

      next: user => {

        this.user = user;
        this.loadTrips();
        this.cdr.markForCheck();

      },

      error: () => {

        this.user = null;
        this.cdr.markForCheck();

      }

    });
  }

  // =====================================
  // PROTECTED HTTP REQUESTS
  // =====================================

  private protectedRequest<T>(
    method: 'POST' | 'PUT' | 'DELETE',
    url: string,
    body?: unknown
  ): Observable<T> {

    return this.http.get<CsrfToken>(
      '/api/csrf'
    ).pipe(

      timeout(10000),

      switchMap(csrf =>

        this.http.request<T>(
          method,
          url,
          {
            body,
            headers: {
              [csrf.headerName]: csrf.token
            }
          }
        ).pipe(timeout(10000))

      )

    );
  }

  // =====================================
  // ERROR HANDLING
  // =====================================

  private showError(error: unknown): void {

    this.loading = false;

    if (error instanceof HttpErrorResponse) {

      const response = error.error;

      if (
        response?.errors &&
        typeof response.errors === 'object'
      ) {

        this.error = Object.entries(response.errors)
          .map(([field, message]) =>
            `${field}: ${message}`
          )
          .join(', ');

      } else {

        const detail =
          response?.detail ||
          response?.message ||
          response?.error;

        this.error =
          typeof detail === 'string'
            ? detail
            : `Request failed (HTTP ${error.status}).`;

      }

    } else {

      this.error =
        'The request could not be completed. Please try again.';

    }

    this.cdr.markForCheck();
  }

  // =====================================
  // AUTHENTICATION METHODS
  // =====================================

  toggleRegistration(): void {

    this.registering = !this.registering;
    this.error = '';

    this.cdr.markForCheck();
  }

  submitAuth(): void {

    if (this.loading) return;

    this.error = '';
    this.loading = true;

    if (this.registering) {

      this.http.post<User>(
        '/api/auth/register',
        {
          name: this.name,
          email: this.email,
          password: this.password
        }
      ).pipe(timeout(10000)).subscribe({

        next: () => {
          this.login();
        },

        error: error => {
          this.showError(error);
        }

      });

    } else {

      this.login();

    }
  }

  private login(): void {

    this.http.post<User>(
      '/api/auth/login',
      {
        email: this.email,
        password: this.password
      }
    ).pipe(timeout(10000)).subscribe({

      next: user => {

        this.user = user;
        this.password = '';
        this.loading = false;

        this.loadTrips();
        this.cdr.markForCheck();

      },

      error: error => {
        this.showError(error);
      }

    });
  }

  logout(): void {

    this.protectedRequest<void>(
      'POST',
      '/api/auth/logout'
    ).subscribe({

      next: () => {

        this.user = null;
        this.trips = [];
        this.selectedTrip = null;
        this.activities = [];

        this.error = '';
        this.loading = false;

        this.cancelEdit();

        this.cdr.markForCheck();

      },

      error: error => {
        this.showError(error);
      }

    });
  }

  // =====================================
  // TRIP MANAGEMENT
  // =====================================

  loadTrips(): void {

    this.http.get<Trip[]>(
      '/api/trips'
    ).pipe(timeout(10000)).subscribe({

      next: trips => {

        this.trips = trips;
        this.cdr.markForCheck();

      },

      error: error => {
        this.showError(error);
      }

    });
  }

  createTrip(): void {

    if (this.loading) return;

    this.error = '';

    if (
      !this.startDate ||
      !this.endDate ||
      this.endDate < this.startDate
    ) {

      this.error = 'Please enter valid trip dates.';
      this.cdr.markForCheck();

      return;
    }

    this.loading = true;

    this.protectedRequest<Trip>(
      'POST',
      '/api/trips',
      {
        tripName: this.tripName,
        destination: this.destination,
        startDate: this.startDate,
        endDate: this.endDate
      }
    ).subscribe({

      next: () => {

        this.loading = false;

        this.tripName = '';
        this.destination = '';
        this.startDate = '';
        this.endDate = '';

        this.loadTrips();
        this.cdr.markForCheck();

      },

      error: error => {
        this.showError(error);
      }

    });
  }

  // =====================================
  // VIEW ITINERARY WITH AUTO-SCROLL
  // =====================================

  selectTrip(trip: Trip): void {

    this.error = '';
    this.selectedTrip = trip;
    this.activities = [];

    this.cancelEdit();
    this.loadActivities();

    // Ensure the itinerary exists in the DOM.
    this.cdr.detectChanges();

    // Automatically scroll to the itinerary.
    requestAnimationFrame(() => {

      requestAnimationFrame(() => {

        document.querySelector('.itinerary')
          ?.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
          });

      });

    });
  }

  deleteTrip(trip: Trip): void {

    if (
      !confirm(
        `Delete ${trip.tripName} and its activities?`
      )
    ) {
      return;
    }

    this.protectedRequest<void>(
      'DELETE',
      `/api/trips/${trip.id}`
    ).subscribe({

      next: () => {

        if (this.selectedTrip?.id === trip.id) {

          this.selectedTrip = null;
          this.activities = [];

          this.cancelEdit();

        }

        this.loadTrips();
        this.cdr.markForCheck();

      },

      error: error => {
        this.showError(error);
      }

    });
  }

  // =====================================
  // ITINERARY MANAGEMENT
  // =====================================

  loadActivities(): void {

    if (!this.selectedTrip) return;

    const tripId = this.selectedTrip.id;

    this.http.get<Activity[]>(
      `/api/trips/${tripId}/activities`
    ).pipe(timeout(10000)).subscribe({

      next: activities => {

        if (this.selectedTrip?.id === tripId) {

          this.activities = activities;
          this.cdr.markForCheck();

        }

      },

      error: error => {
        this.showError(error);
      }

    });
  }

  editActivity(activity: Activity): void {

    this.editingActivityId = activity.id;

    this.placeName = activity.placeName;
    this.activityType = activity.activityType;
    this.activityDate = activity.activityDate;

    this.activityTime = activity.startTime
      ? activity.startTime.substring(0, 5)
      : '';

    this.notes = activity.notes || '';
    this.error = '';

    this.cdr.detectChanges();

    document.querySelector('.activity-form')
      ?.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
  }

  cancelEdit(): void {

    this.editingActivityId = null;

    this.placeName = '';
    this.activityType = 'SIGHTSEEING';

    this.activityDate =
      this.selectedTrip?.startDate || '';

    this.activityTime = '';
    this.notes = '';

    this.cdr.markForCheck();
  }

  saveActivity(): void {

    if (this.editingActivityId !== null) {

      this.updateActivity();

    } else {

      this.addActivity();

    }
  }

  private validActivityDate(): boolean {

    if (!this.selectedTrip) return false;

    return (
      Boolean(this.activityDate) &&
      this.activityDate >= this.selectedTrip.startDate &&
      this.activityDate <= this.selectedTrip.endDate
    );
  }

  addActivity(): void {

    if (!this.selectedTrip || this.loading) return;

    this.error = '';

    if (!this.validActivityDate()) {

      this.error =
        'Activity date must be within the vacation dates.';

      this.cdr.markForCheck();
      return;
    }

    this.loading = true;

    const tripId = this.selectedTrip.id;

    this.protectedRequest<Activity>(
      'POST',
      `/api/trips/${tripId}/activities`,
      {
        placeName: this.placeName,
        activityType: this.activityType,
        activityDate: this.activityDate,
        startTime: this.activityTime || null,
        notes: this.notes
      }
    ).subscribe({

      next: () => {

        this.loading = false;

        this.cancelEdit();
        this.loadActivities();

        this.cdr.markForCheck();

      },

      error: error => {
        this.showError(error);
      }

    });
  }

  updateActivity(): void {

    if (
      !this.selectedTrip ||
      this.editingActivityId === null ||
      this.loading
    ) {
      return;
    }

    this.error = '';

    if (!this.validActivityDate()) {

      this.error =
        'Activity date must be within the vacation dates.';

      this.cdr.markForCheck();
      return;
    }

    this.loading = true;

    const tripId = this.selectedTrip.id;
    const activityId = this.editingActivityId;

    this.protectedRequest<Activity>(
      'PUT',
      `/api/trips/${tripId}/activities/${activityId}`,
      {
        placeName: this.placeName,
        activityType: this.activityType,
        activityDate: this.activityDate,
        startTime: this.activityTime || null,
        notes: this.notes
      }
    ).subscribe({

      next: () => {

        this.loading = false;

        this.cancelEdit();
        this.loadActivities();

        this.cdr.markForCheck();

      },

      error: error => {
        this.showError(error);
      }

    });
  }

  deleteActivity(activity: Activity): void {

    if (!this.selectedTrip) return;

    if (
      !confirm(`Remove ${activity.placeName}?`)
    ) {
      return;
    }

    const tripId = this.selectedTrip.id;

    this.protectedRequest<void>(
      'DELETE',
      `/api/trips/${tripId}/activities/${activity.id}`
    ).subscribe({

      next: () => {

        if (this.editingActivityId === activity.id) {
          this.cancelEdit();
        }

        this.loadActivities();
        this.cdr.markForCheck();

      },

      error: error => {
        this.showError(error);
      }

    });
  }

  // =====================================
  // DESTINATION SEARCH
  // =====================================

  searchPlaces(): void {

    const destination = this.searchDestination.trim();

    if (!destination || this.searchLoading) {
      return;
    }

    this.error = '';

    this.searchLoading = true;
    this.searchCompleted = false;

    this.discoveredPlaces = [];

    this.closePlaceDetails();

    const encodedDestination =
      encodeURIComponent(destination);

    this.http.get<DiscoveryResponse>(
      `/api/discovery/search?destination=${encodedDestination}`
    ).pipe(timeout(15000)).subscribe({

      next: response => {

        this.searchedDestination =
          response.destination;

        this.discoveredPlaces =
          response.places;

        this.searchLoading = false;
        this.searchCompleted = true;

        this.cdr.markForCheck();

      },

      error: error => {

        this.searchLoading = false;
        this.searchCompleted = false;

        this.showError(error);

      }

    });
  }

  // =====================================
  // VIEW ATTRACTION AND LOAD PHOTO
  // =====================================

  viewPlace(place: DiscoveryPlace): void {

    this.selectedPlace = place;

    this.selectedPhoto = null;
    this.photoLoading = true;
    this.photoUnavailable = false;

    this.error = '';

    this.cdr.detectChanges();

    const name =
      encodeURIComponent(place.name);

    this.http.get<AttractionPhoto | null>(
      `/api/discovery/photo?name=${name}`
    ).pipe(timeout(15000)).subscribe({

      next: photo => {

        // Ignore an old request if the user
        // selected another attraction.
        if (this.selectedPlace !== place) {
          return;
        }

        this.selectedPhoto = photo;

        this.photoLoading = false;
        this.photoUnavailable = !photo;

        this.cdr.markForCheck();

      },

      error: () => {

        if (this.selectedPlace !== place) {
          return;
        }

        this.selectedPhoto = null;

        this.photoLoading = false;
        this.photoUnavailable = true;

        this.cdr.markForCheck();

      }

    });

    requestAnimationFrame(() => {

      document.querySelector('.place-details')
        ?.scrollIntoView({
          behavior: 'smooth',
          block: 'start'
        });

    });
  }

  // =====================================
  // CLOSE ATTRACTION DETAILS
  // =====================================

  closePlaceDetails(): void {

    this.selectedPlace = null;
    this.selectedPhoto = null;

    this.photoLoading = false;
    this.photoUnavailable = false;

    this.error = '';

    this.cdr.markForCheck();
  }

  // =====================================
  // PHOTO ERROR HANDLER
  // =====================================

  onPhotoError(): void {

    this.selectedPhoto = null;
    this.photoLoading = false;
    this.photoUnavailable = true;

    this.cdr.markForCheck();
  }

  // =====================================
  // GOOGLE MAPS
  // =====================================

  getMapUrl(place: DiscoveryPlace): string {

    const coordinates =
      `${place.lat},${place.lon}`;

    return (
      'https://www.google.com/maps/search/?api=1&query=' +
      encodeURIComponent(coordinates)
    );
  }

  // =====================================
  // ADD DISCOVERED ATTRACTION
  // =====================================

  choosePlace(place: DiscoveryPlace): void {

    if (!this.user || !this.selectedTrip) {

      this.error =
        'Log in and select a vacation before adding a place.';

      this.cdr.markForCheck();
      return;
    }

    this.cancelEdit();

    this.placeName = place.name;
    this.activityType = 'SIGHTSEEING';

    this.activityDate =
      this.selectedTrip.startDate;

    this.activityTime = '';
    this.notes = place.address || '';

    this.error = '';

    this.cdr.detectChanges();

    requestAnimationFrame(() => {

      document.querySelector('.activity-form')
        ?.scrollIntoView({
          behavior: 'smooth',
          block: 'start'
        });

    });
  }

  // =====================================
  // PRINT ITINERARY
  // =====================================

  printItinerary(): void {
    window.print();
  }

}
