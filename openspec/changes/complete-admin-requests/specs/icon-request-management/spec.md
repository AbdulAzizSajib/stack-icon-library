# Spec Delta

## Purpose

Lets administrators work through the icons that visitors ask for, from finding a request to resolving or removing it.

## ADDED Requirements

### Requirement: Search, filter and page through requests
The system SHALL return requests newest first, limited to the requested page, and narrowed by name text and status when given, together with the total number of matches.

#### Scenario: Filter by status
- **WHEN** an administrator selects the Pending filter
- **THEN** only pending requests are listed and the total counts only those

#### Scenario: Search by name
- **WHEN** an administrator searches for "spot"
- **THEN** requests whose name contains "spot", ignoring case, are listed

#### Scenario: More than one page
- **WHEN** the matches exceed the page size
- **THEN** the page shows one page of results and controls for reaching the others

### Requirement: Pending count
The Requests page SHALL show how many requests are pending, regardless of the active filters.

#### Scenario: Request resolved
- **WHEN** an administrator marks a pending request as added
- **THEN** the pending count decreases by one

### Requirement: Resolve and reopen requests
The system SHALL let an administrator mark a pending request as added and return an added request to pending.

#### Scenario: Undoing a mistake
- **WHEN** an administrator reopens a request marked as added
- **THEN** its status is pending again

### Requirement: Delete a request
The system SHALL let an administrator permanently delete a request after confirming, without affecting any icon.

#### Scenario: Confirmed deletion
- **WHEN** an administrator confirms deletion of a request
- **THEN** it no longer appears in the list

#### Scenario: Request no longer exists
- **WHEN** an administrator acts on a request that was already deleted
- **THEN** the system reports that it was not found and the list refreshes

### Requirement: Show an existing matching icon
For each pending request, the system SHALL show the library icon whose title or slug equals the requested name, ignoring case, when one exists.

#### Scenario: Icon already in the library
- **WHEN** a pending request is for "Spotify" and the library has an icon titled "spotify"
- **THEN** the request shows that the icon exists and links to it in the SVG page

#### Scenario: No match
- **WHEN** no icon matches the requested name
- **THEN** no match is shown

### Requirement: Request management is restricted
Listing, resolving, reopening and deleting requests MUST be available only to administrators.

#### Scenario: Visitor access
- **WHEN** a visitor calls one of these actions
- **THEN** it is rejected and nothing is returned or changed
