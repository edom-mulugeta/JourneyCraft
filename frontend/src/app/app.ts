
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

      <!-- HOMEPAGE NAVIGATION (scrolls to existing sections) -->

      <nav class="site-nav" aria-label="Main navigation">

        <button
          type="button"
          class="nav-link"
          (click)="scrollToSection('.home-hero')"
        >
          Home
        </button>

        <button
          type="button"
          class="nav-link"
          (click)="scrollToSection('.discovery')"
        >
          Explore
        </button>

        <button
          *ngIf="user"
          type="button"
          class="nav-link"
          (click)="scrollToSection('.dashboard')"
        >
          My Vacations
        </button>

        <button
          *ngIf="!user"
          type="button"
          class="nav-link nav-cta"
          (click)="scrollToSection('.auth-card')"
        >
          Log in
        </button>

      </nav>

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

    <!-- ================================= -->
    <!-- HOMEPAGE (presentation only) -->
    <!-- ================================= -->

    <div class="home">

      <!-- HERO -->

      <section class="home-hero" aria-labelledby="homeHeroTitle">

        <img
          class="home-hero-image"
          src="images/home/hero-positano.jpg"
          alt="Pastel hillside village of Positano above the sea on Italy's Amalfi Coast"
          width="1920"
          height="1440"
        />

        <div class="home-hero-shade"></div>

        <div class="home-hero-content">

          <span class="home-eyebrow">
            Thoughtful travel planning
          </span>

          <h1 id="homeHeroTitle">
            Discover the world.<br />
            Plan your story.
          </h1>

          <p>
            Explore beautiful destinations, discover extraordinary
            places, and create unforgettable journeys.
          </p>

          <div class="home-hero-actions">

            <button
              type="button"
              class="home-btn home-btn-primary"
              (click)="scrollToSection('.discovery')"
            >
              Explore Destinations
            </button>

            <button
              type="button"
              class="home-btn home-btn-ghost"
              (click)="scrollToSection(user ? '.dashboard' : '.auth-card')"
            >
              Plan a Vacation
            </button>

          </div>

        </div>

        <p class="home-hero-credit">
          Photo:
          <a
            href="https://commons.wikimedia.org/wiki/File:View_of_Positano.jpg"
            target="_blank"
            rel="noopener noreferrer"
          >View of Positano</a>
          by Alexis Lours,
          <a
            href="https://creativecommons.org/licenses/by/4.0"
            target="_blank"
            rel="noopener noreferrer"
          >CC BY 4.0</a>,
          via Wikimedia Commons
        </p>

      </section>

      <!-- FEATURED DESTINATIONS -->

      <section
        class="home-section"
        aria-labelledby="homeFeaturedTitle"
      >

        <div class="home-section-heading">

          <span class="home-eyebrow">
            Featured destinations
          </span>

          <h2 id="homeFeaturedTitle">
            Where will your story begin?
          </h2>

          <p>
            Start with a timeless favourite and discover the
            attractions waiting there.
          </p>

        </div>

        <div class="home-destinations">

          <article
            *ngFor="let featured of featuredDestinations"
            class="home-destination"
          >

            <div class="home-destination-media">

              <img
                [src]="featured.image"
                [alt]="featured.alt"
                loading="lazy"
                width="960"
                height="640"
              />

            </div>

            <div class="home-destination-body">

              <span class="home-destination-country">
                {{ featured.country }}
              </span>

              <h3>
                {{ featured.city }}
              </h3>

              <p>
                {{ featured.tagline }}
              </p>

              <button
                type="button"
                class="home-btn home-btn-outline"
                [disabled]="searchLoading"
                (click)="exploreDestination(featured.query)"
              >
                Explore {{ featured.city }}
              </button>

              <p class="home-card-credit">
                Photo:
                <a
                  [href]="featured.sourceUrl"
                  target="_blank"
                  rel="noopener noreferrer"
                >{{ featured.author }}</a>,
                <a
                  [href]="featured.licenseUrl"
                  target="_blank"
                  rel="noopener noreferrer"
                >{{ featured.license }}</a>,
                via Wikimedia Commons
              </p>

            </div>

          </article>

        </div>

      </section>

      <!-- HOW JOURNEYCRAFT WORKS -->

      <section
        class="home-section home-steps-section"
        aria-labelledby="homeStepsTitle"
      >

        <div class="home-section-heading">

          <span class="home-eyebrow">
            How JourneyCraft works
          </span>

          <h2 id="homeStepsTitle">
            From inspiration to itinerary
          </h2>

        </div>

        <ol class="home-steps">

          <li class="home-step">
            <span class="home-step-number">01</span>
            <h3>Discover destinations</h3>
            <p>
              Search any city to find landmarks, museums,
              and attractions worth the journey.
            </p>
          </li>

          <li class="home-step">
            <span class="home-step-number">02</span>
            <h3>Create your vacation</h3>
            <p>
              Give your trip a name, a destination,
              and the dates you will be away.
            </p>
          </li>

          <li class="home-step">
            <span class="home-step-number">03</span>
            <h3>Build your day-by-day itinerary</h3>
            <p>
              Add the places you discovered and arrange
              each day exactly the way you like.
            </p>
          </li>

        </ol>

      </section>

    </div>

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
    /* WARM LUXURY THEME
       bg #FAF7F2 · surface #FFFCF8 · sand #F3ECE2
       beige #E9DFD2 · line #E6DCCF · caramel #B88762
       brown #795540 · text #302B27 */

    /* BASE */

    :host {
      display: block;
      min-height: 100vh;
      background: #FAF7F2;
      color: #302B27;
      font: 15px/1.5 -apple-system, 'Segoe UI', Helvetica, Arial, sans-serif;
      -webkit-font-smoothing: antialiased;
    }

    * {
      box-sizing: border-box;
    }

    h1,
    h2,
    h3,
    .brand,
    .place-title-button {
      font-family: Palatino, 'Palatino Linotype', Georgia, serif;
      font-weight: 600;
      line-height: 1.2;
      color: #302B27;
    }

    h1 {
      font-size: 38px;
      margin: 0 0 12px;
    }

    h2 {
      font-size: 26px;
      margin: 0 0 8px;
    }

    h3 {
      font-size: 19px;
      margin: 8px 0;
    }

    p {
      color: #6F655C;
      line-height: 1.65;
      margin: 8px 0;
    }

    a {
      color: #795540;
      text-underline-offset: 3px;
    }

    /* HEADER */

    .topbar {
      background: #FFFCF8;
      padding: 18px 6%;
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-bottom: 1px solid #E6DCCF;
    }

    .brand {
      font-size: 25px;
      color: #795540;
    }

    .account {
      display: flex;
      align-items: center;
      gap: 16px;
      color: #6F655C;
      font-size: 14px;
    }

    main {
      max-width: 1200px;
      margin: auto;
      padding: 36px 20px 64px;
    }

    /* FORMS */

    form {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    label {
      font-weight: 600;
      font-size: 13px;
      margin-top: 8px;
    }

    input,
    select,
    textarea {
      width: 100%;
      padding: 12px 14px;
      border: 1px solid #E6DCCF;
      border-radius: 10px;
      background: #fff;
      color: #302B27;
      font: inherit;
      transition: border-color .2s, box-shadow .2s;
    }

    input:focus,
    select:focus,
    textarea:focus {
      outline: none;
      border-color: #B88762;
      box-shadow: 0 0 0 3px #B8876233;
    }

    /* BUTTONS */

    button {
      background: #795540;
      color: #fff;
      border: 1px solid transparent;
      border-radius: 10px;
      padding: 11px 18px;
      cursor: pointer;
      margin-top: 8px;
      font: inherit;
      font-weight: 600;
      font-size: 14px;
      transition: background-color .2s, border-color .2s, box-shadow .2s;
    }

    button:hover:not(:disabled) {
      background: #5F4232;
      box-shadow: 0 4px 12px #5F42322e;
    }

    button:focus-visible,
    a:focus-visible {
      outline: 2px solid #B88762;
      outline-offset: 2px;
    }

    button:disabled {
      opacity: .55;
      cursor: not-allowed;
    }

    .secondary,
    .map-link {
      background: #FFFCF8;
      color: #795540;
      border: 1px solid #D9CBBB;
    }

    .secondary:hover:not(:disabled),
    .map-link:hover {
      background: #F3ECE2;
      border-color: #B88762;
      box-shadow: none;
    }

    .danger {
      background: transparent;
      color: #A23B2C;
      border-color: #E8CFC7;
      margin-left: 8px;
    }

    .danger:hover:not(:disabled) {
      background: #FBEDE8;
      box-shadow: none;
    }

    .text-button,
    .text-button:hover:not(:disabled) {
      background: none;
      box-shadow: none;
      color: #795540;
      padding: 11px 0;
      text-decoration: underline;
      text-underline-offset: 4px;
    }

    /* LAYOUT */

    .panel,
    .auth-card {
      background: #FFFCF8;
      padding: 30px;
      border-radius: 20px;
      border: 1px solid #E6DCCF;
      box-shadow: 0 1px 2px #302B270d;
    }

    .layout {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 24px;
    }

    .layout > .panel > h2 {
      padding-bottom: 14px;
      border-bottom: 1px solid #E6DCCF;
    }

    .section-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 16px;
      margin-bottom: 22px;
    }

    .section-header h2 {
      font-size: 30px;
    }

    .section-header button,
    .account button,
    .back-button {
      margin-top: 0;
    }

    .hero {
      padding: 48px 44px;
      background: radial-gradient(120% 140% at 100% 0%, #B8876259, #B8876200 55%), #5F4232;
      border-radius: 20px;
      margin-bottom: 26px;
    }

    .hero h1 {
      color: #FFFCF8;
      font-size: 40px;
    }

    .hero p {
      color: #EADBCB;
      font-size: 17px;
      margin: 0;
    }

    .dashboard {
      margin-top: 28px;
    }

    .auth-card {
      max-width: 460px;
      margin: 32px auto;
      padding: 40px;
      box-shadow: 0 6px 24px #4834241f;
    }

    .auth-card h2 {
      font-size: 21px;
      margin-top: 24px;
      padding-top: 22px;
      border-top: 1px solid #E6DCCF;
    }

    /* TRIPS AND ACTIVITIES */

    .trip-card,
    .activity-card,
    .place-card {
      background: #fff;
      border: 1px solid #E6DCCF;
      padding: 20px 22px;
      border-radius: 14px;
      margin: 14px 0;
      transition: border-color .2s, box-shadow .2s;
    }

    .trip-card:hover,
    .activity-card:hover,
    .place-card:hover {
      border-color: #D9CBBB;
      box-shadow: 0 10px 30px #4834241a;
    }

    .trip-card.selected {
      border-color: #B88762;
      background: #F3ECE2;
      box-shadow: inset 4px 0 0 #B88762;
    }

    .trip-card p,
    .activity-card p,
    .place-card > p {
      margin: 4px 0;
      font-size: 14px;
    }

    .trip-card h3,
    .activity-card h3 {
      margin: 4px 0 6px;
    }

    .trip-card button,
    .activity-card button {
      margin-top: 14px;
      padding: 9px 16px;
      font-size: 13px;
    }

    .activity-card {
      border-left: 3px solid #B88762;
    }

    .itinerary {
      margin-top: 26px;
      scroll-margin-top: 24px;
    }

    .itinerary .layout {
      grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
      gap: 30px;
    }

    .activity-form {
      background: #FAF7F2;
      border: 1px solid #E6DCCF;
      border-radius: 14px;
      padding: 24px;
      align-self: start;
      scroll-margin-top: 24px;
    }

    .activity-type,
    .place-category {
      color: #8E6447;
      font-size: 11px;
      font-weight: 700;
      letter-spacing: .14em;
      text-transform: uppercase;
    }

    .activity-type,
    .feature-tag {
      display: inline-block;
      background: #F3ECE2;
      border: 1px solid #E9DFD2;
      padding: 4px 10px;
      border-radius: 99px;
    }

    .alert {
      background: #FBEDE8;
      color: #8A2F22;
      border-left: 4px solid #A23B2C;
      padding: 14px 18px;
      border-radius: 10px;
      margin-bottom: 18px;
    }

    /* DESTINATION DISCOVERY */

    .discovery {
      margin-bottom: 26px;
      padding: 36px;
    }

    .feature-tag {
      color: #795540;
      font-size: 11px;
      font-weight: 600;
      letter-spacing: .08em;
      text-transform: uppercase;
      white-space: nowrap;
      padding: 7px 13px;
    }

    .discovery-form {
      max-width: 800px;
    }

    .search-row {
      display: flex;
      gap: 12px;
    }

    .search-row input {
      flex: 1;
      min-width: 0;
      padding: 15px 18px;
      font-size: 16px;
      border-radius: 14px;
    }

    .search-row button {
      white-space: nowrap;
      margin-top: 0;
      padding: 0 26px;
      min-height: 50px;
      border-radius: 14px;
    }

    .search-message,
    .empty-message,
    .helper-text {
      font-style: italic;
    }

    .search-message,
    .empty-message {
      margin-top: 20px;
    }

    .results-header {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      gap: 16px;
      margin-top: 32px;
      padding-top: 24px;
      border-top: 1px solid #E6DCCF;
    }

    .results-header h3 {
      font-size: 22px;
      margin: 0;
    }

    .results-header span {
      color: #6F655C;
      font-size: 13px;
    }

    .discovery-results {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
      gap: 18px;
      margin-top: 20px;
    }

    .place-card {
      display: flex;
      flex-direction: column;
      margin: 0;
      padding: 22px;
    }

    .place-card > p {
      flex-grow: 1;
    }

    .place-card > .helper-text {
      flex-grow: 0;
    }

    .place-title-button,
    .place-title-button:hover:not(:disabled) {
      padding: 0;
      margin: 10px 0 6px;
      background: none;
      box-shadow: none;
      font-size: 20px;
      text-align: left;
    }

    .place-title-button:hover:not(:disabled) {
      color: #795540;
    }

    .helper-text {
      font-size: 12px;
    }

    /* ATTRACTION DETAILS */

    .place-details {
      margin-top: 28px;
      padding: 32px;
      border: 1px solid #E6DCCF;
      border-radius: 20px;
      background: #FAF7F2;
      scroll-margin-top: 24px;
    }

    .back-button {
      margin-bottom: 18px;
    }

    .details-header {
      padding: 8px 0 22px;
      border-bottom: 1px solid #E6DCCF;
    }

    .details-header h2 {
      font-size: 36px;
      margin: 10px 0 8px;
    }

    .details-content {
      max-width: 760px;
    }

    .details-content h3 {
      margin-top: 22px;
    }

    .coordinates {
      display: flex;
      flex-wrap: wrap;
      gap: 6px 32px;
      background: #FFFCF8;
      border: 1px solid #E6DCCF;
      border-radius: 10px;
      padding: 14px 20px;
      margin: 16px 0;
    }

    .coordinates p {
      margin: 0;
      font-size: 13px;
    }

    .map-link {
      display: inline-block;
      padding: 11px 18px;
      border-radius: 10px;
      font-size: 14px;
      font-weight: 600;
      text-decoration: none;
      transition: background-color .2s, border-color .2s;
    }

    .details-actions {
      margin-top: 26px;
      padding-top: 18px;
      border-top: 1px solid #E6DCCF;
    }

    /* ATTRACTION PHOTOS */

    .attraction-photo {
      margin: 26px 0;
    }

    .attraction-photo img {
      display: block;
      width: 100%;
      max-height: 480px;
      object-fit: cover;
      border-radius: 14px;
      background: #E9DFD2;
      box-shadow: 0 6px 24px #4834241f;
      transition: filter .3s;
    }

    .attraction-photo img:hover {
      filter: brightness(1.04);
    }

    .photo-credit {
      font-size: 12px;
      margin-top: 10px;
      overflow-wrap: anywhere;
    }

    .photo-placeholder {
      min-height: 240px;
      border-radius: 14px;
      background: #F3ECE2;
      border: 1px dashed #D9CBBB;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      text-align: center;
      padding: 20px;
    }

    .photo-placeholder span {
      font-size: 40px;
      opacity: .75;
    }

    /* RESPONSIVE */

    @media (max-width: 900px) {

      .itinerary .layout {
        grid-template-columns: 1fr;
      }

    }

    @media (max-width: 750px) {

      .layout {
        grid-template-columns: 1fr;
      }

      .panel,
      .discovery,
      .place-details,
      .auth-card {
        padding: 22px 18px;
      }

      .hero {
        padding: 30px 24px;
      }

      h1,
      .hero h1 {
        font-size: 30px;
      }

      .section-header,
      .results-header {
        flex-direction: column;
        align-items: flex-start;
      }

      .section-header h2,
      .details-header h2 {
        font-size: 26px;
      }

      .search-row {
        flex-direction: column;
      }

      .search-row button {
        width: 100%;
      }

      .account {
        gap: 8px;
        font-size: 12px;
      }

      .topbar {
        padding: 14px 16px;
      }

      .brand {
        font-size: 20px;
      }

      main {
        padding: 22px 16px 48px;
      }

    }

    /* REDUCED MOTION */

    @media (prefers-reduced-motion: reduce) {

      * {
        transition: none !important;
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

      :host {
        background: #fff;
      }

      main {
        padding: 0;
      }

      .itinerary {
        border: none;
        margin: 0;
        box-shadow: none;
      }

      .itinerary .layout {
        display: block;
      }

      .activity-card {
        break-inside: avoid;
      }

    }

    /* =================================
       HOMEPAGE (presentation only)
       ================================= */

    /* NAVIGATION */

    .topbar {
      gap: 20px;
      flex-wrap: wrap;
    }

    .site-nav {
      display: flex;
      align-items: center;
      gap: 4px;
      margin-left: auto;
    }

    .site-nav + .account {
      padding-left: 16px;
      border-left: 1px solid #E6DCCF;
    }

    .nav-link,
    .nav-link:hover:not(:disabled) {
      background: none;
      box-shadow: none;
      border: 1px solid transparent;
      color: #302B27;
      margin: 0;
      padding: 8px 14px;
      font-weight: 500;
      letter-spacing: .02em;
    }

    .nav-link {
      position: relative;
    }

    .nav-link::after {
      content: '';
      position: absolute;
      left: 14px;
      right: 14px;
      bottom: 4px;
      height: 1px;
      background: #B88762;
      transform: scaleX(0);
      transition: transform .25s ease;
    }

    .nav-link:hover:not(:disabled) {
      color: #795540;
    }

    .nav-link:hover::after {
      transform: scaleX(1);
    }

    .nav-cta,
    .nav-cta:hover:not(:disabled) {
      border-color: #B88762;
      border-radius: 999px;
      color: #795540;
      margin-left: 8px;
    }

    .nav-cta::after {
      display: none;
    }

    .nav-cta:hover:not(:disabled) {
      background: #F3ECE2;
    }

    /* SHARED */

    .home-eyebrow {
      display: inline-block;
      font-size: 12px;
      font-weight: 600;
      letter-spacing: .18em;
      text-transform: uppercase;
      color: #B88762;
      margin-bottom: 14px;
    }

    .home-btn {
      margin-top: 0;
      padding: 14px 26px;
      border-radius: 999px;
      letter-spacing: .02em;
      transition: background-color .25s, border-color .25s,
        color .25s, box-shadow .25s, transform .25s;
    }

    .home-btn:hover:not(:disabled) {
      transform: translateY(-1px);
    }

    .home-btn-primary,
    .home-btn-primary:hover:not(:disabled) {
      background: #B88762;
      color: #FFFCF8;
    }

    .home-btn-primary:hover:not(:disabled) {
      background: #A57653;
      box-shadow: 0 10px 24px #00000033;
    }

    .home-btn-ghost {
      background: #FFFCF81f;
      color: #FFFCF8;
      border-color: #FFFCF8b3;
      backdrop-filter: blur(4px);
    }

    .home-btn-ghost:hover:not(:disabled) {
      background: #FFFCF8;
      color: #302B27;
      box-shadow: 0 10px 24px #00000026;
    }

    .home-btn-outline {
      background: transparent;
      color: #795540;
      border-color: #D9CBBB;
      padding: 11px 22px;
    }

    .home-btn-outline:hover:not(:disabled) {
      background: #795540;
      border-color: #795540;
      color: #FFFCF8;
      box-shadow: 0 6px 16px #5F423226;
    }

    /* HERO */

    .home-hero {
      position: relative;
      min-height: clamp(520px, 80vh, 760px);
      display: flex;
      align-items: center;
      overflow: hidden;
      background: #5F4232;
    }

    .home-hero-image {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      object-fit: cover;
      object-position: 60% 50%;
      animation: homeHeroZoom 14s ease-out both;
    }

    .home-hero-shade {
      position: absolute;
      inset: 0;
      background:
        linear-gradient(90deg, #302B27e0 0%, #302B27b3 40%, #302B2733 75%, #302B2700 100%),
        linear-gradient(0deg, #302B2766 0%, #302B2700 35%);
    }

    .home-hero-content {
      position: relative;
      width: 100%;
      max-width: 1200px;
      margin: 0 auto;
      padding: 80px 20px;
      animation: homeFadeUp .9s ease-out both;
    }

    .home-hero-content > * {
      max-width: 620px;
    }

    .home-hero .home-eyebrow {
      color: #E9DFD2;
    }

    .home-hero h1 {
      color: #FFFCF8;
      font-size: clamp(40px, 6vw, 68px);
      line-height: 1.08;
      letter-spacing: -.01em;
      margin: 0 0 20px;
    }

    .home-hero-content p {
      color: #F3ECE2;
      font-size: 18px;
      line-height: 1.7;
      margin: 0 0 34px;
    }

    .home-hero-actions {
      display: flex;
      flex-wrap: wrap;
      gap: 14px;
    }

    .home-hero-credit {
      position: absolute;
      right: 16px;
      bottom: 10px;
      margin: 0;
      font-size: 11px;
      color: #FFFCF8bf;
    }

    .home-hero-credit a {
      color: #FFFCF8;
    }

    /* SECTIONS */

    .home-section {
      max-width: 1200px;
      margin: 0 auto;
      padding: 88px 20px 24px;
    }

    .home-section-heading {
      text-align: center;
      max-width: 620px;
      margin: 0 auto 44px;
    }

    .home-section-heading h2 {
      font-size: clamp(30px, 4vw, 40px);
      margin: 0 0 12px;
    }

    /* FEATURED DESTINATIONS */

    .home-destinations {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 28px;
    }

    .home-destination {
      background: #FFFCF8;
      border: 1px solid #E6DCCF;
      border-radius: 20px;
      overflow: hidden;
      display: flex;
      flex-direction: column;
      box-shadow: 0 1px 2px #302B270d;
      transition: transform .35s ease, box-shadow .35s ease;
    }

    .home-destination:hover {
      transform: translateY(-4px);
      box-shadow: 0 18px 40px #302B271f;
    }

    .home-destination-media {
      aspect-ratio: 4 / 3;
      overflow: hidden;
      background: #E9DFD2;
    }

    .home-destination-media img {
      display: block;
      width: 100%;
      height: 100%;
      object-fit: cover;
      transition: transform .8s ease;
    }

    .home-destination:hover .home-destination-media img {
      transform: scale(1.04);
    }

    .home-destination-body {
      padding: 24px 26px 22px;
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      flex: 1;
    }

    .home-destination-country {
      font-size: 12px;
      font-weight: 600;
      letter-spacing: .16em;
      text-transform: uppercase;
      color: #B88762;
    }

    .home-destination h3 {
      font-size: 26px;
      margin: 6px 0 4px;
    }

    .home-destination-body > p:not(.home-card-credit) {
      margin: 0 0 20px;
      flex: 1;
    }

    .home-card-credit {
      font-size: 11px;
      color: #8A7F75;
      margin: 16px 0 0;
      line-height: 1.5;
      min-height: 3em;
    }

    .home-card-credit a {
      color: #8A7F75;
    }

    /* HOW IT WORKS */

    .home-steps-section {
      padding-bottom: 72px;
      border-bottom: 1px solid #E6DCCF;
    }

    .home-steps {
      list-style: none;
      margin: 0;
      padding: 0;
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 28px;
    }

    .home-step {
      padding: 34px 30px;
      background: #FFFCF8;
      border: 1px solid #E6DCCF;
      border-radius: 20px;
      text-align: center;
    }

    .home-step-number {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 54px;
      height: 54px;
      border-radius: 50%;
      border: 1px solid #B88762;
      color: #795540;
      font-family: Palatino, 'Palatino Linotype', Georgia, serif;
      font-size: 18px;
      margin-bottom: 14px;
    }

    .home-step h3 {
      font-size: 21px;
    }

    /* ANIMATIONS */

    @keyframes homeFadeUp {
      from {
        opacity: 0;
        transform: translateY(16px);
      }
      to {
        opacity: 1;
        transform: none;
      }
    }

    @keyframes homeHeroZoom {
      from {
        transform: scale(1.06);
      }
      to {
        transform: scale(1);
      }
    }

    /* HOMEPAGE RESPONSIVE */

    @media (max-width: 900px) {

      .home-destinations,
      .home-steps {
        grid-template-columns: 1fr;
        max-width: 520px;
        margin: 0 auto;
      }

    }

    @media (max-width: 750px) {

      .site-nav {
        order: 3;
        width: 100%;
        margin-left: -14px;
        flex-wrap: wrap;
      }

      .site-nav + .account {
        padding-left: 0;
        border-left: none;
        margin-left: auto;
      }

      .home-hero {
        min-height: 560px;
      }

      .home-hero-shade {
        background: linear-gradient(0deg, #302B27e6 0%, #302B2799 55%, #302B2759 100%);
      }

      .home-hero-content {
        padding: 64px 16px 72px;
      }

      .home-hero-content p {
        font-size: 16px;
      }

      .home-hero-actions .home-btn {
        flex: 1 1 100%;
      }

      .home-hero-credit {
        left: 16px;
      }

      .home-section {
        padding: 64px 16px 16px;
      }

      .home-steps-section {
        padding-bottom: 56px;
      }

    }

    @media (prefers-reduced-motion: reduce) {

      .home-hero-image,
      .home-hero-content {
        animation: none;
      }

      .home-destination:hover,
      .home-btn:hover:not(:disabled),
      .home-destination:hover .home-destination-media img {
        transform: none;
      }

    }

    @media print {

      .home {
        display: none !important;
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
  // HOMEPAGE FEATURED DESTINATIONS
  // (static, locally stored Wikimedia Commons images;
  //  see public/images/home/ATTRIBUTION.md)
  // =====================================

  readonly featuredDestinations = [
    {
      city: 'Paris',
      country: 'France',
      query: 'Paris, France',
      tagline: 'Grand boulevards, world-class museums, and evenings beneath the Eiffel Tower.',
      image: 'images/home/paris.jpg',
      alt: 'The Eiffel Tower seen from the Trocadéro fountains in Paris',
      author: 'NonOmnisMoriar',
      license: 'CC BY-SA 3.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Eiffel_tower_from_trocadero.jpg'
    },
    {
      city: 'Santorini',
      country: 'Greece',
      query: 'Santorini, Greece',
      tagline: 'Whitewashed villages, blue domes, and sunsets over the Aegean caldera.',
      image: 'images/home/santorini.jpg',
      alt: 'Blue-domed churches of Oia overlooking the sea in Santorini',
      author: 'Giles Laurent',
      license: 'CC BY-SA 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:1000_Three_domes_of_Oia_in_Santorini_Photo_by_Giles_Laurent.jpg'
    },
    {
      city: 'Rome',
      country: 'Italy',
      query: 'Rome, Italy',
      tagline: 'Ancient wonders, Renaissance art, and long Italian dinners in the Eternal City.',
      image: 'images/home/rome.jpg',
      alt: 'The Colosseum in Rome illuminated at dusk',
      author: 'Wilfredor',
      license: 'CC0 1.0',
      licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Colosseum_of_Rome,_Italy.jpg'
    }
  ];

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

// Clear registration and login form fields
        this.name = '';
        this.email = '';
        this.password = '';

        this.loading = false;
        this.registering = false;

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

        // Clear previous destination search
        this.searchDestination = '';
        this.searchedDestination = '';
        this.discoveredPlaces = [];
        this.searchCompleted = false;
        this.searchLoading = false;

// Clear selected attraction and photo
        this.selectedPlace = null;
        this.selectedPhoto = null;
        this.photoLoading = false;
        this.photoUnavailable = false;

// Clear login and registration fields
        this.name = '';
        this.email = '';
        this.password = '';
        this.registering = false;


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

    const name = encodeURIComponent(place.name);

    this.http.get<AttractionPhoto | null>(
      `/api/discovery/photo?name=${name}`
    ).pipe(
      timeout(15000)
    ).subscribe({

      next: photo => {

        // Ignore responses for attractions no longer selected.
        if (this.selectedPlace !== place) return;

        this.selectedPhoto = photo;
        this.photoLoading = false;
        this.photoUnavailable = !photo;

        // Update the displayed photo immediately.
        this.cdr.detectChanges();
      },

      error: err => {

        if (this.selectedPlace !== place) return;

        console.error('Attraction photo request failed:', err);

        this.selectedPhoto = null;
        this.photoLoading = false;
        this.photoUnavailable = true;

        this.cdr.detectChanges();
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

  // =====================================
  // HOMEPAGE NAVIGATION HELPERS
  // =====================================

  scrollToSection(selector: string): void {

    document.querySelector(selector)
      ?.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
  }

  // Reuses the existing Geoapify search (searchPlaces).
  exploreDestination(destination: string): void {

    if (this.searchLoading) {
      return;
    }

    this.searchDestination = destination;
    this.searchPlaces();

    this.cdr.detectChanges();
    this.scrollToSection('.discovery');
  }

}
