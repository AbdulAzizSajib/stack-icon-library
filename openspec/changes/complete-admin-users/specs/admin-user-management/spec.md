# Spec Delta

## Purpose

Lets administrators see who has an account and control each person's level of access from the admin area.

## ADDED Requirements

### Requirement: List users
The system SHALL give administrators a paginated list of users, newest first, showing name, email, role, verification state, join date and last activity.

#### Scenario: Viewing the list
- **WHEN** an administrator opens the Users page
- **THEN** real accounts are shown with the total number of matches

#### Scenario: User has no session
- **WHEN** a listed user has no recorded session
- **THEN** their last activity is shown as unavailable

### Requirement: Search and filter users
The system SHALL let administrators narrow the list by name or email text, role, and verification state, in any combination.

#### Scenario: Combined filters
- **WHEN** an administrator searches "ali" with the role filter set to `ADMIN`
- **THEN** only administrators whose name or email contains "ali", ignoring case, are listed

#### Scenario: No matches
- **WHEN** no user matches the filters
- **THEN** the page says that no users match

### Requirement: User counts
The system SHALL show the total number of users, administrators, verified users, and users who joined in the last 30 days.

#### Scenario: Counts ignore filters
- **WHEN** an administrator filters the list
- **THEN** the counts still describe all accounts

### Requirement: Change a user's role
The system SHALL let an administrator change another user's role between `USER` and `ADMIN` after confirming, and the change SHALL end that user's existing sessions.

#### Scenario: Demotion
- **WHEN** an administrator changes another administrator to `USER`
- **THEN** that user's sessions end and their next admin request is rejected

#### Scenario: Changing own role
- **WHEN** an administrator tries to change their own role
- **THEN** the request is rejected and the role is unchanged

### Requirement: Revoke a user's sessions
The system SHALL let an administrator end all of another user's sessions.

#### Scenario: Sessions revoked
- **WHEN** an administrator revokes a user's sessions
- **THEN** requests using those sessions are rejected and the user must sign in again

### Requirement: User data is protected
User management MUST be available only to administrators, and responses MUST NOT contain passwords, password hashes, or session and provider tokens.

#### Scenario: Non-administrator access
- **WHEN** a visitor or a `USER` calls a user management endpoint
- **THEN** the request is rejected without returning user data

#### Scenario: Response contents
- **WHEN** an administrator lists users
- **THEN** the response contains no credential or token fields

### Requirement: Users page is reachable
The admin menu SHALL include a Users entry that is marked active while the Users page is open.

#### Scenario: Navigation
- **WHEN** an administrator selects Users in the admin menu
- **THEN** the Users page opens with that entry marked active
