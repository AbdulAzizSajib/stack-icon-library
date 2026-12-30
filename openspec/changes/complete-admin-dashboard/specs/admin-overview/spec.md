# Spec Delta

## Purpose

Gives administrators an accurate summary of the library and of the work waiting for them as soon as they enter the admin area.

## ADDED Requirements

### Requirement: Overview figures
The Dashboard SHALL show the total number of icons, views and link copies in the last 30 days, pending requests, and total users, all taken from stored data.

#### Scenario: Opening the Dashboard
- **WHEN** an administrator opens the Dashboard
- **THEN** each figure matches the stored data at that time

#### Scenario: Nothing recorded
- **WHEN** a figure has no underlying records
- **THEN** it is shown as zero

### Requirement: Library breakdown
The Dashboard SHALL show how many icons are public, unlisted and private, and how many were added in the last 30 days.

#### Scenario: Breakdown adds up
- **WHEN** the breakdown is shown
- **THEN** the three visibility counts add up to the total number of icons

### Requirement: Recent icons and requests
The Dashboard SHALL list the five most recently added icons and the five newest pending requests, each section linking to its full page.

#### Scenario: No pending requests
- **WHEN** no request is pending
- **THEN** the section says that there are no pending requests

### Requirement: Admin links lead to working pages
Every link in the admin menu and on the Dashboard MUST lead to an existing page.

#### Scenario: Following links
- **WHEN** an administrator follows any link on the Dashboard or in the menu
- **THEN** the destination page opens and is not a "not found" page

### Requirement: Pending requests are visible across the admin area
The admin menu SHALL show the number of pending requests on every admin page and update it after a request is resolved.

#### Scenario: Request marked as added
- **WHEN** an administrator marks one of three pending requests as added
- **THEN** the menu shows two pending requests without a page reload

#### Scenario: Count unavailable
- **WHEN** the count cannot be loaded
- **THEN** the menu still works and shows no number

### Requirement: Failures are not disguised
The Dashboard MUST NOT show sample or fixed figures, and SHALL show an error with a way to retry when the overview cannot be loaded.

#### Scenario: Server unavailable
- **WHEN** the overview request fails
- **THEN** an error and a retry control are shown in place of the figures

### Requirement: Overview is restricted
The overview data MUST be available only to administrators.

#### Scenario: Ordinary user
- **WHEN** a visitor or a `USER` requests the overview
- **THEN** the request is rejected
